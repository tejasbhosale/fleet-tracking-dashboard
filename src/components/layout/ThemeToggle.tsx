import { IconButton } from '@mui/material';
import { useColorScheme } from '@mui/material/styles';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';

export function ThemeToggle() {
  // MUI saves the chosen mode in localStorage.
  const { mode, setMode } = useColorScheme();
  const nextMode = mode === 'dark' ? 'light' : 'dark';

  return (
    <IconButton
      onClick={() => setMode(nextMode)}
      size="small"
      aria-label={`Switch to ${nextMode} mode`}
      sx={{
        color: 'text.primary',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 1,
      }}
    >
      {mode === 'dark' ? (
        <LightModeOutlinedIcon fontSize="small" />
      ) : (
        <DarkModeOutlinedIcon fontSize="small" />
      )}
    </IconButton>
  );
}
