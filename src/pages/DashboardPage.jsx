// ============================================================
// DashboardPage — Page wrapper for the dashboard view
// ============================================================

import AppLayout from '../components/Layout/AppLayout';
import Dashboard from '../components/Dashboard/Dashboard';

export default function DashboardPage() {
  return (
    <AppLayout>
      <Dashboard />
    </AppLayout>
  );
}
