import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { useAuth } from '@/context/AuthContext';
import { useAuthRole } from '@/hooks/useAuthRole';
import { isFirebaseConfigured } from '@/lib/firebase';

/** Allows super admin (allowlist) or store admin */
export function RequireStaff({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const { user, loading } = useAuth();
  const { canAccessAdmin, allowlistLoading } = useAuthRole();

  if (!isFirebaseConfigured()) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center px-6 text-center text-muted-foreground">
        Firebase is not configured.
      </div>
    );
  }

  if (loading || allowlistLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!user) {
    return (
      <Navigate to={`/login?redirect=${encodeURIComponent(pathname)}`} replace />
    );
  }

  if (!canAccessAdmin) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-2 px-6 text-center">
        <p className="font-headline text-lg text-foreground">Staff only</p>
        <p className="text-sm text-muted-foreground">
          Sign in with a store admin or super admin account.
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
