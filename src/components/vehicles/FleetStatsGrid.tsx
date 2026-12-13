import { Box, Paper, Typography } from '@mui/material';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import GroupOutlinedIcon from '@mui/icons-material/GroupOutlined';
import ShowChartRoundedIcon from '@mui/icons-material/ShowChartRounded';
import TrendingUpRoundedIcon from '@mui/icons-material/TrendingUpRounded';
import type { ReactNode } from 'react';
import { useRelativeTime } from '../../hooks/useRelativeTime';
import type { FleetStatistics } from '../../types/fleet';
import { formatShortTime } from '../../utils/formatters';

interface FleetStatsGridProps {
  statistics: FleetStatistics | null;
  lastSyncAtMs: number | null;
}

interface StatCardItem {
  label: string;
  value: string | number;
  icon: ReactNode;
}

export function FleetStatsGrid({
  statistics,
  lastSyncAtMs,
}: FleetStatsGridProps) {
  const avgSpeedDisplay =
    statistics !== null
      ? Number.isInteger(statistics.average_speed)
        ? statistics.average_speed
        : statistics.average_speed.toFixed(1)
      : '-';

  const items: StatCardItem[] = [
    {
      label: 'TOTAL FLEET',
      value: statistics?.total ?? '-',
      icon: <GroupOutlinedIcon sx={{ fontSize: 12 }} />,
    },
    {
      label: 'AVG SPEED',
      value: avgSpeedDisplay,
      icon: <TrendingUpRoundedIcon sx={{ fontSize: 12 }} />,
    },
    {
      label: 'MOVING',
      value: statistics?.en_route ?? '-',
      icon: <ShowChartRoundedIcon sx={{ fontSize: 12 }} />,
    },
    {
      label: 'LAST UPDATE',
      value: formatShortTime(statistics?.timestamp),
      icon: <AccessTimeRoundedIcon sx={{ fontSize: 12 }} />,
    },
  ];

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 1.25 }}>
        <AccessTimeRoundedIcon sx={{ fontSize: 16, color: 'text.primary' }} />
        <Typography
          variant="subtitle2"
          sx={{ fontWeight: 700, fontSize: '0.8125rem', color: 'text.primary' }}
        >
          Fleet Statistics
        </Typography>
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          gap: 1,
        }}
      >
        {items.map((item) => (
          <Paper
            key={item.label}
            sx={{
              p: 1.5,
              borderRadius: 2,
              textAlign: 'center',
              bgcolor: 'background.paper',
            }}
          >
            <Typography
              sx={{
                fontWeight: 700,
                fontSize: '1.125rem',
                lineHeight: 1.25,
                color: 'text.primary',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {item.value}
            </Typography>
            <Box
              sx={{
                mt: 0.5,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 0.4,
                color: 'text.secondary',
              }}
            >
              {item.icon}
              <Typography
                sx={{
                  fontSize: '0.6875rem',
                  letterSpacing: '0.02em',
                }}
              >
                {item.label}
              </Typography>
            </Box>
          </Paper>
        ))}
      </Box>

      <RelativeTimeLabel lastSyncAtMs={lastSyncAtMs} />
    </Box>
  );
}

function RelativeTimeLabel({ lastSyncAtMs }: { lastSyncAtMs: number | null }) {
  const relativeText = useRelativeTime(lastSyncAtMs);

  return (
    <Box
      sx={{
        mt: 1.5,
        py: 1,
        borderRadius: 1,
        bgcolor: 'surface.subtle',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 0.5,
        color: 'text.secondary',
      }}
    >
      <AccessTimeRoundedIcon sx={{ fontSize: 12 }} />
      <Typography sx={{ fontSize: '0.6875rem' }}>
        {relativeText} • Next update in ~3 minutes
      </Typography>
    </Box>
  );
}
