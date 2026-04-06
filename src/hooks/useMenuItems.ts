import { useEffect, useMemo, useState } from 'react';
import { collection, onSnapshot, query } from 'firebase/firestore';
import { useApp } from '@/context/AppContext';
import { getDb, isFirebaseConfigured } from '@/lib/firebase';
import { useStoreItemAvailabilityMap } from '@/hooks/useStoreItemAvailability';
import type { MenuItem, MenuItemAddon } from '@/types';

function parseAddonOptions(raw: unknown): MenuItemAddon[] {
  if (!Array.isArray(raw)) return [];
  const out: MenuItemAddon[] = [];
  raw.forEach((x, i) => {
    if (!x || typeof x !== 'object') return;
    const o = x as Record<string, unknown>;
    const name = String(o.name ?? '').trim();
    if (!name) return;
    const price = Number(o.price);
    const id =
      String(o.id ?? '').trim() ||
      `addon_${i}_${name.replace(/\s+/g, '_').slice(0, 40)}`;
    out.push({
      id,
      name,
      price: Number.isFinite(price) && price >= 0 ? price : 0,
    });
  });
  return out;
}

const CATS: MenuItem['category'][] = [
  'breakfast',
  'shawarma',
  'fries',
  'ice-cream',
  'drinks',
  'burgers',
  'toasts',
];

function docToMenuItem(id: string, data: Record<string, unknown>): MenuItem {
  const raw = String(data.category ?? 'shawarma');
  const category = CATS.includes(raw as MenuItem['category'])
    ? (raw as MenuItem['category'])
    : 'shawarma';
  return {
    id,
    name: String(data.name ?? ''),
    description: String(data.description ?? ''),
    price: Number(data.price ?? 0),
    category,
    image: String(data.image ?? data.imageUrl ?? ''),
    popular: Boolean(data.popular),
    available: data.available !== false,
    addonOptions: parseAddonOptions(data.addonOptions),
  };
}

/** Global menu only (no per-store availability). Use in admin menu editor. */
export function useMenuCatalog(): MenuItem[] {
  const [items, setItems] = useState<MenuItem[]>([]);

  useEffect(() => {
    if (!isFirebaseConfigured()) {
      return;
    }
    const db = getDb();
    const q = query(collection(db, 'menuItems'));
    const unsub = onSnapshot(
      q,
      (snap) => {
        if (snap.empty) {
          setItems([]);
          return;
        }
        setItems(
          snap.docs.map((d) => docToMenuItem(d.id, d.data() as Record<string, unknown>))
        );
      },
      () => setItems([])
    );
    return () => unsub();
  }, []);

  return items;
}

/** Customer-facing menu merged with selected store availability. */
export function useMenuItems(): MenuItem[] {
  const items = useMenuCatalog();
  const { selectedStore } = useApp();
  const availability = useStoreItemAvailabilityMap(selectedStore?.id);

  return useMemo(
    () =>
      items.map((item) => ({
        ...item,
        available: item.available && availability[item.id] !== false,
      })),
    [items, availability]
  );
}
