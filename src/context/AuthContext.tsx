import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  deleteUser,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
  type User as FirebaseUser,
  type UserCredential,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { getDb, getFirebaseAuth, isFirebaseConfigured } from '@/lib/firebase';
import { getUserFacingError } from '@/lib/firebaseAuthErrors';
import type { User, UserRole } from '@/types';

interface AuthContextValue {
  firebaseUser: FirebaseUser | null;
  user: User | null;
  loading: boolean;
  /** Set when Firebase Auth fails to initialize (bad config, wrong keys, etc.) */
  authInitError: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, name: string, phone: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function parseUserDoc(
  fu: FirebaseUser,
  d: Record<string, unknown>
): Omit<User, 'id'> {
  const role = (d.role as UserRole | undefined) ?? 'customer';
  const managedStoreIds = Array.isArray(d.managedStoreIds)
    ? (d.managedStoreIds as string[])
    : [];
  return {
    name: (d.name as string) ?? fu.displayName ?? 'Chaw Fan',
    email: (d.email as string) ?? fu.email ?? '',
    phone: (d.phone as string) ?? fu.phoneNumber ?? undefined,
    savedAddresses: Array.isArray(d.savedAddresses)
      ? (d.savedAddresses as string[])
      : [],
    rewardPoints: typeof d.rewardPoints === 'number' ? d.rewardPoints : undefined,
    role,
    managedStoreIds,
  };
}

async function loadOrCreateProfile(fu: FirebaseUser): Promise<User> {
  const db = getDb();
  const ref = doc(db, 'users', fu.uid);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    const raw = snap.data() as Record<string, unknown>;
    if (raw.role === undefined) {
      await updateDoc(ref, {
        role: 'customer',
        managedStoreIds: [],
      });
    }
    const parsed = parseUserDoc(fu, { ...raw, role: raw.role ?? 'customer', managedStoreIds: raw.managedStoreIds ?? [] });
    return { id: fu.uid, ...parsed };
  }
  const name = fu.displayName ?? fu.email?.split('@')[0] ?? 'Chaw Fan';
  await setDoc(ref, {
    name,
    email: fu.email,
    savedAddresses: [],
    rewardPoints: 0,
    role: 'customer',
    managedStoreIds: [],
    createdAt: serverTimestamp(),
  });
  return {
    id: fu.uid,
    name,
    email: fu.email ?? '',
    phone: fu.phoneNumber ?? undefined,
    savedAddresses: [],
    role: 'customer',
    managedStoreIds: [],
  };
}

function notConfiguredValue(): AuthContextValue {
  const err = () =>
    Promise.reject(
      new Error(
        'Firebase is not configured. Add VITE_FIREBASE_* keys to your .env file and restart the dev server.'
      )
    );
  return {
    firebaseUser: null,
    user: null,
    loading: false,
    authInitError: 'Firebase is not configured. Add VITE_FIREBASE_* to .env and restart the dev server.',
    signIn: err,
    signUp: err,
    signInWithGoogle: err,
    signOut: async () => {},
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(isFirebaseConfigured());
  const [authInitError, setAuthInitError] = useState<string | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured()) {
      setLoading(false);
      return;
    }
    let unsub: (() => void) | undefined;
    try {
      const auth = getFirebaseAuth();
      unsub = onAuthStateChanged(auth, async (fu) => {
        setFirebaseUser(fu);
        if (!fu) {
          setUser(null);
          setLoading(false);
          return;
        }
        try {
          const u = await loadOrCreateProfile(fu);
          setUser(u);
        } catch {
          setUser({
            id: fu.uid,
            name: fu.displayName ?? fu.email?.split('@')[0] ?? 'User',
            email: fu.email ?? '',
            savedAddresses: [],
            role: 'customer',
            managedStoreIds: [],
          });
        } finally {
          setLoading(false);
        }
      });
    } catch (e) {
      const msg =
        e instanceof Error ? e.message : 'Firebase Auth could not start. Check your .env configuration.';
      setAuthInitError(msg);
      setLoading(false);
    }
    return () => {
      unsub?.();
    };
  }, []);

  const value = useMemo((): AuthContextValue => {
    if (!isFirebaseConfigured()) {
      return notConfiguredValue();
    }
    return {
      firebaseUser,
      user,
      loading,
      authInitError,
      signIn: async (email: string, password: string) => {
        try {
          await signInWithEmailAndPassword(getFirebaseAuth(), email, password);
        } catch (e) {
          throw new Error(getUserFacingError(e));
        }
      },
      signUp: async (email: string, password: string, name: string, phone: string) => {
        let cred: UserCredential | null = null;
        try {
          cred = await createUserWithEmailAndPassword(getFirebaseAuth(), email, password);
          await updateProfile(cred.user, { displayName: name });
          const db = getDb();
          await setDoc(doc(db, 'users', cred.user.uid), {
            name,
            email,
            phone,
            savedAddresses: [],
            rewardPoints: 0,
            role: 'customer',
            managedStoreIds: [],
            createdAt: serverTimestamp(),
          });
        } catch (e) {
          if (cred?.user) {
            try {
              await deleteUser(cred.user);
            } catch {
              /* allow retry if cleanup fails */
            }
          }
          throw new Error(getUserFacingError(e));
        }
      },
      signInWithGoogle: async () => {
        try {
          const provider = new GoogleAuthProvider();
          await signInWithPopup(getFirebaseAuth(), provider);
        } catch (e) {
          throw new Error(getUserFacingError(e));
        }
      },
      signOut: () => firebaseSignOut(getFirebaseAuth()),
    };
  }, [firebaseUser, user, loading, authInitError]);

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
