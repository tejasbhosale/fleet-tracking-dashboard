import {
  Box,
  LinearProgress,
  Paper,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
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
  const isLive = wsStatus === 'connected';

  return (
    <Paper
      sx={{
        flex: 1,
        minWidth: 0,
        borderRadius: 2.5,
        overflow: 'hidden',
        bgcolor: 'background.paper',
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

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
          <Box
            component="span"
            sx={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              bgcolor: isLive ? '#16a34a' : '#f59e0b',
            }}
          />
          <Typography
            variant="caption"
            sx={{
              fontWeight: 600,
              fontSize: '0.75rem',
              color: isLive ? '#16a34a' : '#b45309',
            }}
          >
            {isLive ? 'Live' : 'Syncing'}
          </Typography>
        </Box>
      </Box>

      {isFiltering && <LinearProgress sx={{ height: 2 }} />}

      <TableContainer sx={{ maxHeight: { md: 'calc(100vh - 160px)' } }}>
        <Table
          stickyHeader
          size="small"
          aria-label="Fleet vehicles table"
          sx={{
            '& .MuiTableCell-root': {
              px: 1.25,
            },
          }}
        >
          <TableHead>
            <TableRow>
              {COLUMNS.map((column) => (
                <TableCell
                  key={column}
                  sx={{
                    bgcolor: '#ffffff',
                    color: '#475569',
                    fontWeight: 600,
                    fontSize: '0.75rem',
                    py: 1.25,
                    whiteSpace: 'nowrap',
                    borderBottom: '1px solid #e2e8f0',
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
                    <TableCell key={col} sx={{ py: 1.5 }}>
                      <Skeleton variant="text" width="80%" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : vehicles.length === 0 ? (
              <TableRow>
                <TableCell colSpan={COLUMNS.length} sx={{ py: 6, textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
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
                    '&:last-child td': { borderBottom: 0 },
                    '&:hover': { bgcolor: '#f8fafc' },
                    '&:focus-visible': {
                      outline: '2px solid #2563eb',
                      outlineOffset: -2,
                    },
                  }}
                >
                  <TableCell sx={{ py: 1.25, whiteSpace: 'nowrap' }}>
                    <Typography
                      component="span"
                      sx={{
                        color: '#2563eb',
                        fontWeight: 700,
                        fontSize: '0.75rem',
                      }}
                    >
                      {vehicle.vehicleNumber}
                    </Typography>
                  </TableCell>

                  <TableCell
                    sx={{
                      py: 1.25,
                      fontSize: '0.75rem',
                      color: 'text.primary',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {vehicle.driverName}
                  </TableCell>

                  <TableCell sx={{ py: 1.25 }}>
                    <StatusBadge status={vehicle.status} />
                  </TableCell>

                  <TableCell
                    sx={{
                      py: 1.25,
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      color: 'text.primary',
                      whiteSpace: 'nowrap',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {formatSpeed(vehicle.speed)}
                  </TableCell>

                  <TableCell
                    sx={{
                      py: 1.25,
                      fontSize: '0.75rem',
                      color: 'text.primary',
                    }}
                  >
                    {vehicle.destination}
                  </TableCell>

                  <TableCell
                    sx={{
                      py: 1.25,
                      fontSize: '0.75rem',
                      color: 'text.primary',
                      whiteSpace: 'nowrap',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {vehicle.estimatedArrival
                      ? formatShortTime(vehicle.estimatedArrival)
                      : '-'}
                  </TableCell>

                  <TableCell
                    sx={{
                      py: 1.25,
                      fontSize: '0.75rem',
                      color: 'text.primary',
                      whiteSpace: 'nowrap',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {formatDateTime(vehicle.lastUpdated)}
                  </TableCell>

                  <TableCell
                    sx={{
                      py: 1.25,
                      fontSize: '0.75rem',
                      color: 'text.primary',
                      whiteSpace: 'nowrap',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {formatCoordinates(vehicle.currentLocation, 4)}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
}
