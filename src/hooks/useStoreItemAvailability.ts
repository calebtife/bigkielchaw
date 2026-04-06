import { useEffect, useState } from 'react';
import {
  collection,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import { getDb, isFirebaseConfigured } from '@/lib/firebase';

/** Map menuItemId -> false when explicitly unavailable at store */
export function useStoreItemAvailabilityMap(
  storeId: string | null | undefined
): Record<string, boolean> {
  const [map, setMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!storeId || !isFirebaseConfigured()) {
      return;
    }
    const db = getDb();
    const q = query(
      collection(db, 'storeItemAvailability'),
      where('storeId', '==', storeId)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const next: Record<string, boolean> = {};
        snap.docs.forEach((d) => {
          const data = d.data() as { menuItemId?: string; available?: boolean };
          if (data.menuItemId) {
            next[data.menuItemId] = data.available !== false;
          }
        });
        setMap(next);
      },
      () => setMap({})
    );
    return () => unsub();
  }, [storeId]);

  if (!storeId || !isFirebaseConfigured()) {
    return {};
  }
  return map;
}
