import { RequireAuth } from '@/components/RequireAuth';
import { Checkout } from '@/pages/Checkout';
import { Dashboard } from '@/pages/Dashboard';
import { Settings } from '@/pages/Settings';

export function CheckoutGate() {
  return (
    <RequireAuth>
      <Checkout />
    </RequireAuth>
  );
}

export function DashboardGate() {
  return (
    <RequireAuth>
      <Dashboard />
    </RequireAuth>
  );
}

export function SettingsGate() {
  return (
    <RequireAuth>
      <Settings />
    </RequireAuth>
  );
}
