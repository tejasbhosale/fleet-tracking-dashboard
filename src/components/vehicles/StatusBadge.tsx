import { Box } from '@mui/material';
import type { VehicleStatus } from '../../types/fleet';
import { getStatusMeta } from '../../utils/formatters';

interface StatusBadgeProps {
  status: VehicleStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const meta = getStatusMeta(status);

  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        px: 1,
        py: 0.3,
        borderRadius: 1,
        fontSize: '0.6875rem',
        fontWeight: 700,
        letterSpacing: '0.03em',
        lineHeight: 1.4,
        bgcolor: meta.bgColor,
        color: meta.textColor,
        border: `1px solid ${meta.borderColor}`,
        whiteSpace: 'nowrap',
      }}
    >
      {meta.badgeText}
    </Box>
  );
}
