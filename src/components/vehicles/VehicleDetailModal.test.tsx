import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { Vehicle } from '../../types/fleet';
import { VehicleDetailModal } from './VehicleDetailModal';

const VEHICLE: Vehicle = {
  id: 'v1',
  vehicleNumber: 'FL-001',
  driverName: 'John Smith',
  driverPhone: '+12600433985',
  status: 'delivered',
  destination: 'Residential Complex A',
  currentLocation: { lat: 37.757857, lng: -122.434019 },
  speed: 0,
  lastUpdated: '2026-12-11T10:18:40.887Z',
  estimatedArrival: null,
  batteryLevel: 20,
  fuelLevel: 44,
};

describe('VehicleDetailModal', () => {
  it('renders vehicle telemetry details and closes on button click', () => {
    const onClose = vi.fn();
    render(
      <VehicleDetailModal
        vehicle={VEHICLE}
        open
        isLoading={false}
        onClose={onClose}
      />,
    );

    expect(screen.getByText('FL-001')).toBeInTheDocument();
    expect(screen.getByText('John Smith • DELIVERED')).toBeInTheDocument();
    expect(screen.getByText('+12600433985')).toBeInTheDocument();
    expect(screen.getByText('Residential Complex A')).toBeInTheDocument();
    expect(screen.getByText(/37\.757857/)).toBeInTheDocument();
    expect(screen.getByText(/-122\.434019/)).toBeInTheDocument();
    expect(screen.getByText('20%')).toBeInTheDocument();
    expect(screen.getByText('44%')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Close vehicle details' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
