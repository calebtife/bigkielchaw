import {
  createElement,
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { useAuth } from '@/context/AuthContext';
import { getDb, isFirebaseConfigured } from '@/lib/firebase';
import type { UserRole } from '@/types';

export interface AuthRoleState {
  /** True if doc exists at superAdminAllowlist/{uid} */
  isSuperAdmin: boolean;
  isStoreAdmin: boolean;
  managedStoreIds: string[];
  /** customer | store_admin | super_admin (doc field; allowlist overrides admin access) */
  role: UserRole;
  /** Super admin (allowlist) or store admin */
  isStaff: boolean;
  /** Either admin type — for shared /admin routes */
  canAccessAdmin: boolean;
  allowlistLoading: boolean;
}

const AuthRoleContext = createContext<AuthRoleState | undefined>(undefined);

/** Single Firestore subscription for superAdminAllowlist — must wrap the app (inside AuthProvider). */
export function AuthRoleProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const uid = user?.id;
  /** null = snapshot not received yet for current uid */
  const [allowlistExists, setAllowlistExists] = useState<boolean | null>(null);

  useEffect(() => {
    if (!uid || !isFirebaseConfigured()) {
      setAllowlistExists(null);
      return;
    }
    const db = getDb();
    const ref = doc(db, 'superAdminAllowlist', uid);
    const unsub = onSnapshot(
      ref,
      (snap) => {
        setAllowlistExists(snap.exists());
      },
      () => {
        setAllowlistExists(false);
      }
    );
    return () => {
      unsub();
      setAllowlistExists(null);
    };
  }, [uid]);

  const value = useMemo((): AuthRoleState => {
    const isSuperAdmin = Boolean(uid && allowlistExists === true);
    const allowlistLoading = Boolean(
      uid && isFirebaseConfigured() && allowlistExists === null
    );

    const role = user?.role ?? 'customer';
    const managedStoreIds = user?.managedStoreIds ?? [];
    const isStoreAdmin = role === 'store_admin';
    const isStaff = isSuperAdmin || isStoreAdmin;
    const canAccessAdmin = isStaff;

    return {
      isSuperAdmin,
      isStoreAdmin,
      managedStoreIds,
      role,
      isStaff,
      canAccessAdmin,
      allowlistLoading,
    };
  }, [uid, allowlistExists, user]);

  return createElement(AuthRoleContext.Provider, { value }, children);
}

export function useAuthRole(): AuthRoleState {
  const ctx = useContext(AuthRoleContext);
  if (!ctx) {
    throw new Error('useAuthRole must be used within AuthRoleProvider');
  }
  return ctx;
}
