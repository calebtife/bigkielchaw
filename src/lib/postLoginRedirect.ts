import { doc, getDoc } from 'firebase/firestore';
import { getDb, isFirebaseConfigured } from '@/lib/firebase';

/** Default landing path after sign-in when no `redirect` query is present. */
export async function getDefaultPostLoginPath(uid: string): Promise<string> {
  if (!isFirebaseConfigured()) return '/menu';
  const db = getDb();
  const [allow, udoc] = await Promise.all([
    getDoc(doc(db, 'superAdminAllowlist', uid)),
    getDoc(doc(db, 'users', uid)),
  ]);
  if (allow.exists()) return '/admin';
  const role = udoc.data()?.role as string | undefined;
  if (role === 'store_admin') return '/admin';
  return '/menu';
}
