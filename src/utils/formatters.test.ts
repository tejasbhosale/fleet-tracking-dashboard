import { describe, expect, it } from 'vitest';
import type { Vehicle } from '../types/fleet';
import {
  computeStatisticsFromVehicles,
  formatCoordinates,
  formatDateTime,
  formatRelativeAge,
  formatShortTime,
  formatSpeed,
  getTelemetryBarColor,
} from './formatters';

describe('formatters', () => {
  it('formats date-time and short time safely', () => {
    expect(formatDateTime(null)).toBe('-');
    expect(formatDateTime('invalid-date')).toBe('-');
    expect(formatDateTime('2026-12-11T10:18:40.887Z')).toMatch(
      /^\d{2}\/\d{2}\/\d{4}, \d{2}:\d{2}:\d{2}$/,
    );

    expect(formatShortTime(undefined)).toBe('--:--');
    expect(formatShortTime('not-a-date')).toBe('--:--');
    expect(formatShortTime('2026-12-11T10:18:40.887Z')).toMatch(/^\d{2}:\d{2}$/);
  });

  it('formats coordinates with requested precision', () => {
    expect(formatCoordinates(null)).toBe('-');
    expect(formatCoordinates({ lat: 37.7857058, lng: -122.4756069 })).toBe(
      '37.7857, -122.4756',
    );
    expect(formatCoordinates({ lat: 37.7857058, lng: -122.4756069 }, 6)).toBe(
      '37.785706, -122.475607',
    );
  });

  it('formats speed in km/h', () => {
    expect(formatSpeed(null)).toBe('0 km/h');
    expect(formatSpeed(undefined)).toBe('0 km/h');
    expect(formatSpeed(45.6)).toBe('46 km/h');
  });

  it('formats relative sync age', () => {
    const base = 1_700_000_000_000;
    expect(formatRelativeAge(null, base)).toBe('Waiting for sync');
    expect(formatRelativeAge(base - 15_000, base)).toBe('Updated 15s ago');
    expect(formatRelativeAge(base - 180_000, base)).toBe('Updated 3m ago');
    expect(formatRelativeAge(base - 7_200_000, base)).toBe('Updated 2h ago');
  });

  it('selects telemetry bar colors by threshold', () => {
    expect(getTelemetryBarColor(20)).toBe('telemetry.low');
    expect(getTelemetryBarColor(44)).toBe('telemetry.medium');
    expect(getTelemetryBarColor(80)).toBe('telemetry.high');
  });

  it('computes fleet statistics from vehicles with integer average speed', () => {
    const sample: Vehicle[] = [
      {
        id: '1',
        vehicleNumber: 'FL-001',
        driverName: 'John Smith',
        status: 'delivered',
        destination: 'Downtown',
        currentLocation: { lat: 37.7, lng: -122.4 },
        speed: 0,
        lastUpdated: '2026-12-11T10:00:00.000Z',
        estimatedArrival: null,
      },
      {
        id: '2',
        vehicleNumber: 'FL-002',
        driverName: 'Maria Garcia',
        status: 'en_route',
        destination: 'Airport',
        currentLocation: { lat: 37.8, lng: -122.3 },
        speed: 55,
        lastUpdated: '2026-12-11T10:00:00.000Z',
        estimatedArrival: '2026-12-11T10:30:00.000Z',
      },
      {
        id: '3',
        vehicleNumber: 'FL-003',
        driverName: 'David Chen',
        status: 'idle',
        destination: 'Campus',
        currentLocation: { lat: 37.8, lng: -122.4 },
        speed: 0,
        lastUpdated: '2026-12-11T10:00:00.000Z',
        estimatedArrival: null,
      },
    ];

    const stats = computeStatisticsFromVehicles(
      sample,
      '2026-12-11T10:05:00.000Z',
    );

    expect(stats).toEqual({
      total: 3,
      idle: 1,
      en_route: 1,
      delivered: 1,
      average_speed: 18,
      timestamp: '2026-12-11T10:05:00.000Z',
    });

    expect(computeStatisticsFromVehicles([], '2026-12-11T10:05:00.000Z')).toEqual({
      total: 0,
      idle: 0,
      en_route: 0,
      delivered: 0,
      average_speed: 0,
      timestamp: '2026-12-11T10:05:00.000Z',
    });
  });
});
