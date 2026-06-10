// ============================================================
// App — Root component for GeoGuard Monitoring System
// ============================================================

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { MonitoringProvider } from './context/MonitoringContext';
import Toast from './components/UI/Toast';
import AlertNotification from './components/Alerts/AlertNotification';
import MapPage from './pages/MapPage';
import SimulatorPage from './pages/SimulatorPage';
import LoginPage from './pages/LoginPage';
import MobileTrackerPage from './pages/MobileTrackerPage';
import ErrorBoundary from './components/ErrorBoundary';

// Private Route Wrapper
const PrivateRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <ToastProvider>
            <MonitoringProvider>
              <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/tracker" element={<MobileTrackerPage />} />
                <Route path="/" element={
                  <PrivateRoute>
                    <MapPage />
                  </PrivateRoute>
                } />
                <Route path="/simulator" element={
                  <PrivateRoute>
                    <SimulatorPage />
                  </PrivateRoute>
                } />
              </Routes>
              <AlertNotification />
              <Toast />
            </MonitoringProvider>
          </ToastProvider>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
