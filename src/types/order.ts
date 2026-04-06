import type { Timestamp } from 'firebase/firestore';

export type OrderStatus =
  | 'awaiting_payment'
  | 'preparing'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

/** Payment lifecycle for Paystack and cash */
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'not_required';

export interface OrderLineItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  addons?: string[];
  notes?: string;
}

export interface FirestoreOrder {
  userId: string;
  branchId: string;
  branchName: string;
  items: OrderLineItem[];
  subtotal: number;
  deliveryFee: number;
  serviceCharge: number;
  total: number;
  status: OrderStatus;
  etaMinutesMin: number;
  etaMinutesMax: number;
  address: string;
  phone?: string;
  deliveryMode: 'delivery' | 'pickup';
  kitchenNote?: string;
  /** 0–1 for 3D progress visualization */
  progress: number;
  courierName?: string;
  createdAt: Timestamp;
  customerEmail?: string;
  paymentMethod?: 'card' | 'cash' | 'transfer';
  paymentStatus: PaymentStatus;
  /** Same as order doc id when Paystack reference is set to order id */
  paystackReference?: string | null;
  paystackAccessCode?: string | null;
}
