import { lazy, Suspense, useState } from 'react';
import {
  Box,
  LinearProgress,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import type { Vehicle, WsConnectionStatus } from '../../types/fleet';
import {
  formatCoordinates,
  formatDateTime,
  formatShortTime,
  formatSpeed,
} from '../../utils/formatters';
import { StatusBadge } from './StatusBadge';

// Loaded on demand, so the map library isn't part of the initial download.
const VehicleMap = lazy(() => import('./VehicleMap'));

interface VehicleTableProps {
  vehicles: Vehicle[];
  isLoading: boolean;
  isFiltering: boolean;
  wsStatus: WsConnectionStatus;
  onSelectVehicle: (vehicle: Vehicle) => void;
}

const COLUMNS = [
  'Vehicle',
  'Driver',
  'Status',
  'Speed',
  'Destination',
  'ETA',
  'Last Update',
  'Location',
] as const;

export function VehicleTable({
  vehicles,
  isLoading,
  isFiltering,
  wsStatus,
  onSelectVehicle,
}: VehicleTableProps) {
  const [view, setView] = useState<'table' | 'map'>('table');
  const isLive = wsStatus === 'connected';

  return (
    <Box
      component="section"
      sx={{
        flex: 1,
        minWidth: 0,
        minHeight: 0,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Box
        sx={{
          px: 2.25,
          py: 1.5,
          borderBottom: '1px solid',
          borderColor: 'divider',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Typography
          variant="subtitle1"
          sx={{ fontWeight: 700, fontSize: '0.9375rem', color: 'text.primary' }}
        >
          Vehicles ({vehicles.length})
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <ToggleButtonGroup
            exclusive
            size="small"
            value={view}
            // MUI sends null when the active button is clicked again.
            onChange={(_, next) => next && setView(next)}
            aria-label="Vehicle view"
            sx={{
              '& .MuiToggleButton-root': {
                px: 1.25,
                py: 0.25,
                fontSize: '0.75rem',
                textTransform: 'none',
              },
            }}
          >
            <ToggleButton value="table">Table</ToggleButton>
            <ToggleButton value="map">Map</ToggleButton>
          </ToggleButtonGroup>

          <Typography
            component="span"
            sx={{
              px: 1.25,
              py: 0.5,
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: '9999px',
              fontWeight: 600,
              fontSize: '0.75rem',
              lineHeight: 1.4,
              color: isLive ? 'connection.live' : 'connection.pending',
            }}
          >
            {isLive ? 'Live' : 'Syncing'}
          </Typography>
        </Box>
      </Box>

      {isFiltering && <LinearProgress sx={{ height: 2 }} />}

      {view === 'map' ? (
        <Suspense fallback={<LinearProgress sx={{ height: 2 }} />}>
          <VehicleMap vehicles={vehicles} onSelectVehicle={onSelectVehicle} />
        </Suspense>
      ) : (
        <TableContainer sx={{ flex: 1, minHeight: 0 }}>
          <Table
            stickyHeader
            size="small"
            aria-label="Fleet vehicles table"
            sx={{
              '& .MuiTableCell-root': { px: 1.25 },
              '& .MuiTableCell-body': {
                py: 0.75,
                fontSize: '0.75rem',
                fontVariantNumeric: 'tabular-nums',
                borderColor: 'divider',
              },
            }}
          >
            <TableHead>
              <TableRow>
                {COLUMNS.map((column) => (
                  <TableCell
                    key={column}
                    sx={{
                      bgcolor: 'surface.subtle',
                      color: 'tableHeader.text',
                      fontWeight: 600,
                      fontSize: '0.75rem',
                      py: 1,
                      whiteSpace: 'nowrap',
                      borderBottom: '1px solid',
                      borderColor: 'divider',
                    }}
                  >
                    {column}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {isLoading && vehicles.length === 0 ? (
                Array.from({ length: 8 }).map((_, index) => (
                  <TableRow key={index}>
                    {COLUMNS.map((col) => (
                      <TableCell key={col}>
                        <Skeleton variant="text" width="80%" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : vehicles.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={COLUMNS.length} align="center">
                    <Typography variant="body2" color="text.secondary" sx={{ py: 5 }}>
                      No vehicles match the selected status filter.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                vehicles.map((vehicle) => (
                  <TableRow
                    key={vehicle.id}
                    hover
                    tabIndex={0}
                    onClick={() => onSelectVehicle(vehicle)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        onSelectVehicle(vehicle);
                      }
                    }}
                    sx={{
                      cursor: 'pointer',
                      '&:hover': { bgcolor: 'surface.subtle' },
                      '&:focus-visible': {
                        outline: '2px solid',
                        outlineColor: 'accent.main',
                        outlineOffset: -2,
                      },
                    }}
                  >
                    <TableCell
                      sx={{
                        color: 'accent.main',
                        textDecoration: 'underline',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {vehicle.vehicleNumber}
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      {vehicle.driverName}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={vehicle.status} />
                    </TableCell>
                    <TableCell>
                      <Box
                        component="span"
                        sx={{
                          display: 'inline-block',
                          px: 0.9,
                          py: 0.25,
                          borderRadius: 1,
                          bgcolor: 'surface.muted',
                          fontWeight: 700,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {formatSpeed(vehicle.speed)}
                      </Box>
                    </TableCell>
                    <TableCell>{vehicle.destination}</TableCell>
                    <TableCell>
                      {vehicle.estimatedArrival
                        ? formatShortTime(vehicle.estimatedArrival)
                        : '-'}
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      {formatDateTime(vehicle.lastUpdated)}
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      {formatCoordinates(vehicle.currentLocation, 4)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}
