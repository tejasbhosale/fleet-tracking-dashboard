import { Stack } from '@mui/material';
import { useFleet } from '../../hooks/useFleet';
import { FleetStatsGrid } from '../vehicles/FleetStatsGrid';
import { LiveStatusPill } from '../vehicles/LiveStatusPill';
import { StatusFilterGrid } from '../vehicles/StatusFilterGrid';

export function Sidebar() {
  const {
    wsStatus,
    activeFilter,
    statistics,
    allVehicles,
    lastSyncAtMs,
    setFilter,
  } = useFleet();

  return (
    <Stack
      component="aside"
      spacing={2.5}
      sx={{
        width: { xs: '100%', md: 264 },
        flexShrink: 0,
      }}
    >
      <LiveStatusPill status={wsStatus} />
      <StatusFilterGrid
        activeFilter={activeFilter}
        statistics={statistics}
        fallbackTotal={allVehicles.length}
        onSelectFilter={setFilter}
      />
      <FleetStatsGrid statistics={statistics} lastSyncAtMs={lastSyncAtMs} />
    </Stack>
  );
}
