import {
  addDoc,
  collection,
  serverTimestamp,
  type DocumentData,
} from 'firebase/firestore';
import { getDb, isFirebaseConfigured } from '@/lib/firebase';
import type { CartItem } from '@/types';
import type { FirestoreOrder, OrderLineItem, OrderStatus, PaymentStatus } from '@/types/order';

export function statusToProgress(status: OrderStatus): number {
  switch (status) {
    case 'awaiting_payment':
      return 0.05;
    case 'preparing':
      return 0.25;
    case 'out_for_delivery':
      return 0.65;
    case 'delivered':
      return 1;
    case 'cancelled':
      return 0;
    default:
      return 0.2;
  }
}

function cartToLines(cart: CartItem[]): OrderLineItem[] {
  return cart.map((c) => {
    const line: OrderLineItem = {
      id: c.id,
      name: c.name,
      price: c.price,
      quantity: c.quantity,
    };
    if (c.image) line.image = c.image;
    if (c.addons?.length) line.addons = c.addons.filter(Boolean);
    return line;
  });
}

export interface SubmitOrderInput {
  userId: string;
  branchId: string;
  branchName: string;
  cart: CartItem[];
  subtotal: number;
  deliveryFee: number;
  serviceCharge: number;
  total: number;
  address: string;
  phone?: string;
  deliveryMode: 'delivery' | 'pickup';
  customerEmail: string;
  /** Online payment via Paystack (card or bank transfer on Paystack checkout). */
  paymentMethod: 'card' | 'transfer';
}

function resolvePaymentFields(): { status: OrderStatus; paymentStatus: PaymentStatus } {
  return { status: 'awaiting_payment', paymentStatus: 'pending' };
}

export async function submitOrder(input: SubmitOrderInput): Promise<string> {
  const lines = cartToLines(input.cart);
  const { status: orderStatus, paymentStatus } = resolvePaymentFields();

  const payload: DocumentData = {
    userId: input.userId,
    branchId: input.branchId,
    branchName: input.branchName,
    items: lines,
    subtotal: input.subtotal,
    deliveryFee: input.deliveryFee,
    serviceCharge: input.serviceCharge,
    total: input.total,
    status: orderStatus,
    etaMinutesMin: orderStatus === 'awaiting_payment' ? 0 : 25,
    etaMinutesMax: orderStatus === 'awaiting_payment' ? 0 : 35,
    address: input.address,
    ...(input.phone ? { phone: input.phone } : {}),
    deliveryMode: input.deliveryMode,
    kitchenNote:
      orderStatus === 'awaiting_payment'
        ? 'Waiting for payment confirmation.'
        : 'The chef is putting the finishing touches on your order. Quality takes time!',
    progress: statusToProgress(orderStatus),
    ...(orderStatus !== 'awaiting_payment' ? { courierName: 'Tunde Afolabi' } : {}),
    customerEmail: input.customerEmail,
    paymentMethod: input.paymentMethod,
    paymentStatus,
    paystackReference: null,
    paystackAccessCode: null,
    createdAt: serverTimestamp(),
  };

  if (isFirebaseConfigured()) {
    const ref = await addDoc(collection(getDb(), 'orders'), payload);
    return ref.id;
  }

  const id = `local-${crypto.randomUUID()}`;
  const { createdAt: _ts, ...rest } = payload;
  void _ts;
  const local = {
    ...rest,
    createdAt: new Date().toISOString(),
  };
  sessionStorage.setItem(`bkc_order_${id}`, JSON.stringify(local));
  return id;
}

export function parseLocalOrder(id: string): Partial<FirestoreOrder> | null {
  if (!id.startsWith('local-')) return null;
  const raw = sessionStorage.getItem(`bkc_order_${id}`);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Partial<FirestoreOrder>;
  } catch {
    return null;
  }
}
