import { createContext } from 'react';
import type {
  FleetStatistics,
  StatusFilter,
  Vehicle,
  WsConnectionStatus,
} from '../types/fleet';

export interface FleetContextValue {
  allVehicles: Vehicle[];
  visibleVehicles: Vehicle[];
  statistics: FleetStatistics | null;
  activeFilter: StatusFilter;
  selectedVehicle: Vehicle | null;
  isModalOpen: boolean;
  isModalLoading: boolean;
  isLoading: boolean;
  isFiltering: boolean;
  error: string | null;
  wsStatus: WsConnectionStatus;
  lastSyncAtMs: number | null;
  setFilter: (filter: StatusFilter) => void;
  refreshFleet: () => Promise<void>;
  openVehicleModal: (vehicle: Vehicle) => void;
  closeVehicleModal: () => void;
  clearError: () => void;
}

export const FleetContext = createContext<FleetContextValue | null>(null);
