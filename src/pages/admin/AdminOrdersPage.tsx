import { useEffect, useState } from 'react';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';
import type { Timestamp } from 'firebase/firestore';
import { useAuthRole } from '@/hooks/useAuthRole';
import { getDb, isFirebaseConfigured } from '@/lib/firebase';
import { statusToProgress } from '@/lib/orders';
import type { FirestoreOrder, OrderStatus } from '@/types/order';
import { toast } from 'sonner';
import { getUserFacingError } from '@/lib/firebaseAuthErrors';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';

type OrderRow = { id: string; data: FirestoreOrder };

const STATUS_OPTIONS: OrderStatus[] = [
  'awaiting_payment',
  'preparing',
  'out_for_delivery',
  'delivered',
  'cancelled',
];

function formatTime(ts: Timestamp | undefined): string {
  if (!ts?.toDate) return '—';
  try {
    return ts.toDate().toLocaleString();
  } catch {
    return '—';
  }
}

export function AdminOrdersPage() {
  const { isSuperAdmin, managedStoreIds } = useAuthRole();
  const firebaseOk = isFirebaseConfigured();
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(() => firebaseOk);

  useEffect(() => {
    if (!firebaseOk) {
      return;
    }
    const db = getDb();

    if (isSuperAdmin) {
      const q = query(
        collection(db, 'orders'),
        orderBy('createdAt', 'desc'),
        limit(100)
      );
      const unsub = onSnapshot(
        q,
        (snap) => {
          setOrders(
            snap.docs.map((d) => ({
              id: d.id,
              data: d.data() as FirestoreOrder,
            }))
          );
          setLoading(false);
        },
        () => {
          setOrders([]);
          setLoading(false);
        }
      );
      return () => unsub();
    }

    const ids = managedStoreIds.filter(Boolean).slice(0, 10);
    if (ids.length === 0) {
      queueMicrotask(() => {
        setOrders([]);
        setLoading(false);
      });
      return;
    }

    const q = query(
      collection(db, 'orders'),
      where('branchId', 'in', ids),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        setOrders(
          snap.docs.map((d) => ({
            id: d.id,
            data: d.data() as FirestoreOrder,
          }))
        );
        setLoading(false);
      },
      () => {
        setOrders([]);
        setLoading(false);
      }
    );
    return () => unsub();
  }, [firebaseOk, isSuperAdmin, managedStoreIds]);

  const patchStatus = async (row: OrderRow, status: OrderStatus) => {
    if (!isFirebaseConfigured()) return;
    try {
      const progress = statusToProgress(status);
      const kitchenNote =
        status === 'cancelled'
          ? 'Cancelled by staff.'
          : row.data.kitchenNote;
      await updateDoc(doc(getDb(), 'orders', row.id), {
        status,
        progress,
        kitchenNote,
      });
      toast.success('Order updated');
    } catch (e) {
      toast.error(getUserFacingError(e));
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[30vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Orders"
        description={
          isSuperAdmin
            ? 'All branches. Update status for paid orders as needed.'
            : 'Orders for your assigned stores only.'
        }
      />

      <div className="space-y-4">
        {orders.length === 0 && (
          <p className="rounded-2xl border border-dashed border-outline-variant/40 p-8 text-center text-muted-foreground">
            No orders yet.
          </p>
        )}
        {orders.map((row) => (
          <article
            key={row.id}
            className="rounded-2xl border border-outline-variant/20 bg-surface-container-lowest p-4 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-headline font-bold">#{row.id.slice(0, 8)}…</p>
                <p className="text-sm text-muted-foreground">
                  {row.data.branchName} · {formatTime(row.data.createdAt)}
                </p>
                <p className="text-sm">
                  {row.data.deliveryMode === 'delivery' ? 'Delivery' : 'Pickup'} · ₦
                  {row.data.total.toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground">
                  Payment: {row.data.paymentStatus ?? '—'}
                </p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <label className="text-xs font-bold uppercase text-muted-foreground">
                  Status
                </label>
                <select
                  value={row.data.status}
                  onChange={(e) =>
                    patchStatus(row, e.target.value as OrderStatus)
                  }
                  className="rounded-lg border border-outline-variant/30 bg-surface px-2 py-1.5 text-sm font-semibold dark:border-zinc-700"
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s.replace(/_/g, ' ')}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <ul className="mt-3 space-y-1 border-t border-outline-variant/15 pt-3 text-sm dark:border-zinc-800">
              {row.data.items.map((line) => (
                <li key={line.id} className="flex justify-between gap-2">
                  <span>
                    {line.name} × {line.quantity}
                  </span>
                  <span className="text-muted-foreground">
                    ₦{(line.price * line.quantity).toLocaleString()}
                  </span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}
