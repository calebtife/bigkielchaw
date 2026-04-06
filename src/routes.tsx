import { createBrowserRouter } from 'react-router';
import { CheckoutGate, DashboardGate, SettingsGate } from './components/RouteGuards';
import { Root } from './Root';
import { Home } from './pages/Home';
import { Menu } from './pages/Menu';
import { ProductDetail } from './pages/ProductDetail';
import { Cart } from './pages/Cart';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { Location } from './pages/Location';
import { OrderTracking } from './pages/OrderTracking';
import { NotFound } from './pages/NotFound';
import { AdminEntry } from './pages/admin/AdminEntry';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage';
import { AdminAvailabilityPage } from './pages/admin/AdminAvailabilityPage';
import { AdminMenuPage } from './pages/admin/AdminMenuPage';
import { AdminStoresPage } from './pages/admin/AdminStoresPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Root,
    children: [
      { index: true, Component: Home },
      { path: 'menu', Component: Menu },
      { path: 'product/:id', Component: ProductDetail },
      { path: 'cart', Component: Cart },
      { path: 'checkout', Component: CheckoutGate },
      { path: 'login', Component: Login },
      { path: 'signup', Component: Signup },
      { path: 'location', Component: Location },
      { path: 'dashboard', Component: DashboardGate },
      { path: 'settings', Component: SettingsGate },
      {
        path: 'admin',
        Component: AdminEntry,
        children: [
          { index: true, Component: AdminDashboard },
          { path: 'orders', Component: AdminOrdersPage },
          { path: 'availability', Component: AdminAvailabilityPage },
          { path: 'menu', Component: AdminMenuPage },
          { path: 'stores', Component: AdminStoresPage },
          { path: 'users', Component: AdminUsersPage },
        ],
      },
      { path: 'order/:orderId', Component: OrderTracking },
      { path: '*', Component: NotFound },
    ],
  },
]);
