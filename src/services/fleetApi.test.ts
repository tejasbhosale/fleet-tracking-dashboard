import { afterEach, describe, expect, it, vi } from 'vitest';
import { API_BASE_URL } from '../config/env';
import {
  CONTRACT_GET_STATISTICS_RESPONSE,
  CONTRACT_GET_VEHICLES_EN_ROUTE_RESPONSE,
  CONTRACT_GET_VEHICLES_RESPONSE,
  CONTRACT_GET_VEHICLE_BY_ID_RESPONSE,
  CONTRACT_INVALID_STATUS_ERROR_RESPONSE,
  CONTRACT_NOT_FOUND_ERROR_RESPONSE,
  assertValidStatisticsContract,
  assertValidVehicleContract,
} from '../test/contracts/fleetApiContracts';
import {
  FleetApiError,
  fetchFleetStatistics,
  fetchVehicleById,
  fetchVehicles,
  fetchVehiclesByStatus,
} from './fleetApi';

describe('fleetApi (mocked contract tests)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('parses all 4 REST endpoints matching live API contracts', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify(CONTRACT_GET_VEHICLES_RESPONSE), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify(CONTRACT_GET_VEHICLES_EN_ROUTE_RESPONSE),
          {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify(CONTRACT_GET_VEHICLE_BY_ID_RESPONSE), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify(CONTRACT_GET_STATISTICS_RESPONSE), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      );

    vi.stubGlobal('fetch', fetchMock);

    const vehicles = await fetchVehicles();
    expect(vehicles).toEqual(CONTRACT_GET_VEHICLES_RESPONSE.data);
    vehicles.forEach(assertValidVehicleContract);

    const enRouteVehicles = await fetchVehiclesByStatus('en_route');
    expect(enRouteVehicles).toEqual(
      CONTRACT_GET_VEHICLES_EN_ROUTE_RESPONSE.data,
    );
    enRouteVehicles.forEach((v) => {
      assertValidVehicleContract(v);
      expect(v.status).toBe('en_route');
    });

    const singleVehicle = await fetchVehicleById(
      'd631b6ab-043d-4e21-b806-5e3d1bee6361',
    );
    expect(singleVehicle).toEqual(CONTRACT_GET_VEHICLE_BY_ID_RESPONSE.data);
    assertValidVehicleContract(singleVehicle);

    const statistics = await fetchFleetStatistics();
    expect(statistics).toEqual(CONTRACT_GET_STATISTICS_RESPONSE.data);
    assertValidStatisticsContract(statistics);

    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      `${API_BASE_URL}/api/vehicles`,
      expect.objectContaining({ method: 'GET' }),
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      `${API_BASE_URL}/api/vehicles/status/en_route`,
      expect.objectContaining({ method: 'GET' }),
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      3,
      `${API_BASE_URL}/api/vehicles/d631b6ab-043d-4e21-b806-5e3d1bee6361`,
      expect.objectContaining({ method: 'GET' }),
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      4,
      `${API_BASE_URL}/api/statistics`,
      expect.objectContaining({ method: 'GET' }),
    );
  });

  it('normalizes 404, 400, and non-JSON 500 responses into FleetApiError', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify(CONTRACT_NOT_FOUND_ERROR_RESPONSE), {
          status: 404,
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify(CONTRACT_INVALID_STATUS_ERROR_RESPONSE), {
          status: 400,
        }),
      )
      .mockResolvedValueOnce(new Response('Internal Server Error', { status: 500 }));

    vi.stubGlobal('fetch', fetchMock);

    await expect(
      fetchVehicleById('00000000-0000-0000-0000-000000000000'),
    ).rejects.toMatchObject({
      name: 'FleetApiError',
      message: CONTRACT_NOT_FOUND_ERROR_RESPONSE.message,
      status: 404,
    });

    await expect(
      fetchVehiclesByStatus('en_route'),
    ).rejects.toMatchObject({
      name: 'FleetApiError',
      message: CONTRACT_INVALID_STATUS_ERROR_RESPONSE.message,
      status: 400,
    });

    await expect(fetchVehicles()).rejects.toBeInstanceOf(FleetApiError);
  });

  it('uses a default message when an error response has none', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response('{}', { status: 500 })),
    );

    await expect(fetchVehicles()).rejects.toMatchObject({
      name: 'FleetApiError',
      message: 'Request failed with status 500',
      status: 500,
    });
  });

  it('rethrows AbortError when cancelled while reading the response body', async () => {
    const controller = new AbortController();
    const abortError = new DOMException('Aborted', 'AbortError');
    const response = new Response('{}', { status: 200 });
    vi.spyOn(response, 'json').mockImplementation(() => {
      controller.abort();
      return Promise.reject(abortError);
    });
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response));

    await expect(fetchVehicles(controller.signal)).rejects.toBe(abortError);
  });
});
