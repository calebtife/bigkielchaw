import { useEffect, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { stores as mockStores } from '@/data/mockData';
import { getDb, isFirebaseConfigured } from '@/lib/firebase';
import type { Store } from '@/types';

function docToStore(id: string, data: Record<string, unknown>): Store {
  return {
    id,
    name: String(data.name ?? ''),
    address: String(data.address ?? ''),
    distance: typeof data.distance === 'number' ? data.distance : undefined,
    isOpen: data.isOpen !== false,
    hours: String(data.hours ?? ''),
    lat: Number(data.lat ?? 0),
    lng: Number(data.lng ?? 0),
  };
}

export function useStores(): Store[] {
  const [list, setList] = useState<Store[]>(mockStores);

  useEffect(() => {
    if (!isFirebaseConfigured()) {
      return;
    }
    const db = getDb();
    const unsub = onSnapshot(
      collection(db, 'stores'),
      (snap) => {
        if (snap.empty) {
          setList(mockStores);
          return;
        }
        setList(snap.docs.map((d) => docToStore(d.id, d.data() as Record<string, unknown>)));
      },
      () => setList(mockStores)
    );
    return () => unsub();
  }, []);

  return list;
}
