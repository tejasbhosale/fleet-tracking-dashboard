import type { FleetStatistics, Vehicle, VehicleStatus } from '../types/fleet';

export interface StatusMeta {
  label: string;
  badgeText: string;
  dotColor: string;
  bgColor: string;
  textColor: string;
  borderColor: string;
}

export const STATUS_META: Record<VehicleStatus, StatusMeta> = {
  idle: {
    label: 'Idle',
    badgeText: 'IDLE',
    dotColor: '#64748b',
    bgColor: '#f1f5f9',
    textColor: '#475569',
    borderColor: '#e2e8f0',
  },
  en_route: {
    label: 'En Route',
    badgeText: 'EN ROUTE',
    dotColor: '#0284c7',
    bgColor: '#e0f2fe',
    textColor: '#0369a1',
    borderColor: '#bae6fd',
  },
  delivered: {
    label: 'Delivered',
    badgeText: 'DELIVERED',
    dotColor: '#16a34a',
    bgColor: '#dcfce7',
    textColor: '#15803d',
    borderColor: '#bbf7d0',
  },
};

/** Falls back to a neutral style so a status added by the server can't crash the UI. */
export function getStatusMeta(status: string): StatusMeta {
  if (Object.hasOwn(STATUS_META, status)) {
    return STATUS_META[status as VehicleStatus];
  }
  const label = status.replaceAll('_', ' ');
  return { ...STATUS_META.idle, label, badgeText: label.toUpperCase() };
}

const DATE_FORMATTER = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

const TIME_FORMATTER = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
});

const SHORT_TIME_FORMATTER = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

function parseValidDate(isoString: string | null | undefined): Date | null {
  if (!isoString) return null;
  const date = new Date(isoString);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDateTime(isoString: string | null | undefined): string {
  const date = parseValidDate(isoString);
  if (!date) return '-';
  return `${DATE_FORMATTER.format(date)}, ${TIME_FORMATTER.format(date)}`;
}

export function formatShortTime(isoString: string | null | undefined): string {
  const date = parseValidDate(isoString);
  if (!date) return '--:--';
  return SHORT_TIME_FORMATTER.format(date);
}

export function formatCoordinates(
  location: { lat: number; lng: number } | null | undefined,
  decimals = 4,
): string {
  if (!location) return '-';
  return `${location.lat.toFixed(decimals)}, ${location.lng.toFixed(decimals)}`;
}

export function formatSpeed(speed: number | null | undefined): string {
  if (speed === null || speed === undefined || Number.isNaN(speed)) return '0 km/h';
  return `${Math.round(speed)} km/h`;
}

export function formatRelativeAge(timestampMs: number | null, nowMs: number): string {
  if (!timestampMs) return 'Waiting for sync';
  const diffSeconds = Math.max(0, Math.floor((nowMs - timestampMs) / 1000));
  if (diffSeconds < 60) return `Updated ${diffSeconds}s ago`;
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `Updated ${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  return `Updated ${diffHours}h ago`;
}

export function getTelemetryBarColor(percent: number): string {
  if (percent <= 25) return '#ec3f18';
  if (percent <= 55) return '#f59e0b';
  return '#16a34a';
}

export function computeStatisticsFromVehicles(
  vehicles: Vehicle[],
  timestamp?: string,
): FleetStatistics {
  let idle = 0;
  let enRoute = 0;
  let delivered = 0;
  let speedSum = 0;

  for (const vehicle of vehicles) {
    if (vehicle.status === 'idle') idle += 1;
    else if (vehicle.status === 'en_route') enRoute += 1;
    else if (vehicle.status === 'delivered') delivered += 1;
    speedSum += vehicle.speed ?? 0;
  }

  const total = vehicles.length;
  const averageSpeed = total > 0 ? Math.round(speedSum / total) : 0;

  return {
    total,
    idle,
    en_route: enRoute,
    delivered,
    average_speed: averageSpeed,
    timestamp: timestamp ?? new Date().toISOString(),
  };
}
