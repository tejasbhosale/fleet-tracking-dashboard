import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import * as fleetApi from './services/fleetApi';
import {
  CONTRACT_GET_STATISTICS_RESPONSE,
  CONTRACT_VEHICLES,
} from './test/contracts/fleetApiContracts';
import type { Vehicle } from './types/fleet';

class FakeWebSocket {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSING = 2;
  static readonly CLOSED = 3;
  static latest: FakeWebSocket | null = null;

  readyState = FakeWebSocket.OPEN;
  onopen: ((event: Event) => void) | null = null;
  onmessage: ((event: MessageEvent<string>) => void) | null = null;
  onerror: ((event: Event) => void) | null = null;
  onclose: ((event: CloseEvent) => void) | null = null;
  close = vi.fn(() => {
    this.readyState = FakeWebSocket.CLOSED;
  });

  constructor() {
    FakeWebSocket.latest = this;
    queueMicrotask(() => {
      this.onopen?.(new Event('open'));
    });
  }
}

describe('App integration', () => {
  beforeEach(() => {
    FakeWebSocket.latest = null;
    vi.stubGlobal('WebSocket', FakeWebSocket);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('loads contract vehicles & statistics, filters by status, opens modal, and handles WebSocket updates', async () => {
    const enRouteVehicle = CONTRACT_VEHICLES[1];
    const firstVehicle = CONTRACT_VEHICLES[0];

    const fetchVehiclesSpy = vi
      .spyOn(fleetApi, 'fetchVehicles')
      .mockResolvedValue(CONTRACT_VEHICLES);
    const fetchStatsSpy = vi
      .spyOn(fleetApi, 'fetchFleetStatistics')
      .mockResolvedValue(CONTRACT_GET_STATISTICS_RESPONSE.data);
    const fetchByStatusSpy = vi
      .spyOn(fleetApi, 'fetchVehiclesByStatus')
      .mockResolvedValue([enRouteVehicle]);
    const fetchByIdSpy = vi
      .spyOn(fleetApi, 'fetchVehicleById')
      .mockResolvedValue({ ...firstVehicle, batteryLevel: 75 });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Vehicles (3)')).toBeInTheDocument();
    });
    expect(fetchVehiclesSpy).toHaveBeenCalledTimes(1);
    expect(fetchStatsSpy).toHaveBeenCalledTimes(1);
    expect(screen.getByText('12')).toBeInTheDocument();
    expect(screen.getByText('Live Updates Active')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /En Route/i }));
    await waitFor(() => {
      expect(screen.getByText('Vehicles (1)')).toBeInTheDocument();
    });
    expect(fetchByStatusSpy).toHaveBeenCalledWith(
      'en_route',
      expect.any(AbortSignal),
    );
    expect(screen.queryByText('FL-001')).not.toBeInTheDocument();
    expect(screen.getByText('FL-022')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /All/i }));
    await waitFor(() => {
      expect(screen.getByText('Vehicles (3)')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('FL-001'));
    await waitFor(() => {
      expect(fetchByIdSpy).toHaveBeenCalledWith(
        firstVehicle.id,
        expect.any(AbortSignal),
      );
    });
    expect(await screen.findByText('75%')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Close vehicle details' }));
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    const updatedVehicle: Vehicle = {
      ...enRouteVehicle,
      speed: 82,
      lastUpdated: '2026-12-12T16:00:00.000Z',
    };
    act(() => {
      FakeWebSocket.latest?.onmessage?.(
        new MessageEvent('message', {
          data: JSON.stringify({
            type: 'vehicle_update',
            data: updatedVehicle,
          }),
        }),
      );
    });

    await waitFor(() => {
      expect(screen.getByText('82 km/h')).toBeInTheDocument();
    });
    expect(fetchStatsSpy).toHaveBeenCalledTimes(2);
  });

  const pushMessage = (message: unknown) =>
    act(() => {
      FakeWebSocket.latest?.onmessage?.(
        new MessageEvent('message', { data: JSON.stringify(message) }),
      );
    });

  it('shows an unknown vehicle status instead of crashing', async () => {
    const vehicle = {
      ...CONTRACT_VEHICLES[0],
      status: 'in_maintenance',
      lastUpdated: '2099-01-01T00:00:00.000Z',
    };
    vi.spyOn(fleetApi, 'fetchVehicles').mockResolvedValue(CONTRACT_VEHICLES);
    vi.spyOn(fleetApi, 'fetchFleetStatistics').mockResolvedValue(
      CONTRACT_GET_STATISTICS_RESPONSE.data,
    );
    vi.spyOn(fleetApi, 'fetchVehicleById').mockResolvedValue(
      vehicle as unknown as Vehicle,
    );

    render(<App />);
    await screen.findByText('Vehicles (3)');
    pushMessage({ type: 'vehicle_update', data: vehicle });
    expect(screen.getByText('IN MAINTENANCE')).toBeInTheDocument();

    fireEvent.click(screen.getByText(vehicle.vehicleNumber));
    expect(await screen.findByRole('dialog')).toHaveTextContent(
      'IN MAINTENANCE',
    );
  });

  it('still loads vehicles when only the statistics request fails', async () => {
    vi.spyOn(fleetApi, 'fetchVehicles').mockResolvedValue(CONTRACT_VEHICLES);
    vi.spyOn(fleetApi, 'fetchFleetStatistics').mockRejectedValue(
      new Error('stats down'),
    );

    render(<App />);
    expect(await screen.findByText('Vehicles (3)')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /All.*3/ })).toBeInTheDocument();
    expect(screen.queryByText('stats down')).not.toBeInTheDocument();
  });

  it('clears a load error once a live snapshot arrives', async () => {
    vi.spyOn(fleetApi, 'fetchVehicles').mockRejectedValue(
      new Error('vehicles down'),
    );
    vi.spyOn(fleetApi, 'fetchFleetStatistics').mockResolvedValue(
      CONTRACT_GET_STATISTICS_RESPONSE.data,
    );

    render(<App />);
    await screen.findByText('vehicles down');
    pushMessage({ type: 'initial_data', data: CONTRACT_VEHICLES });
    expect(await screen.findByText('Vehicles (3)')).toBeInTheDocument();
    expect(screen.queryByText('vehicles down')).not.toBeInTheDocument();
  });

  it('keeps newer live data when older REST responses arrive late', async () => {
    let resolveVehicles: (vehicles: Vehicle[]) => void = () => {};
    vi.spyOn(fleetApi, 'fetchVehicles')
      .mockReturnValueOnce(
        new Promise((resolve) => {
          resolveVehicles = resolve;
        }),
      )
      .mockResolvedValue(CONTRACT_VEHICLES);
    vi.spyOn(fleetApi, 'fetchFleetStatistics').mockResolvedValue(
      CONTRACT_GET_STATISTICS_RESPONSE.data,
    );

    render(<App />);
    const newer = {
      ...CONTRACT_VEHICLES[0],
      speed: 99,
      lastUpdated: '2099-01-01T00:00:00.000Z',
    };
    pushMessage({ type: 'initial_data', data: [newer] });
    expect(screen.getByText('99 km/h')).toBeInTheDocument();

    await act(async () => resolveVehicles(CONTRACT_VEHICLES));
    expect(screen.getByText('Vehicles (3)')).toBeInTheDocument();
    expect(screen.getByText('99 km/h')).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /All/i }));
    });
    expect(screen.getByText('99 km/h')).toBeInTheDocument();
  });
});
