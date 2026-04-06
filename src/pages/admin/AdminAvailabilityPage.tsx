import { useMemo, useState } from 'react';
import { deleteDoc, doc, setDoc } from 'firebase/firestore';
import { useAuthRole } from '@/hooks/useAuthRole';
import { useMenuCatalog } from '@/hooks/useMenuItems';
import { useStoreItemAvailabilityMap } from '@/hooks/useStoreItemAvailability';
import { useStores } from '@/hooks/useStores';
import { storeAvailabilityDocId } from '@/lib/availability';
import { getDb, isFirebaseConfigured } from '@/lib/firebase';
import { toast } from 'sonner';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';

export function AdminAvailabilityPage() {
  const { isSuperAdmin, managedStoreIds } = useAuthRole();
  const stores = useStores();
  const items = useMenuCatalog();
  const allowedStoreIds = useMemo(() => {
    if (isSuperAdmin) return stores.map((s) => s.id);
    return managedStoreIds.filter((id) => stores.some((s) => s.id === id));
  }, [isSuperAdmin, managedStoreIds, stores]);

  const [pickedStoreId, setPickedStoreId] = useState<string | null>(null);
  const storeId = useMemo(() => {
    if (pickedStoreId && allowedStoreIds.includes(pickedStoreId)) {
      return pickedStoreId;
    }
    return allowedStoreIds[0] ?? '';
  }, [pickedStoreId, allowedStoreIds]);

  const remoteMap = useStoreItemAvailabilityMap(storeId || undefined);

  const selectedStore = stores.find((s) => s.id === storeId);

  const setAvailable = async (menuItemId: string, available: boolean) => {
    if (!storeId || !isFirebaseConfigured()) {
      toast.error('Pick a store and ensure Firebase is configured');
      return;
    }
    const composite = storeAvailabilityDocId(storeId, menuItemId);
    const ref = doc(getDb(), 'storeItemAvailability', composite);
    try {
      if (available) {
        await deleteDoc(ref);
      } else {
        await setDoc(ref, {
          storeId,
          menuItemId,
          available: false,
        });
      }
      toast.success(available ? 'Item available again' : 'Marked unavailable');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not update');
    }
  };

  const isRowAvailable = (menuItemId: string, globalAvailable: boolean) => {
    if (!globalAvailable) return false;
    if (remoteMap[menuItemId] === false) return false;
    return true;
  };

  if (allowedStoreIds.length === 0) {
    return (
      <div>
        <h1 className="font-headline text-3xl font-extrabold">Availability</h1>
        <p className="mt-4 text-muted-foreground">
          No stores assigned. Ask a super admin to assign your account to a branch, or seed the{' '}
          <code className="text-xs">stores</code> collection.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Availability"
        description="Toggle items that are out of stock at a branch. Customers see merged availability for the store they pick."
      />

      <div>
        <label className="text-xs font-bold uppercase text-muted-foreground">Store</label>
        <select
          value={storeId}
          onChange={(e) => setPickedStoreId(e.target.value)}
          className="mt-1 w-full max-w-md rounded-xl border border-outline-variant/30 bg-surface px-3 py-2 dark:border-zinc-700"
        >
          {allowedStoreIds.map((id) => {
            const s = stores.find((x) => x.id === id);
            return (
              <option key={id} value={id}>
                {s?.name ?? id}
              </option>
            );
          })}
        </select>
        {selectedStore && (
          <p className="mt-2 text-sm text-muted-foreground">{selectedStore.address}</p>
        )}
      </div>

      <div className="mt-8 overflow-x-auto rounded-2xl border border-outline-variant/20 dark:border-zinc-800">
        <table className="w-full min-w-[480px] text-left text-sm">
          <thead className="bg-surface-container-low dark:bg-zinc-900">
            <tr>
              <th className="p-3 font-bold">Item</th>
              <th className="p-3 font-bold">Category</th>
              <th className="p-3 font-bold">In stock at store</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => {
              const on = isRowAvailable(item.id, item.available);
              return (
                <tr key={item.id} className="border-t border-outline-variant/15 dark:border-zinc-800">
                  <td className="p-3 font-medium">{item.name}</td>
                  <td className="p-3 capitalize text-muted-foreground">{item.category}</td>
                  <td className="p-3">
                    <label className="inline-flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={on}
                        disabled={!item.available}
                        onChange={(e) => setAvailable(item.id, e.target.checked)}
                      />
                      <span className="text-xs text-muted-foreground">
                        {!item.available ? 'Globally off in catalog' : on ? 'Available' : 'Out of stock'}
                      </span>
                    </label>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
