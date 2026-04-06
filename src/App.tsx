import { RouterProvider } from 'react-router';
import { AuthProvider } from './context/AuthContext';
import { AppProvider } from './context/AppContext';
import { AuthRoleProvider } from './hooks/useAuthRole';
import { router } from './routes';

export default function App() {
  return (
    <AuthProvider>
      <AuthRoleProvider>
        <AppProvider>
          <RouterProvider router={router} />
        </AppProvider>
      </AuthRoleProvider>
    </AuthProvider>
  );
}
