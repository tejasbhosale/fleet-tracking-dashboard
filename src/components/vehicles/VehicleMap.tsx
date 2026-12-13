import { Box, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { CircleMarker, MapContainer, TileLayer, Tooltip } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useFleet } from '../../hooks/useFleet';
import type { Vehicle } from '../../types/fleet';
import { getStatusMeta } from '../../utils/formatters';

interface VehicleMapProps {
  vehicles: Vehicle[];
  onSelectVehicle: (vehicle: Vehicle) => void;
}

// Default export because the map is loaded with React.lazy.
export default function VehicleMap({
  vehicles,
  onSelectVehicle,
}: VehicleMapProps) {
  const { activeFilter } = useFleet();
  const theme = useTheme();
  const palette = (theme.vars ?? theme).palette;

  if (vehicles.length === 0) {
    return (
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ py: 5, textAlign: 'center' }}
      >
        No vehicles to show on the map.
      </Typography>
    );
  }

  return (
    <Box
      sx={{
        flex: 1,
        minHeight: 400,
        display: 'flex',
        // Keeps Leaflet's own z-indexes from covering the rest of the page.
        isolation: 'isolate',
      }}
    >
      <MapContainer
        // Bounds are only used on first render, so live updates don't move the
        // user's view. The key recreates the map to refit when the filter changes.
        key={activeFilter}
        bounds={vehicles.map(({ currentLocation: { lat, lng } }) => [lat, lng])}
        boundsOptions={{ padding: [30, 30], maxZoom: 14 }}
        style={{ flex: 1 }}
      >
        <TileLayer
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        {vehicles.map((vehicle) => (
          <CircleMarker
            key={vehicle.id}
            center={vehicle.currentLocation}
            radius={9}
            pathOptions={{
              color: palette.mapMarker.stroke,
              weight: 2,
              fillColor:
                palette.vehicleStatus[getStatusMeta(vehicle.status).themeKey]
                  .dot,
              fillOpacity: 1,
            }}
            eventHandlers={{ click: () => onSelectVehicle(vehicle) }}
          >
            <Tooltip>
              {vehicle.vehicleNumber} • {vehicle.driverName}
            </Tooltip>
          </CircleMarker>
        ))}
      </MapContainer>
    </Box>
  );
}
