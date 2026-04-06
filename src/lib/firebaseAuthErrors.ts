import type { AuthError } from 'firebase/auth';

function authCode(err: unknown): string {
  if (typeof err === 'object' && err !== null && 'code' in err) {
    return String((err as AuthError).code);
  }
  return '';
}

/** Firebase Authentication → short, user-friendly copy (no raw API messages). */
export function mapFirebaseAuthError(err: unknown): string {
  const code = authCode(err);

  switch (code) {
    case 'auth/configuration-not-found':
      return 'Sign-in isn’t set up for this app yet. Ask the team to enable Email/Password in Firebase Authentication, or try again later.';
    case 'auth/invalid-api-key':
      return 'App configuration error. Please contact support.';
    case 'auth/email-already-in-use':
      return 'That email is already registered. Try signing in instead.';
    case 'auth/weak-password':
      return 'Password is too weak. Use at least 6 characters.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Incorrect email or password.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Try again in a few minutes.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Sign-in was cancelled.';
    case 'auth/network-request-failed':
      return 'Network issue. Check your connection and try again.';
    case 'auth/operation-not-allowed':
      return 'This sign-in method isn’t enabled. Try email or contact support.';
    case 'auth/account-exists-with-different-credential':
      return 'An account already exists with this email. Sign in with your original method.';
    case 'auth/requires-recent-login':
      return 'For security, sign out and sign in again before doing that.';
    default:
      if (import.meta.env.DEV) {
        console.warn('[Auth]', code || err);
      }
      return 'Something went wrong. Please try again.';
  }
}

/**
 * Maps Firebase Auth, Firestore client errors, or thrown Error messages to UI-safe copy.
 * Use in catch blocks for toasts and alerts.
 */
export function getUserFacingError(err: unknown): string {
  if (err instanceof Error && err.message) {
    const m = err.message;
    const looksTechnical =
      /Firebase|Firestore|Google|API key|INTERNAL|network error/i.test(m) ||
      /^auth\//.test(m) ||
      m.length > 220;
    if (!looksTechnical) {
      return m;
    }
  }

  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code: string }).code)
      : '';

  if (code === 'permission-denied') {
    return 'We couldn’t save your information. Check your connection or try signing in.';
  }
  if (code === 'unavailable' || code === 'deadline-exceeded') {
    return 'Service is busy. Check your connection and try again.';
  }
  if (code === 'failed-precondition') {
    return 'This action isn’t available right now. Please try again.';
  }

  if (code.startsWith('auth/') || code === '') {
    return mapFirebaseAuthError(err);
  }

  return 'Something went wrong. Please try again.';
}
