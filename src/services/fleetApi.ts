import { API_BASE_URL } from '../config/env';
import type {
  ApiErrorResponse,
  ApiSuccessResponse,
  FleetStatistics,
  Vehicle,
  VehicleStatus,
} from '../types/fleet';

export class FleetApiError extends Error {
  readonly status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = 'FleetApiError';
    this.status = status;
  }
}

async function fetchJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
    signal,
  });

  const payload = (await response.json().catch((error: unknown) => {
    // A cancelled request is not a bad response, so let callers see the abort.
    if (signal?.aborted) throw error;
    return null;
  })) as
    | ApiSuccessResponse<T>
    | ApiErrorResponse
    | null;

  if (!response.ok || !payload || !payload.success) {
    const serverMessage =
      payload && !payload.success ? payload.message || payload.error : null;
    throw new FleetApiError(
      serverMessage || `Request failed with status ${response.status}`,
      response.status,
    );
  }

  return payload.data;
}

export function fetchVehicles(signal?: AbortSignal): Promise<Vehicle[]> {
  return fetchJson<Vehicle[]>('/api/vehicles', signal);
}

export function fetchVehiclesByStatus(
  status: VehicleStatus,
  signal?: AbortSignal,
): Promise<Vehicle[]> {
  return fetchJson<Vehicle[]>(
    `/api/vehicles/status/${encodeURIComponent(status)}`,
    signal,
  );
}

export function fetchVehicleById(
  id: string,
  signal?: AbortSignal,
): Promise<Vehicle> {
  return fetchJson<Vehicle>(`/api/vehicles/${encodeURIComponent(id)}`, signal);
}

export function fetchFleetStatistics(
  signal?: AbortSignal,
): Promise<FleetStatistics> {
  return fetchJson<FleetStatistics>('/api/statistics', signal);
}
