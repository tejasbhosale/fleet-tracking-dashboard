import { Box, Container, CssBaseline, ThemeProvider } from '@mui/material';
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
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', py: 3 }}>
      <Container maxWidth="xl">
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
            alignItems: { xs: 'stretch', md: 'flex-start' },
            gap: 2.5,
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
      </Container>
    </Box>
  );
}

export default function App() {
  return (
    <ThemeProvider theme={fleetTheme}>
      <CssBaseline />
      <FleetProvider>
        <DashboardContent />
      </FleetProvider>
    </ThemeProvider>
  );
}
