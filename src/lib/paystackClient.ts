import { getFunctions, httpsCallable } from 'firebase/functions';
import { getFirebaseApp, isFirebaseConfigured } from '@/lib/firebase';

const region = import.meta.env.VITE_FIREBASE_FUNCTIONS_REGION || 'us-central1';

/**
 * Calls Cloud Function `initPaystack` to initialize a Paystack transaction and returns the hosted payment URL.
 */
export async function startPaystackCheckout(orderId: string): Promise<string> {
  if (!isFirebaseConfigured()) {
    throw new Error('Firebase is not configured.');
  }
  const app = getFirebaseApp();
  const functions = getFunctions(app, region);
  const init = httpsCallable<{ orderId: string }, { authorizationUrl: string }>(
    functions,
    'initPaystack'
  );
  const { data } = await init({ orderId });
  if (!data?.authorizationUrl) {
    throw new Error('Paystack did not return a payment URL.');
  }
  return data.authorizationUrl;
}
