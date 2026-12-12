import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { Vehicle } from '../../types/fleet';
import { VehicleTable } from './VehicleTable';

const SAMPLE_VEHICLES: Vehicle[] = [
  {
    id: 'v1',
    vehicleNumber: 'FL-001',
    driverName: 'John Smith',
    status: 'delivered',
    destination: 'Downtown Office Building',
    currentLocation: { lat: 37.785705, lng: -122.475607 },
    speed: 0,
    lastUpdated: '2026-12-11T10:18:40.887Z',
    estimatedArrival: null,
  },
  {
    id: 'v2',
    vehicleNumber: 'FL-008',
    driverName: 'Jennifer Wilson',
    status: 'en_route',
    destination: 'Tech Park North',
    currentLocation: { lat: 37.808999, lng: -122.466185 },
    speed: 71,
    lastUpdated: '2026-12-11T10:18:40.887Z',
    estimatedArrival: '2026-12-11T10:33:47.651Z',
  },
];

describe('VehicleTable', () => {
  it('renders vehicle rows, status badges, and Live indicator', () => {
    render(
      <VehicleTable
        vehicles={SAMPLE_VEHICLES}
        isLoading={false}
        isFiltering={false}
        wsStatus="connected"
        onSelectVehicle={vi.fn()}
      />,
    );

    expect(screen.getByText('Vehicles (2)')).toBeInTheDocument();
    expect(screen.getByText('Live')).toBeInTheDocument();
    expect(screen.getByText('FL-001')).toBeInTheDocument();
    expect(screen.getByText('Jennifer Wilson')).toBeInTheDocument();
    expect(screen.getByText('EN ROUTE')).toBeInTheDocument();
    expect(screen.getByText('71 km/h')).toBeInTheDocument();
    expect(screen.getByText('37.7857, -122.4756')).toBeInTheDocument();
  });

  it('shows empty state when no vehicles match', () => {
    render(
      <VehicleTable
        vehicles={[]}
        isLoading={false}
        isFiltering={false}
        wsStatus="reconnecting"
        onSelectVehicle={vi.fn()}
      />,
    );

    expect(screen.getByText('Syncing')).toBeInTheDocument();
    expect(
      screen.getByText('No vehicles match the selected status filter.'),
    ).toBeInTheDocument();
  });

  it('invokes onSelectVehicle on row click and Enter key', () => {
    const onSelectVehicle = vi.fn();
    render(
      <VehicleTable
        vehicles={SAMPLE_VEHICLES}
        isLoading={false}
        isFiltering={false}
        wsStatus="connected"
        onSelectVehicle={onSelectVehicle}
      />,
    );

    const firstRow = screen.getByText('FL-001').closest('tr');
    expect(firstRow).not.toBeNull();
    fireEvent.click(firstRow!);
    expect(onSelectVehicle).toHaveBeenCalledWith(SAMPLE_VEHICLES[0]);

    const secondRow = screen.getByText('FL-008').closest('tr');
    expect(secondRow).not.toBeNull();
    fireEvent.keyDown(secondRow!, { key: 'Enter' });
    expect(onSelectVehicle).toHaveBeenCalledWith(SAMPLE_VEHICLES[1]);
  });
});
