import type {
  ApiErrorResponse,
  ApiSuccessResponse,
  FleetStatistics,
  Vehicle,
  WsVehiclesPayload,
} from '../../types/fleet';

/**
 * Pure JSON contract fixtures captured from live API calls against:
 * https://case-study-26cf.onrender.com
 * Shared by both Vitest unit/integration tests and Playwright E2E tests.
 */
export const CONTRACT_VEHICLES: Vehicle[] = [
  {
    id: 'd631b6ab-043d-4e21-b806-5e3d1bee6361',
    vehicleNumber: 'FL-001',
    driverName: 'John Smith',
    driverPhone: '+11419116555',
    status: 'idle',
    destination: 'Downtown Office Building',
    currentLocation: {
      lat: 37.68800356367345,
      lng: -122.33555225658141,
    },
    speed: 0,
    lastUpdated: '2026-12-12T15:52:05.317Z',
    estimatedArrival: null,
    batteryLevel: 68,
    fuelLevel: 54,
  },
  {
    id: '2c6f8071-1d03-4deb-bc57-cbce6e87ad56',
    vehicleNumber: 'FL-022',
    driverName: 'Maria Garcia',
    driverPhone: '+17140307893',
    status: 'en_route',
    destination: 'Hospital Center',
    currentLocation: {
      lat: 37.830196584840145,
      lng: -122.38431670255758,
    },
    speed: 36,
    lastUpdated: '2026-12-12T15:52:05.317Z',
    estimatedArrival: '2026-12-12T16:22:17.602Z',
    batteryLevel: 52,
    fuelLevel: 63,
  },
  {
    id: '0eef38ad-f16a-4d82-9cc1-e09a20da239b',
    vehicleNumber: 'FL-004',
    driverName: 'Sarah Johnson',
    driverPhone: '+14961936087',
    status: 'delivered',
    destination: 'Industrial District',
    currentLocation: {
      lat: 37.75221431953312,
      lng: -122.51335077236936,
    },
    speed: 0,
    lastUpdated: '2026-12-12T15:52:05.317Z',
    estimatedArrival: null,
    batteryLevel: 65,
    fuelLevel: 41,
  },
];

export const CONTRACT_GET_VEHICLES_RESPONSE: ApiSuccessResponse<Vehicle[]> = {
  success: true,
  data: CONTRACT_VEHICLES,
  total: 3,
  timestamp: '2026-12-12T15:54:24.126Z',
};

export const CONTRACT_GET_VEHICLE_BY_ID_RESPONSE: ApiSuccessResponse<Vehicle> = {
  success: true,
  data: CONTRACT_VEHICLES[0],
  timestamp: '2026-12-12T15:54:25.004Z',
};

export const CONTRACT_GET_VEHICLES_EN_ROUTE_RESPONSE: ApiSuccessResponse<
  Vehicle[]
> = {
  success: true,
  data: [CONTRACT_VEHICLES[1]],
  total: 1,
  status: 'en_route',
  timestamp: '2026-12-12T15:54:26.000Z',
};

export const CONTRACT_GET_STATISTICS_RESPONSE: ApiSuccessResponse<FleetStatistics> =
  {
    success: true,
    data: {
      total: 3,
      idle: 1,
      en_route: 1,
      delivered: 1,
      average_speed: 12,
      timestamp: '2026-12-12T15:54:27.120Z',
    },
  };

export const CONTRACT_NOT_FOUND_ERROR_RESPONSE: ApiErrorResponse = {
  success: false,
  error: 'Vehicle not found',
  message: 'Vehicle with ID 00000000-0000-0000-0000-000000000000 does not exist',
};

export const CONTRACT_INVALID_STATUS_ERROR_RESPONSE: ApiErrorResponse = {
  success: false,
  error: 'Invalid status',
  message: 'Status must be one of: idle, en_route, delivered',
};

export const CONTRACT_WS_INITIAL_DATA_MESSAGE: WsVehiclesPayload = {
  type: 'initial_data',
  data: CONTRACT_VEHICLES,
};
