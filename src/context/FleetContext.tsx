import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  type MutableRefObject,
  type ReactNode,
} from 'react';
import { FleetContext, type FleetContextValue } from './fleetContextStore';
import {
  fetchFleetStatistics,
  fetchVehicleById,
  fetchVehicles,
  fetchVehiclesByStatus,
} from '../services/fleetApi';
import { FleetWebSocketClient } from '../services/fleetWebSocket';
import type {
  FleetStatistics,
  StatusFilter,
  Vehicle,
  WsConnectionStatus,
} from '../types/fleet';
import { computeStatisticsFromVehicles } from '../utils/formatters';

/**
 * Vehicle rows live in `vehicles`, while `statistics` stores the authoritative
 * payload from `/api/statistics` (falling back to computed stats if unavailable).
 */
interface FleetState {
  vehicles: Vehicle[];
  statistics: FleetStatistics | null;
  activeFilter: StatusFilter;
  selectedVehicleId: string | null;
  isModalOpen: boolean;
  isModalLoading: boolean;
  isLoading: boolean;
  isFiltering: boolean;
  error: string | null;
  wsStatus: WsConnectionStatus;
  lastSyncAtMs: number | null;
}

type FleetAction =
  | { type: 'LOAD_START' }
  | {
      type: 'LOAD_SUCCESS';
      vehicles: Vehicle[];
      statistics: FleetStatistics | null;
      syncedAtMs: number;
    }
  | { type: 'LOAD_ERROR'; error: string }
  | { type: 'FILTER_START'; filter: StatusFilter }
  | {
      type: 'FILTER_SUCCESS';
      filter: StatusFilter;
      vehicles: Vehicle[];
      syncedAtMs: number;
    }
  | { type: 'FILTER_ERROR'; error: string }
  | { type: 'WS_STATUS'; status: WsConnectionStatus }
  | { type: 'WS_SNAPSHOT'; vehicles: Vehicle[]; syncedAtMs: number }
  | { type: 'WS_VEHICLE_UPDATE'; vehicle: Vehicle; syncedAtMs: number }
  | { type: 'STATS_UPDATED'; statistics: FleetStatistics }
  | { type: 'OPEN_MODAL'; vehicleId: string }
  | { type: 'MODAL_DETAIL_LOADED'; vehicle: Vehicle }
  | { type: 'MODAL_DETAIL_FAILED' }
  | { type: 'CLOSE_MODAL' }
  | { type: 'CLEAR_ERROR' };

const initialState: FleetState = {
  vehicles: [],
  statistics: null,
  activeFilter: 'all',
  selectedVehicleId: null,
  isModalOpen: false,
  isModalLoading: false,
  isLoading: true,
  isFiltering: false,
  error: null,
  wsStatus: 'connecting',
  lastSyncAtMs: null,
};

function applyFilter(vehicles: Vehicle[], filter: StatusFilter): Vehicle[] {
  if (filter === 'all') return vehicles;
  return vehicles.filter((vehicle) => vehicle.status === filter);
}

function pickNewerVehicle(existing: Vehicle, incoming: Vehicle): Vehicle {
  return Date.parse(existing.lastUpdated) > Date.parse(incoming.lastUpdated)
    ? existing
    : incoming;
}

/** Inserts or replaces a vehicle, keeping whichever copy is newer. */
function upsertVehicle(vehicles: Vehicle[], incoming: Vehicle): Vehicle[] {
  const index = vehicles.findIndex((item) => item.id === incoming.id);
  if (index === -1) return [incoming, ...vehicles];

  const existing = vehicles[index];
  const winner = pickNewerVehicle(existing, incoming);
  if (winner === existing) return vehicles;

  const next = vehicles.slice();
  next[index] = winner;
  return next;
}

/** Uses the incoming list, but keeps our copy of any vehicle that is newer. */
function mergeVehicleList(current: Vehicle[], incoming: Vehicle[]): Vehicle[] {
  const currentById = new Map(current.map((item) => [item.id, item]));
  return incoming.map((item) => {
    const existing = currentById.get(item.id);
    return existing ? pickNewerVehicle(existing, item) : item;
  });
}

function fleetReducer(state: FleetState, action: FleetAction): FleetState {
  switch (action.type) {
    case 'LOAD_START':
      return { ...state, isLoading: true, error: null };

    case 'LOAD_SUCCESS':
      return {
        ...state,
        vehicles: mergeVehicleList(state.vehicles, action.vehicles),
        statistics: action.statistics,
        isLoading: false,
        error: null,
        lastSyncAtMs: action.syncedAtMs,
      };

    case 'LOAD_ERROR':
      return { ...state, isLoading: false, error: action.error };

    case 'FILTER_START':
      return {
        ...state,
        activeFilter: action.filter,
        isFiltering: true,
        error: null,
      };

    case 'FILTER_SUCCESS':
      return {
        ...state,
        // A status-filtered response is only a subset, so merge it in rather
        // than replacing the list (and never overwrite a newer live update).
        vehicles:
          action.filter === 'all'
            ? mergeVehicleList(state.vehicles, action.vehicles)
            : action.vehicles.reduce(upsertVehicle, state.vehicles),
        isFiltering: false,
        lastSyncAtMs: action.syncedAtMs,
      };

    case 'FILTER_ERROR':
      return { ...state, isFiltering: false, error: action.error };

    case 'WS_STATUS':
      return { ...state, wsStatus: action.status };

    case 'WS_SNAPSHOT':
      return {
        ...state,
        vehicles: action.vehicles,
        statistics: null,
        isLoading: false,
        error: null,
        lastSyncAtMs: action.syncedAtMs,
      };

    case 'WS_VEHICLE_UPDATE':
      return {
        ...state,
        vehicles: upsertVehicle(state.vehicles, action.vehicle),
        statistics: null,
        lastSyncAtMs: action.syncedAtMs,
      };

    case 'STATS_UPDATED':
      return {
        ...state,
        statistics: action.statistics,
      };

    case 'OPEN_MODAL':
      return {
        ...state,
        selectedVehicleId: action.vehicleId,
        isModalOpen: true,
        isModalLoading: true,
      };

    case 'MODAL_DETAIL_LOADED':
      return {
        ...state,
        vehicles: upsertVehicle(state.vehicles, action.vehicle),
        isModalLoading: false,
      };

    case 'MODAL_DETAIL_FAILED':
      return { ...state, isModalLoading: false };

    case 'CLOSE_MODAL':
      // Keep selectedVehicleId so the dialog can play its exit animation.
      return { ...state, isModalOpen: false, isModalLoading: false };

    case 'CLEAR_ERROR':
      return { ...state, error: null };

    default:
      return state;
  }
}

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

function abortPending(ref: MutableRefObject<AbortController | null>): void {
  ref.current?.abort();
  ref.current = null;
}

function nextAbortSignal(
  ref: MutableRefObject<AbortController | null>,
): AbortSignal {
  abortPending(ref);
  const controller = new AbortController();
  ref.current = controller;
  return controller.signal;
}

export function FleetProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(fleetReducer, initialState);
  const loadAbortRef = useRef<AbortController | null>(null);
  const filterAbortRef = useRef<AbortController | null>(null);
  const modalAbortRef = useRef<AbortController | null>(null);

  const loadVehicles = useCallback(async () => {
    const signal = nextAbortSignal(loadAbortRef);

    dispatch({ type: 'LOAD_START' });
    try {
      const [vehicles, statistics] = await Promise.all([
        fetchVehicles(signal),
        // Statistics are optional: without them we compute our own from vehicles.
        fetchFleetStatistics(signal).catch((err: unknown) => {
          if (isAbortError(err)) throw err;
          return null;
        }),
      ]);
      dispatch({
        type: 'LOAD_SUCCESS',
        vehicles,
        statistics,
        syncedAtMs: Date.now(),
      });
    } catch (err) {
      if (isAbortError(err)) return;
      const message =
        err instanceof Error ? err.message : 'Unable to load fleet data.';
      dispatch({ type: 'LOAD_ERROR', error: message });
    }
  }, []);

  useEffect(() => {
    void loadVehicles();
    return () => abortPending(loadAbortRef);
  }, [loadVehicles]);

  useEffect(() => {
    let statsController: AbortController | null = null;

    const syncStatsFromServer = async () => {
      statsController?.abort();
      const controller = new AbortController();
      statsController = controller;
      try {
        const statistics = await fetchFleetStatistics(controller.signal);
        dispatch({ type: 'STATS_UPDATED', statistics });
      } catch (err) {
        if (isAbortError(err)) return;
        // Keep existing or fallback computed statistics on transient failure
      }
    };

    const wsClient = new FleetWebSocketClient({
      onStatusChange: (status) => {
        dispatch({ type: 'WS_STATUS', status });
      },
      onVehiclesSnapshot: (vehicles) => {
        dispatch({ type: 'WS_SNAPSHOT', vehicles, syncedAtMs: Date.now() });
        void syncStatsFromServer();
      },
      onVehicleUpdated: (vehicle) => {
        dispatch({ type: 'WS_VEHICLE_UPDATE', vehicle, syncedAtMs: Date.now() });
        void syncStatsFromServer();
      },
      onStatisticsUpdated: (statistics) => {
        dispatch({ type: 'STATS_UPDATED', statistics });
      },
    });

    wsClient.connect();
    return () => {
      statsController?.abort();
      wsClient.disconnect();
    };
  }, []);

  const setFilter = useCallback(async (filter: StatusFilter) => {
    const signal = nextAbortSignal(filterAbortRef);

    dispatch({ type: 'FILTER_START', filter });
    try {
      const vehicles =
        filter === 'all'
          ? await fetchVehicles(signal)
          : await fetchVehiclesByStatus(filter, signal);

      dispatch({
        type: 'FILTER_SUCCESS',
        filter,
        vehicles,
        syncedAtMs: Date.now(),
      });
    } catch (err) {
      if (isAbortError(err)) return;
      const message =
        err instanceof Error ? err.message : 'Unable to filter vehicles.';
      dispatch({ type: 'FILTER_ERROR', error: message });
    }
  }, []);

  const openVehicleModal = useCallback(async (vehicle: Vehicle) => {
    const signal = nextAbortSignal(modalAbortRef);

    dispatch({ type: 'OPEN_MODAL', vehicleId: vehicle.id });
    try {
      const freshDetail = await fetchVehicleById(vehicle.id, signal);
      dispatch({ type: 'MODAL_DETAIL_LOADED', vehicle: freshDetail });
    } catch (err) {
      if (isAbortError(err)) return;
      dispatch({ type: 'MODAL_DETAIL_FAILED' });
    }
  }, []);

  const closeVehicleModal = useCallback(() => {
    abortPending(modalAbortRef);
    dispatch({ type: 'CLOSE_MODAL' });
  }, []);

  const clearError = useCallback(() => {
    dispatch({ type: 'CLEAR_ERROR' });
  }, []);

  const {
    vehicles,
    activeFilter,
    selectedVehicleId,
    isModalOpen,
    isModalLoading,
    isLoading,
    isFiltering,
    error,
    wsStatus,
    lastSyncAtMs,
  } = state;

  const visibleVehicles = useMemo(
    () => applyFilter(vehicles, activeFilter),
    [vehicles, activeFilter],
  );

  const statistics = useMemo(
    () =>
      state.statistics ??
      (lastSyncAtMs === null
        ? null
        : computeStatisticsFromVehicles(
            vehicles,
            new Date(lastSyncAtMs).toISOString(),
          )),
    [state.statistics, vehicles, lastSyncAtMs],
  );

  const selectedVehicle = useMemo(
    () => vehicles.find((item) => item.id === selectedVehicleId) ?? null,
    [vehicles, selectedVehicleId],
  );

  const value = useMemo<FleetContextValue>(
    () => ({
      allVehicles: vehicles,
      visibleVehicles,
      statistics,
      activeFilter,
      selectedVehicle,
      isModalOpen,
      isModalLoading,
      isLoading,
      isFiltering,
      error,
      wsStatus,
      lastSyncAtMs,
      setFilter,
      refreshFleet: loadVehicles,
      openVehicleModal,
      closeVehicleModal,
      clearError,
    }),
    [
      vehicles,
      visibleVehicles,
      statistics,
      activeFilter,
      selectedVehicle,
      isModalOpen,
      isModalLoading,
      isLoading,
      isFiltering,
      error,
      wsStatus,
      lastSyncAtMs,
      setFilter,
      loadVehicles,
      openVehicleModal,
      closeVehicleModal,
      clearError,
    ],
  );

  return (
    <FleetContext.Provider value={value}>{children}</FleetContext.Provider>
  );
}
