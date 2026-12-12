import { Paper, Typography } from '@mui/material';
import WifiOffRoundedIcon from '@mui/icons-material/WifiOffRounded';
import WifiRoundedIcon from '@mui/icons-material/WifiRounded';
import type { WsConnectionStatus } from '../../types/fleet';

interface LiveStatusPillProps {
  status: WsConnectionStatus;
}

const WS_STATUS_DISPLAY: Record<
  WsConnectionStatus,
  { label: string; color: string }
> = {
  connected: { label: 'Live Updates Active', color: '#16a34a' },
  connecting: { label: 'Connecting Live Feed...', color: '#f59e0b' },
  reconnecting: { label: 'Reconnecting Live Feed...', color: '#f59e0b' },
  disconnected: { label: 'Live Updates Paused', color: '#dc2626' },
};

export function LiveStatusPill({ status }: LiveStatusPillProps) {
  const { label, color } = WS_STATUS_DISPLAY[status];
  const StatusIcon =
    status === 'disconnected' ? WifiOffRoundedIcon : WifiRoundedIcon;

  return (
    <Paper
      sx={{
        px: 1.75,
        py: 1,
        borderRadius: 2,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 1,
        bgcolor: 'background.paper',
      }}
    >
      <StatusIcon sx={{ fontSize: 17, color, flexShrink: 0 }} />
      <Typography
        variant="body2"
        sx={{ fontWeight: 600, fontSize: '0.8125rem', color: 'text.primary' }}
      >
        {label}
      </Typography>
    </Paper>
  );
}
