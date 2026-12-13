import {
  Box,
  CircularProgress,
  Dialog,
  DialogContent,
  IconButton,
  LinearProgress,
  Typography,
} from '@mui/material';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import BatteryChargingFullRoundedIcon from '@mui/icons-material/BatteryChargingFullRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import LocalGasStationRoundedIcon from '@mui/icons-material/LocalGasStationRounded';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import NearMeOutlinedIcon from '@mui/icons-material/NearMeOutlined';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import SpeedRoundedIcon from '@mui/icons-material/SpeedRounded';
import TrendingUpRoundedIcon from '@mui/icons-material/TrendingUpRounded';
import type { ReactNode } from 'react';
import type { Vehicle } from '../../types/fleet';
import {
  formatDateTime,
  formatSpeed,
  getStatusMeta,
  getTelemetryBarColor,
} from '../../utils/formatters';
import { StatusBadge } from './StatusBadge';

interface VehicleDetailModalProps {
  vehicle: Vehicle | null;
  open: boolean;
  isLoading: boolean;
  onClose: () => void;
}

interface DetailFieldCardProps {
  icon: ReactNode;
  label: string;
  children: ReactNode;
  fullWidth?: boolean;
}

function DetailFieldCard({
  icon,
  label,
  children,
  fullWidth = false,
}: DetailFieldCardProps) {
  return (
    <Box
      sx={{
        p: 1.5,
        borderRadius: 2,
        bgcolor: 'surface.subtle',
        borderLeft: '3px solid',
        borderLeftColor: 'accent.main',
        gridColumn: fullWidth ? '1 / -1' : 'auto',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 0.6,
          color: 'text.secondary',
          mb: 0.5,
        }}
      >
        {icon}
        <Typography
          sx={{
            fontSize: '0.6875rem',
            letterSpacing: '0.02em',
          }}
        >
          {label}
        </Typography>
      </Box>
      {children}
    </Box>
  );
}

function TelemetryProgress({ value }: { value: number }) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const barColor = getTelemetryBarColor(clamped);

  return (
    <Box>
      <Typography
        sx={{
          fontSize: '0.875rem',
          fontWeight: 700,
          color: 'text.primary',
          mb: 0.75,
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {clamped}%
      </Typography>
      <LinearProgress
        variant="determinate"
        value={clamped}
        sx={{
          height: 6,
          borderRadius: '9999px',
          bgcolor: 'divider',
          '& .MuiLinearProgress-bar': {
            bgcolor: barColor,
            borderRadius: '9999px',
          },
        }}
      />
    </Box>
  );
}

export function VehicleDetailModal({
  vehicle,
  open,
  isLoading,
  onClose,
}: VehicleDetailModalProps) {
  if (!vehicle) return null;

  const statusLabel = getStatusMeta(vehicle.status).badgeText;
  const batteryLevel = vehicle.batteryLevel ?? 0;
  const fuelLevel = vehicle.fuelLevel ?? 0;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      aria-labelledby="vehicle-detail-title"
      slotProps={{
        backdrop: {
          sx: {
            backdropFilter: 'blur(4px)',
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
          },
        },
        paper: {
          sx: {
            borderRadius: 3,
            maxWidth: 460,
            // Removes the grey overlay MUI adds to dialogs in dark mode.
            backgroundImage: 'none',
            border: '1px solid',
            borderColor: 'divider',
            boxShadow: '0 20px 50px rgba(15, 23, 42, 0.18)',
          },
        },
      }}
    >
      <Box
        sx={{
          px: 2.5,
          py: 2,
          borderBottom: '1px solid',
          borderColor: 'divider',
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: 1.5,
        }}
      >
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <LocalShippingOutlinedIcon
              sx={{ fontSize: 19, color: 'text.primary' }}
            />
            <Typography
              id="vehicle-detail-title"
              sx={{
                fontWeight: 700,
                fontSize: '1rem',
                color: 'text.primary',
              }}
            >
              {vehicle.vehicleNumber}
            </Typography>
            {isLoading && <CircularProgress size={14} />}
          </Box>
          <Typography
            variant="caption"
            sx={{
              mt: 0.4,
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
              color: 'text.secondary',
              fontSize: '0.75rem',
            }}
          >
            <PersonOutlineRoundedIcon sx={{ fontSize: 13 }} />
            {vehicle.driverName} • {statusLabel}
          </Typography>
        </Box>

        <IconButton
          onClick={onClose}
          size="small"
          aria-label="Close vehicle details"
          sx={{
            color: 'text.primary',
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 1,
          }}
        >
          <CloseRoundedIcon fontSize="small" />
        </IconButton>
      </Box>

      <DialogContent sx={{ p: 2.5 }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' },
            gap: 1.5,
          }}
        >
          <DetailFieldCard
            icon={<TrendingUpRoundedIcon sx={{ fontSize: 13 }} />}
            label="STATUS"
          >
            <StatusBadge status={vehicle.status} />
          </DetailFieldCard>

          <DetailFieldCard
            icon={<SpeedRoundedIcon sx={{ fontSize: 13 }} />}
            label="CURRENT SPEED"
          >
            <Typography
              sx={{
                fontSize: '0.875rem',
                fontWeight: 700,
                color: 'text.primary',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {formatSpeed(vehicle.speed)}
            </Typography>
          </DetailFieldCard>

          <DetailFieldCard
            icon={<PersonOutlineRoundedIcon sx={{ fontSize: 13 }} />}
            label="DRIVER"
          >
            <Typography
              sx={{ fontSize: '0.875rem', fontWeight: 700, color: 'text.primary' }}
            >
              {vehicle.driverName}
            </Typography>
          </DetailFieldCard>

          <DetailFieldCard
            icon={<PhoneOutlinedIcon sx={{ fontSize: 13 }} />}
            label="PHONE"
          >
            <Typography
              sx={{
                fontSize: '0.875rem',
                fontWeight: 700,
                color: 'text.primary',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {vehicle.driverPhone || 'Unavailable'}
            </Typography>
          </DetailFieldCard>

          <DetailFieldCard
            icon={<LocationOnOutlinedIcon sx={{ fontSize: 13 }} />}
            label="DESTINATION"
          >
            <Typography
              sx={{ fontSize: '0.875rem', fontWeight: 700, color: 'text.primary' }}
            >
              {vehicle.destination}
            </Typography>
          </DetailFieldCard>

          <DetailFieldCard
            icon={<NearMeOutlinedIcon sx={{ fontSize: 13 }} />}
            label="LOCATION"
          >
            <Typography
              sx={{
                px: 1,
                py: 0.75,
                borderRadius: 1,
                bgcolor: 'surface.muted',
                fontFamily: 'Menlo, Consolas, monospace',
                fontSize: '0.8125rem',
                lineHeight: 1.4,
              }}
            >
              {vehicle.currentLocation.lat.toFixed(6)},
              <br />
              {vehicle.currentLocation.lng.toFixed(6)}
            </Typography>
          </DetailFieldCard>

          <DetailFieldCard
            icon={<BatteryChargingFullRoundedIcon sx={{ fontSize: 13 }} />}
            label="BATTERY LEVEL"
          >
            <TelemetryProgress value={batteryLevel} />
          </DetailFieldCard>

          <DetailFieldCard
            icon={<LocalGasStationRoundedIcon sx={{ fontSize: 13 }} />}
            label="FUEL LEVEL"
          >
            <TelemetryProgress value={fuelLevel} />
          </DetailFieldCard>

          <DetailFieldCard
            icon={<AccessTimeRoundedIcon sx={{ fontSize: 13 }} />}
            label="LAST UPDATED"
            fullWidth
          >
            <Typography
              sx={{
                fontSize: '0.875rem',
                fontWeight: 700,
                color: 'text.primary',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {formatDateTime(vehicle.lastUpdated)}
            </Typography>
          </DetailFieldCard>
        </Box>
      </DialogContent>
    </Dialog>
  );
}
