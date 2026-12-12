export type VehicleStatus = 'idle' | 'en_route' | 'delivered';

export type StatusFilter = 'all' | VehicleStatus;

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Vehicle {
  id: string;
  vehicleNumber: string;
  driverName: string;
  driverPhone?: string;
  status: VehicleStatus;
  destination: string;
  currentLocation: Coordinates;
  speed: number;
  lastUpdated: string;
  estimatedArrival: string | null;
  batteryLevel?: number;
  fuelLevel?: number;
}

export interface FleetStatistics {
  total: number;
  idle: number;
  en_route: number;
  delivered: number;
  average_speed: number;
  timestamp: string;
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  total?: number;
  status?: VehicleStatus;
  timestamp?: string;
}

export interface ApiErrorResponse {
  success: false;
  error: string;
  message?: string;
}

export type WsConnectionStatus =
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'disconnected';

export interface WsVehiclesPayload {
  type: 'initial_data' | 'vehicle_update' | 'vehicles_update' | 'update' | string;
  data: Vehicle | Vehicle[];
  statistics?: FleetStatistics;
  timestamp?: string;
}

export interface WsStatisticsPayload {
  type: 'statistics' | 'statistics_update';
  data: FleetStatistics;
  timestamp?: string;
}

export type FleetWebSocketMessage = WsVehiclesPayload | WsStatisticsPayload;
