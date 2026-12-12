import { expect } from 'vitest';
import type { FleetStatistics, Vehicle } from '../../types/fleet';

export * from './fleetFixtures';

export function assertValidVehicleContract(vehicle: Vehicle): void {
  expect(typeof vehicle.id).toBe('string');
  expect(vehicle.vehicleNumber).toMatch(/^FL-\d+$/);
  expect(typeof vehicle.driverName).toBe('string');
  expect(['idle', 'en_route', 'delivered']).toContain(vehicle.status);
  expect(typeof vehicle.destination).toBe('string');
  expect(typeof vehicle.currentLocation.lat).toBe('number');
  expect(typeof vehicle.currentLocation.lng).toBe('number');
  expect(typeof vehicle.speed).toBe('number');
  expect(typeof vehicle.lastUpdated).toBe('string');
  expect(
    vehicle.estimatedArrival === null ||
      typeof vehicle.estimatedArrival === 'string',
  ).toBe(true);
}

export function assertValidStatisticsContract(stats: FleetStatistics): void {
  expect(typeof stats.total).toBe('number');
  expect(typeof stats.idle).toBe('number');
  expect(typeof stats.en_route).toBe('number');
  expect(typeof stats.delivered).toBe('number');
  expect(typeof stats.average_speed).toBe('number');
  expect(typeof stats.timestamp).toBe('string');
  expect(stats.idle + stats.en_route + stats.delivered).toBe(stats.total);
}
