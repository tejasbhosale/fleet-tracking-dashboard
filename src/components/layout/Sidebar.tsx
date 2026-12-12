import { Box, Stack } from '@mui/material';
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
    <Box
      component="aside"
      sx={{
        width: { xs: '100%', md: 300 },
        flexShrink: 0,
        overflowY: { md: 'auto' },
        borderStyle: 'solid',
        borderColor: 'divider',
        borderWidth: { xs: '0 0 1px', md: '0 1px 0 0' },
      }}
    >
      <Stack
        spacing={2}
        sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}
      >
        <LiveStatusPill status={wsStatus} />
        <StatusFilterGrid
          activeFilter={activeFilter}
          statistics={statistics}
          fallbackTotal={allVehicles.length}
          onSelectFilter={setFilter}
        />
      </Stack>
      <Box sx={{ p: 2 }}>
        <FleetStatsGrid statistics={statistics} lastSyncAtMs={lastSyncAtMs} />
      </Box>
    </Box>
  );
}
