import { Box, CssBaseline, ThemeProvider } from '@mui/material';
import { ErrorBanner } from './components/common/ErrorBanner';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { VehicleDetailModal } from './components/vehicles/VehicleDetailModal';
import { VehicleTable } from './components/vehicles/VehicleTable';
import { FleetProvider } from './context/FleetContext';
import { useFleet } from './hooks/useFleet';
import { fleetTheme } from './theme/theme';

function DashboardContent() {
  const {
    visibleVehicles,
    isLoading,
    isFiltering,
    wsStatus,
    error,
    selectedVehicle,
    isModalOpen,
    isModalLoading,
    refreshFleet,
    openVehicleModal,
    closeVehicleModal,
    clearError,
  } = useFleet();

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        // On desktop the page fills the screen and only the table scrolls.
        height: { md: '100vh' },
        px: { xs: 1, md: 4 },
        py: { xs: 1, md: 3 },
      }}
    >
      <Header />

      {error && (
        <ErrorBanner
          message={error}
          onRetry={() => void refreshFleet()}
          onDismiss={clearError}
        />
      )}

      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          flex: 1,
          minHeight: 0,
        }}
      >
        <Sidebar />
        <VehicleTable
          vehicles={visibleVehicles}
          isLoading={isLoading}
          isFiltering={isFiltering}
          wsStatus={wsStatus}
          onSelectVehicle={openVehicleModal}
        />
      </Box>

      <VehicleDetailModal
        vehicle={selectedVehicle}
        open={isModalOpen}
        isLoading={isModalLoading}
        onClose={closeVehicleModal}
      />
    </Box>
  );
}

export default function App() {
  return (
    <ThemeProvider theme={fleetTheme} defaultMode="light" noSsr>
      <CssBaseline enableColorScheme />
      <FleetProvider>
        <DashboardContent />
      </FleetProvider>
    </ThemeProvider>
  );
}
