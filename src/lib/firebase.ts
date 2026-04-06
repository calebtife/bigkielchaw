import { getApp, getApps, initializeApp, type FirebaseApp, type FirebaseOptions } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

function trimEnv(value: unknown): string {
  if (value === undefined || value === null) return '';
  return String(value).trim();
}

const firebaseConfig: FirebaseOptions = {
  apiKey: trimEnv(import.meta.env.VITE_FIREBASE_API_KEY),
  authDomain: trimEnv(import.meta.env.VITE_FIREBASE_AUTH_DOMAIN),
  projectId: trimEnv(import.meta.env.VITE_FIREBASE_PROJECT_ID),
  storageBucket: trimEnv(import.meta.env.VITE_FIREBASE_STORAGE_BUCKET),
  messagingSenderId: trimEnv(import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID),
  appId: trimEnv(import.meta.env.VITE_FIREBASE_APP_ID),
};

let initError: string | null = null;

/**
 * Minimum fields required for Firebase Auth + Firestore web SDK.
 * Missing authDomain often yields auth/configuration-not-found at runtime.
 */
export function hasConfig(): boolean {
  return Boolean(
    firebaseConfig.apiKey &&
      firebaseConfig.authDomain &&
      firebaseConfig.projectId &&
      firebaseConfig.appId &&
      firebaseConfig.messagingSenderId
  );
}

export function getFirebaseInitError(): string | null {
  return initError;
}

function createApp(): FirebaseApp {
  if (initError) {
    throw new Error(initError);
  }
  if (!hasConfig()) {
    const missing = [
      !firebaseConfig.apiKey && 'VITE_FIREBASE_API_KEY',
      !firebaseConfig.authDomain && 'VITE_FIREBASE_AUTH_DOMAIN',
      !firebaseConfig.projectId && 'VITE_FIREBASE_PROJECT_ID',
      !firebaseConfig.appId && 'VITE_FIREBASE_APP_ID',
      !firebaseConfig.messagingSenderId && 'VITE_FIREBASE_MESSAGING_SENDER_ID',
    ].filter(Boolean);
    throw new Error(
      `Firebase is not configured. Set in .env: ${missing.join(', ')}. Copy .env.example and restart the dev server.`
    );
  }
  try {
    if (getApps().length > 0) {
      return getApp();
    }
    return initializeApp(firebaseConfig);
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Firebase initializeApp failed';
    initError = msg;
    throw new Error(
      `${msg} — Check that VITE_* values match your Firebase project (Project settings → Your apps → Web app config).`
    );
  }
}

export function getFirebaseApp(): FirebaseApp {
  return createApp();
}

export function getOptionalFirebaseApp(): FirebaseApp | null {
  if (!hasConfig()) return null;
  try {
    return getFirebaseApp();
  } catch {
    return null;
  }
}

export function getDb() {
  return getFirestore(getFirebaseApp());
}

export function getFirebaseAuth() {
  return getAuth(getFirebaseApp());
}

export { hasConfig as isFirebaseConfigured };
