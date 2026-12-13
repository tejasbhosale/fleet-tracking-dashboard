import { Box, ButtonBase, Typography } from '@mui/material';
import TimelineRoundedIcon from '@mui/icons-material/TimelineRounded';
import type {
  FleetStatistics,
  StatusFilter,
  VehicleStatus,
} from '../../types/fleet';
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

const FILTER_STATUSES: readonly VehicleStatus[] = [
  'idle',
  'en_route',
  'delivered',
];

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
      dotColor: STATUS_META.idle.dotColor,
      count: statistics?.total ?? fallbackTotal,
    },
    ...FILTER_STATUSES.map((status) => ({
      key: status,
      label: STATUS_META[status].label,
      dotColor: STATUS_META[status].dotColor,
      count: statistics?.[status] ?? 0,
    })),
  ];

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 1.25 }}>
        <TimelineRoundedIcon sx={{ fontSize: 16, color: 'text.primary' }} />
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
                border: '1px solid',
                borderColor: isActive ? 'accent.main' : 'divider',
                bgcolor: 'background.paper',
                color: isActive ? 'accent.main' : 'text.primary',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-start',
                gap: 0.75,
                transition: 'all 150ms ease',
                '&:hover': {
                  bgcolor: 'surface.subtle',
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
                  whiteSpace: 'nowrap',
                }}
              >
                {option.label} (&nbsp;<strong>{option.count}</strong>&nbsp;)
              </Typography>
            </ButtonBase>
          );
        })}
      </Box>
    </Box>
  );
}
