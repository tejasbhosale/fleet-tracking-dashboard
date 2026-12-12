import { useContext } from 'react';
import {
  FleetContext,
  type FleetContextValue,
} from '../context/fleetContextStore';

export function useFleet(): FleetContextValue {
  const context = useContext(FleetContext);
  if (!context) {
    throw new Error('useFleet must be used within a FleetProvider');
  }
  return context;
}
