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
  connected: { label: 'Live Updates Active', color: 'connection.live' },
  connecting: { label: 'Connecting Live Feed...', color: 'connection.pending' },
  reconnecting: { label: 'Reconnecting Live Feed...', color: 'connection.pending' },
  disconnected: { label: 'Live Updates Paused', color: 'connection.offline' },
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
        sx={{ fontSize: '0.875rem', color }}
      >
        {label}
      </Typography>
    </Paper>
  );
}
