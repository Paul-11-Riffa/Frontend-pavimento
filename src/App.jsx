// ============================================================
// App — Root component with routing and providers
// ============================================================

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { ReportProvider } from './context/ReportContext';
import Toast from './components/UI/Toast';
import MapPage from './pages/MapPage';
import DashboardPage from './pages/DashboardPage';

function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <ReportProvider>
          <Routes>
            <Route path="/" element={<MapPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
          </Routes>
          <Toast />
        </ReportProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
