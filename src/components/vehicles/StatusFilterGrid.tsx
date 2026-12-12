import { Box, ButtonBase, Typography } from '@mui/material';
import TimelineRoundedIcon from '@mui/icons-material/TimelineRounded';
import type { FleetStatistics, StatusFilter } from '../../types/fleet';
import { STATUS_META } from '../../utils/formatters';

interface StatusFilterGridProps {
  activeFilter: StatusFilter;
  statistics: FleetStatistics | null;
  fallbackTotal: number;
  onSelectFilter: (filter: StatusFilter) => void;
}

interface FilterOption {
  key: StatusFilter;
  label: string;
  dotColor: string;
  count: number;
}

export function StatusFilterGrid({
  activeFilter,
  statistics,
  fallbackTotal,
  onSelectFilter,
}: StatusFilterGridProps) {
  const options: FilterOption[] = [
    {
      key: 'all',
      label: 'All',
      dotColor: '#2563eb',
      count: statistics?.total ?? fallbackTotal,
    },
    {
      key: 'idle',
      label: STATUS_META.idle.label,
      dotColor: STATUS_META.idle.dotColor,
      count: statistics?.idle ?? 0,
    },
    {
      key: 'en_route',
      label: STATUS_META.en_route.label,
      dotColor: STATUS_META.en_route.dotColor,
      count: statistics?.en_route ?? 0,
    },
    {
      key: 'delivered',
      label: STATUS_META.delivered.label,
      dotColor: STATUS_META.delivered.dotColor,
      count: statistics?.delivered ?? 0,
    },
  ];

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 1.25 }}>
        <TimelineRoundedIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
        <Typography
          variant="subtitle2"
          sx={{ fontWeight: 700, fontSize: '0.8125rem', color: 'text.primary' }}
        >
          Filter by Status
        </Typography>
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          gap: 1,
        }}
      >
        {options.map((option) => {
          const isActive = activeFilter === option.key;
          return (
            <ButtonBase
              key={option.key}
              onClick={() => onSelectFilter(option.key)}
              aria-pressed={isActive}
              sx={{
                px: 1.25,
                py: 0.9,
                borderRadius: 2,
                border: isActive ? '1px solid #93c5fd' : '1px solid #e2e8f0',
                bgcolor: isActive ? '#eff6ff' : '#ffffff',
                color: isActive ? '#1d4ed8' : 'text.primary',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 0.75,
                transition: 'all 150ms ease',
                '&:hover': {
                  bgcolor: isActive ? '#dbeafe' : '#f8fafc',
                  borderColor: isActive ? '#60a5fa' : '#cbd5e1',
                },
              }}
            >
              <Box
                component="span"
                sx={{
                  width: 7,
                  height: 7,
                  borderRadius: '50%',
                  bgcolor: option.dotColor,
                  flexShrink: 0,
                }}
              />
              <Typography
                component="span"
                sx={{
                  fontSize: '0.75rem',
                  fontWeight: isActive ? 700 : 600,
                  whiteSpace: 'nowrap',
                }}
              >
                {option.label} ( {option.count} )
              </Typography>
            </ButtonBase>
          );
        })}
      </Box>
    </Box>
  );
}
