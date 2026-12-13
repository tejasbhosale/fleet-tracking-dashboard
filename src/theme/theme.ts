import { createTheme } from '@mui/material/styles';

/** App-specific colours. Use them in `sx` by path, e.g. `bgcolor: 'surface.subtle'`. */
interface FleetPalette {
  accent: { main: string };
  surface: { subtle: string; muted: string };
  tableHeader: { text: string };
  connection: { live: string; pending: string; offline: string };
  telemetry: { low: string; medium: string; high: string };
  mapMarker: { stroke: string };
  vehicleStatus: Record<
    'idle' | 'enRoute' | 'delivered',
    { bg: string; text: string; dot: string }
  >;
}

declare module '@mui/material/styles' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface Palette extends FleetPalette {}
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface PaletteOptions extends Partial<FleetPalette> {}
}

const lightPalette = {
  primary: { main: '#1d4ed8', light: '#eff6ff', dark: '#1e40af' },
  success: { main: '#16a34a', light: '#dcfce7' },
  background: { default: '#ffffff', paper: '#ffffff' },
  text: { primary: '#0f172a', secondary: '#64748b' },
  divider: '#e2e8f0',
  accent: { main: '#2563eb' },
  surface: { subtle: '#f8fafc', muted: '#f3f4f6' },
  tableHeader: { text: '#334155' },
  connection: { live: '#2a7a50', pending: '#b45309', offline: '#dc2626' },
  telemetry: { low: '#ec3f18', medium: '#f59e0b', high: '#16a34a' },
  // OpenStreetMap tiles are always light, so marker outlines stay dark in both modes.
  mapMarker: { stroke: '#1e293b' },
  vehicleStatus: {
    idle: { bg: '#f3f4f6', text: '#4b5563', dot: '#9ca3af' },
    enRoute: { bg: '#eff6ff', text: '#1d4ed8', dot: '#60a5fa' },
    delivered: { bg: '#f0fdf4', text: '#2a7a50', dot: '#68d391' },
  },
};

const darkPalette: typeof lightPalette = {
  primary: { main: '#60a5fa', light: '#93c5fd', dark: '#3b82f6' },
  success: { main: '#4ade80', light: '#86efac' },
  background: { default: '#0b1220', paper: '#0f172a' },
  text: { primary: '#f1f5f9', secondary: '#94a3b8' },
  divider: '#334155',
  accent: { main: '#60a5fa' },
  surface: { subtle: '#1e293b', muted: '#334155' },
  tableHeader: { text: '#cbd5e1' },
  connection: { live: '#4ade80', pending: '#fbbf24', offline: '#f87171' },
  telemetry: { low: '#f87171', medium: '#fbbf24', high: '#4ade80' },
  mapMarker: { stroke: '#1e293b' },
  vehicleStatus: {
    idle: { bg: '#334155', text: '#cbd5e1', dot: '#94a3b8' },
    enRoute: { bg: '#1e3a8a', text: '#bfdbfe', dot: '#60a5fa' },
    delivered: { bg: '#14532d', text: '#bbf7d0', dot: '#4ade80' },
  },
};

export const fleetTheme = createTheme({
  // Colours become CSS variables, so switching mode only changes an attribute.
  cssVariables: { colorSchemeSelector: 'data' },
  colorSchemes: {
    light: { palette: lightPalette },
    dark: { palette: darkPalette },
  },
  typography: {
    fontFamily:
      "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    h5: {
      fontWeight: 700,
      letterSpacing: '-0.02em',
    },
    subtitle1: {
      fontWeight: 600,
    },
  },
  shape: {
    // Base unit: `borderRadius: 2` in sx means 8px.
    borderRadius: 4,
  },
  components: {
    MuiPaper: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: ({ theme }) => ({
          border: `1px solid ${(theme.vars ?? theme).palette.divider}`,
        }),
      },
    },
    MuiButtonBase: {
      defaultProps: {
        disableRipple: false,
      },
    },
  },
});
