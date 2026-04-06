import { useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import type { Timestamp } from 'firebase/firestore';
import { getDb, isFirebaseConfigured } from '@/lib/firebase';
import { parseLocalOrder } from '@/lib/orders';
import type { FirestoreOrder, OrderStatus, PaymentStatus } from '@/types/order';

export type OrderView = Omit<FirestoreOrder, 'createdAt'> & {
  id: string;
  createdAt: Timestamp | null;
};

function mapDoc(id: string, data: Record<string, unknown>): OrderView {
  return {
    id,
    userId: String(data.userId ?? ''),
    branchId: String(data.branchId ?? ''),
    branchName: String(data.branchName ?? ''),
    items: (data.items as FirestoreOrder['items']) ?? [],
    subtotal: Number(data.subtotal ?? 0),
    deliveryFee: Number(data.deliveryFee ?? 0),
    serviceCharge: Number(data.serviceCharge ?? 0),
    total: Number(data.total ?? 0),
    status: (data.status as OrderStatus) ?? 'preparing',
    etaMinutesMin: Number(data.etaMinutesMin ?? 25),
    etaMinutesMax: Number(data.etaMinutesMax ?? 35),
    address: String(data.address ?? ''),
    phone: data.phone ? String(data.phone) : undefined,
    deliveryMode: (data.deliveryMode as 'delivery' | 'pickup') ?? 'delivery',
    kitchenNote: data.kitchenNote ? String(data.kitchenNote) : undefined,
    progress: Number(data.progress ?? 0.2),
    courierName: data.courierName ? String(data.courierName) : undefined,
    customerEmail: data.customerEmail ? String(data.customerEmail) : undefined,
    paymentMethod: data.paymentMethod as FirestoreOrder['paymentMethod'] | undefined,
    paymentStatus: (data.paymentStatus as PaymentStatus) ?? 'not_required',
    paystackReference: data.paystackReference != null ? String(data.paystackReference) : null,
    paystackAccessCode: data.paystackAccessCode != null ? String(data.paystackAccessCode) : null,
    createdAt:
      data.createdAt && typeof data.createdAt !== 'string'
        ? (data.createdAt as Timestamp)
        : null,
  };
}

export function useOrder(orderId: string | undefined) {
  const [order, setOrder] = useState<OrderView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!orderId) {
      queueMicrotask(() => {
        setOrder(null);
        setLoading(false);
        setError('Missing order');
      });
      return;
    }

    if (orderId.startsWith('local-')) {
      queueMicrotask(() => {
        const raw = parseLocalOrder(orderId);
        setLoading(false);
        if (!raw) {
          setError('Order not found');
          setOrder(null);
          return;
        }
        setError(null);
        setOrder(mapDoc(orderId, raw as unknown as Record<string, unknown>));
      });
      return;
    }

    if (!isFirebaseConfigured()) {
      queueMicrotask(() => {
        setLoading(false);
        setError('Firebase not configured');
        setOrder(null);
      });
      return;
    }

    queueMicrotask(() => setLoading(true));
    const db = getDb();
    const ref = doc(db, 'orders', orderId);
    const unsub = onSnapshot(
      ref,
      (snap) => {
        setLoading(false);
        if (!snap.exists()) {
          setError('Order not found');
          setOrder(null);
          return;
        }
        setError(null);
        setOrder(mapDoc(snap.id, snap.data() as Record<string, unknown>));
      },
      (e) => {
        setLoading(false);
        setError(e.message);
        setOrder(null);
      }
    );
    return () => unsub();
  }, [orderId]);

  return { order, loading, error };
}
