import { useEffect, useState } from 'react';
import {
  collection,
  onSnapshot,
  orderBy,
  query,
  where,
  type Timestamp,
} from 'firebase/firestore';
import { getDb, isFirebaseConfigured } from '@/lib/firebase';
import type { OrderView } from '@/hooks/useOrder';
import type { FirestoreOrder, OrderStatus, PaymentStatus } from '@/types/order';

function mapDoc(id: string, data: Record<string, unknown>): OrderView {
  return {
    id,
    userId: String(data.userId ?? ''),
    branchId: String(data.branchId ?? ''),
    branchName: String(data.branchName ?? ''),
    items: (data.items as OrderView['items']) ?? [],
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
    progress: Number(data.progress ?? 0),
    courierName: data.courierName ? String(data.courierName) : undefined,
    customerEmail: data.customerEmail ? String(data.customerEmail) : undefined,
    paymentMethod: data.paymentMethod as FirestoreOrder['paymentMethod'] | undefined,
    paymentStatus: (data.paymentStatus as PaymentStatus) ?? 'not_required',
    paystackReference: data.paystackReference != null ? String(data.paystackReference) : null,
    paystackAccessCode: data.paystackAccessCode != null ? String(data.paystackAccessCode) : null,
    createdAt: (data.createdAt as Timestamp) ?? null,
  };
}

export function useUserOrders(userId: string | undefined) {
  const [orders, setOrders] = useState<OrderView[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId || !isFirebaseConfigured()) {
      queueMicrotask(() => {
        setOrders([]);
        setLoading(false);
      });
      return;
    }
    const db = getDb();
    const q = query(
      collection(db, 'orders'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        setOrders(
          snap.docs.map((d) =>
            mapDoc(d.id, d.data() as Record<string, unknown>)
          )
        );
        setLoading(false);
      },
      () => setLoading(false)
    );
    return () => unsub();
  }, [userId]);

  return { orders, loading };
}
