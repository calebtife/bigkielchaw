import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { useAuth } from '@/context/AuthContext';
import { isFirebaseConfigured } from '@/lib/firebase';

export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading, authInitError } = useAuth();
  const location = useLocation();

  if (authInitError && isFirebaseConfigured()) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="max-w-lg text-muted-foreground">{authInitError}</p>
        <p className="text-sm text-muted-foreground">
          Confirm <code className="text-xs">VITE_FIREBASE_*</code> values and restart the dev server.
        </p>
      </div>
    );
  }

  if (!isFirebaseConfigured()) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center px-6 text-center">
        <p className="text-muted-foreground max-w-md">
          Firebase is not configured. Add your <code className="text-xs">.env</code>{' '}
          keys to enable sign-in and orders.
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="h-10 w-10 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />
    );
  }

  return <>{children}</>;
}
