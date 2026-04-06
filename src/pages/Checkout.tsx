import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { CreditCard, ArrowLeft, Store, Landmark } from 'lucide-react';
import { doc, updateDoc } from 'firebase/firestore';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { submitOrder } from '@/lib/orders';
import { startPaystackCheckout } from '@/lib/paystackClient';
import { getDb, isFirebaseConfigured } from '@/lib/firebase';
import { isValidNigerianPhoneLocal, normalizeNigerianPhone } from '@/lib/phone';
import { toast } from 'sonner';
import { ImageWithFallback } from '@/components/figma/ImageWithFallback';
import { cn } from '@/components/ui/utils';
import { Checkbox } from '@/components/ui/checkbox';

type DeliveryMethod = 'delivery' | 'pickup';
type PaymentMethod = 'card' | 'transfer';

export const Checkout = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { cart, cartTotal, selectedStore, stores, clearCart } = useApp();

  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('delivery');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [apartment, setApartment] = useState('');
  /** When empty, profile phone is used at submit time. */
  const [phoneLocal, setPhoneLocal] = useState('');
  const [pickupChoice, setPickupChoice] = useState<string | null>(null);
  const [addressInputMode, setAddressInputMode] = useState<'saved' | 'new'>('saved');
  const [selectedSavedOverride, setSelectedSavedOverride] = useState<string | null>(null);
  const [saveNewAddress, setSaveNewAddress] = useState(false);

  if (cart.length === 0) {
    navigate('/cart');
    return null;
  }

  if (!user || !selectedStore) {
    return null;
  }

  const savedList = user.savedAddresses ?? [];
  const selectedSavedAddress = selectedSavedOverride ?? savedList[0] ?? '';
  const effectiveAddressMode = savedList.length === 0 ? 'new' : addressInputMode;
  const pickupStoreId = pickupChoice ?? selectedStore.id;
  const contactPhone = phoneLocal || user.phone || '';

  const fulfillmentStore =
    deliveryMethod === 'pickup'
      ? stores.find((s) => s.id === pickupStoreId) ?? selectedStore
      : selectedStore;

  const deliveryFee = deliveryMethod === 'delivery' ? 1200 : 0;
  const serviceCharge = 500;
  const total = cartTotal + deliveryFee + serviceCharge;

  const resolveDeliveryAddressString = (): string => {
    if (effectiveAddressMode === 'saved' && selectedSavedAddress) {
      return [selectedSavedAddress, apartment].filter(Boolean).join(', ');
    }
    return [deliveryAddress, apartment].filter(Boolean).join(', ');
  };

  const handlePlaceOrder = async () => {
    if (!isValidNigerianPhoneLocal(contactPhone)) {
      toast.error('Enter a valid phone number (11 digits, e.g. 08012345678)');
      return;
    }
    if (!user.email?.trim()) {
      toast.error('Your account needs an email for payment receipts.');
      return;
    }

    if (deliveryMethod === 'delivery') {
      const addr = resolveDeliveryAddressString().trim();
      if (!addr) {
        toast.error('Choose a saved address or enter a delivery address');
        return;
      }
    }

    const branch = fulfillmentStore;
    const address =
      deliveryMethod === 'delivery' ? resolveDeliveryAddressString() : branch.address;

    const phone = normalizeNigerianPhone(contactPhone);

    try {
      const id = await submitOrder({
        userId: user.id,
        branchId: branch.id,
        branchName: branch.name,
        cart,
        subtotal: cartTotal,
        deliveryFee,
        serviceCharge,
        total,
        address,
        phone,
        deliveryMode: deliveryMethod,
        customerEmail: user.email,
        paymentMethod,
      });

      if (
        deliveryMethod === 'delivery' &&
        saveNewAddress &&
        effectiveAddressMode === 'new' &&
        deliveryAddress.trim() &&
        isFirebaseConfigured()
      ) {
        const line = [deliveryAddress.trim(), apartment.trim()].filter(Boolean).join(', ');
        const merged = [...new Set([...(user.savedAddresses ?? []), line])];
        try {
          await updateDoc(doc(getDb(), 'users', user.id), { savedAddresses: merged });
        } catch {
          /* non-fatal */
        }
      }

      if (isFirebaseConfigured()) {
        toast.success('Redirecting to Paystack…');
        const url = await startPaystackCheckout(id);
        clearCart();
        window.location.href = url;
        return;
      }

      clearCart();
      toast.success('Order placed!');
      navigate(`/order/${id}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not place order');
    }
  };

  const step = 3;

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <nav className="sticky top-0 z-50 bg-card/80 backdrop-blur-md border-b border-border/15 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link
            to="/cart"
            className="flex items-center gap-2 text-foreground hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-semibold text-sm">Back</span>
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 text-primary">
              <svg fill="currentColor" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                <path
                  clipRule="evenodd"
                  d="M24 4H42V17.3333V30.6667H24V44H6V30.6667V17.3333H24V4Z"
                  fillRule="evenodd"
                />
              </svg>
            </div>
            <h2 className="font-headline font-extrabold text-lg tracking-tight">BKC Checkout</h2>
          </div>
          <div className="w-16 hidden sm:block" />
        </div>
        <div className="max-w-6xl mx-auto px-6 hidden md:flex items-center justify-center gap-6 mt-4 pb-2">
          {[
            { n: 1, label: 'Details' },
            { n: 2, label: 'Payment' },
            { n: 3, label: 'Review' },
          ].map((s, i) => (
            <div key={s.n} className="flex items-center gap-2">
              <span
                className={cn(
                  'w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold',
                  step >= s.n ? 'bg-primary text-primary-foreground' : 'bg-muted text-secondary'
                )}
              >
                {s.n}
              </span>
              <span
                className={cn(
                  'text-sm',
                  step >= s.n ? 'font-semibold text-foreground' : 'text-muted-foreground'
                )}
              >
                {s.label}
              </span>
              {i < 2 && <div className="w-8 h-px bg-border" />}
            </div>
          ))}
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-8 space-y-12">
          <section>
            <h2 className="font-headline text-3xl font-extrabold mb-6 tracking-tight">
              1. How should we get it to you?
            </h2>
            <div className="flex p-1.5 bg-muted rounded-xl w-fit">
              <button
                type="button"
                onClick={() => setDeliveryMethod('delivery')}
                className={cn(
                  'px-8 py-3 rounded-lg font-semibold transition-all',
                  deliveryMethod === 'delivery'
                    ? 'bg-card shadow-md text-primary'
                    : 'text-secondary hover:text-foreground'
                )}
              >
                Delivery
              </button>
              <button
                type="button"
                onClick={() => setDeliveryMethod('pickup')}
                className={cn(
                  'px-8 py-3 rounded-lg font-medium transition-all',
                  deliveryMethod === 'pickup'
                    ? 'bg-card shadow-md text-primary'
                    : 'text-secondary hover:text-foreground'
                )}
              >
                Pickup
              </button>
            </div>
          </section>

          {deliveryMethod === 'delivery' && (
            <section className="space-y-8">
              <h2 className="font-headline text-3xl font-extrabold tracking-tight">2. Where should we deliver?</h2>

              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 rounded-xl bg-primary/5 border border-primary/10 p-6">
                <div className="flex gap-4">
                  <Store className="w-6 h-6 text-primary mt-1 shrink-0" />
                  <div>
                    <p className="text-foreground font-bold text-lg leading-tight">Prepared at</p>
                    <p className="text-muted-foreground text-base mt-1">
                      {selectedStore.name} — your nearest branch for this order
                    </p>
                  </div>
                </div>
                <Link
                  to="/location"
                  className="px-5 py-2.5 bg-card text-primary border border-border rounded-full text-sm font-bold hover:bg-muted transition-all whitespace-nowrap"
                >
                  Change branch
                </Link>
              </div>

              {savedList.length > 0 && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setAddressInputMode('saved')}
                    className={cn(
                      'rounded-full px-4 py-2 text-sm font-bold',
                      effectiveAddressMode === 'saved'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground'
                    )}
                  >
                    Saved addresses
                  </button>
                  <button
                    type="button"
                    onClick={() => setAddressInputMode('new')}
                    className={cn(
                      'rounded-full px-4 py-2 text-sm font-bold',
                      effectiveAddressMode === 'new'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground'
                    )}
                  >
                    New address
                  </button>
                </div>
              )}

              {effectiveAddressMode === 'saved' && savedList.length > 0 ? (
                <div className="space-y-3">
                  <label className="block">
                    <span className="text-sm font-bold text-muted-foreground ml-1 uppercase tracking-wider">
                      Saved address
                    </span>
                    <select
                      value={selectedSavedAddress}
                      onChange={(e) => setSelectedSavedOverride(e.target.value)}
                      className="mt-2 w-full bg-muted border-none rounded-xl py-4 px-4 focus:ring-0 focus:border-b-2 focus:border-primary text-lg font-medium"
                    >
                      {savedList.map((a) => (
                        <option key={a} value={a}>
                          {a}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="text-sm font-bold text-muted-foreground ml-1 uppercase tracking-wider">
                      Apartment / suite (optional)
                    </span>
                    <input
                      type="text"
                      value={apartment}
                      onChange={(e) => setApartment(e.target.value)}
                      className="mt-2 w-full bg-muted border-none rounded-xl py-4 px-4 focus:ring-0 focus:border-b-2 focus:border-primary"
                      placeholder="Flat, floor, landmark…"
                    />
                  </label>
                </div>
              ) : (
                <div className="space-y-4">
                  <label className="block">
                    <span className="text-sm font-bold text-muted-foreground ml-1 uppercase tracking-wider">
                      Street address
                    </span>
                    <input
                      type="text"
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      className="mt-2 w-full bg-muted border-none rounded-xl py-4 px-4 focus:ring-0 focus:border-b-2 focus:border-primary text-lg font-medium placeholder:text-muted-foreground/70"
                      placeholder="House number, street name, area…"
                    />
                  </label>
                  <label className="block">
                    <span className="text-sm font-bold text-muted-foreground ml-1 uppercase tracking-wider">
                      Apartment / suite (optional)
                    </span>
                    <input
                      type="text"
                      value={apartment}
                      onChange={(e) => setApartment(e.target.value)}
                      className="mt-2 w-full bg-muted border-none rounded-xl py-4 px-4 focus:ring-0 focus:border-b-2 focus:border-primary"
                      placeholder="Flat, floor, landmark…"
                    />
                  </label>
                  {effectiveAddressMode === 'new' && deliveryAddress.trim() && (
                    <label className="flex items-center gap-3 cursor-pointer">
                      <Checkbox
                        checked={saveNewAddress}
                        onCheckedChange={(c) => setSaveNewAddress(c === true)}
                      />
                      <span className="text-sm font-medium">
                        Save this address to my profile for next time
                      </span>
                    </label>
                  )}
                </div>
              )}
            </section>
          )}

          {deliveryMethod === 'pickup' && (
            <section className="space-y-6">
              <h2 className="font-headline text-3xl font-extrabold tracking-tight">2. Pickup location</h2>
              <p className="text-muted-foreground">
                Choose the store where you&apos;ll collect your order. Payment confirms your order before it&apos;s
                prepared.
              </p>
              <div className="space-y-3">
                {stores.map((s) => (
                  <label
                    key={s.id}
                    className={cn(
                      'flex cursor-pointer items-start gap-4 rounded-xl border-2 p-4 transition-colors',
                      pickupStoreId === s.id ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'
                    )}
                  >
                    <input
                      type="radio"
                      name="pickup-store"
                      className="mt-1.5"
                      checked={pickupStoreId === s.id}
                      onChange={() => setPickupChoice(s.id)}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-foreground">{s.name}</p>
                      <p className="text-sm text-muted-foreground">{s.address}</p>
                      {s.distance != null && (
                        <p className="text-xs text-muted-foreground mt-1">
                          {s.distance.toFixed(1)} km away · {s.hours}
                        </p>
                      )}
                    </div>
                  </label>
                ))}
              </div>
            </section>
          )}

          <section>
            <h2 className="font-headline text-3xl font-extrabold mb-4 tracking-tight">Contact phone</h2>
            <p className="text-sm text-muted-foreground mb-3">
              We&apos;ll use this for delivery or pickup updates. Your profile phone is filled in when available; you can
              change it for this order only.
            </p>
            <label className="block max-w-md">
              <span className="text-sm font-bold text-muted-foreground ml-1 uppercase tracking-wider">
                Phone number *
              </span>
              <input
                type="tel"
                value={contactPhone}
                onChange={(e) => setPhoneLocal(e.target.value)}
                className="mt-2 w-full bg-muted border-none rounded-xl py-4 px-4 focus:ring-0 focus:border-b-2 focus:border-primary"
                placeholder="08012345678"
                inputMode="numeric"
                autoComplete="tel-national"
              />
            </label>
          </section>

          <section>
            <h2 className="font-headline text-3xl font-extrabold tracking-tight mb-4">3. Payment</h2>
            <p className="text-sm text-muted-foreground mb-4">
              Pay securely with Paystack. Your order is confirmed after payment succeeds (card or bank transfer on the
              Paystack page).
            </p>
            <div className="grid gap-3 mb-6">
              {(
                [
                  ['card', 'Card (Paystack)', CreditCard],
                  ['transfer', 'Bank transfer (Paystack)', Landmark],
                ] as const
              ).map(([key, label, Icon]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPaymentMethod(key)}
                  className={cn(
                    'w-full p-4 rounded-xl border-2 transition-all text-left flex items-center gap-3',
                    paymentMethod === key
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/40'
                  )}
                >
                  <Icon className="w-6 h-6 text-primary shrink-0" />
                  <span className="font-semibold">{label}</span>
                </button>
              ))}
            </div>
          </section>

          <div className="lg:hidden">
            <button
              type="button"
              onClick={handlePlaceOrder}
              className="w-full bg-gradient-to-r from-primary to-[var(--primary-container)] text-primary-foreground py-4 rounded-full font-bold text-lg shadow-lg"
            >
              Pay ₦{total.toLocaleString()}
            </button>
          </div>
        </div>

        <aside className="lg:col-span-4">
          <div className="sticky top-28 bg-card rounded-2xl shadow-md p-8 space-y-8 border border-border/50">
            <h3 className="font-headline text-2xl font-bold tracking-tight">Order Summary</h3>
            <div className="space-y-6 max-h-[320px] overflow-y-auto pr-1">
              {cart.map((item) => (
                <div key={item.id} className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-muted">
                    <ImageWithFallback
                      src={item.image}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start gap-2">
                      <p className="font-bold text-foreground leading-tight">{item.name}</p>
                      <p className="font-bold text-foreground whitespace-nowrap">
                        ₦{(item.price * item.quantity).toLocaleString()}
                      </p>
                    </div>
                    {item.addons && item.addons.filter(Boolean).length > 0 && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {item.addons.filter(Boolean).join(', ')}
                      </p>
                    )}
                    <span className="text-[10px] font-bold bg-secondary px-2 py-0.5 rounded uppercase mt-2 inline-block">
                      Qty: {item.quantity}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <div className="pt-6 border-t border-border/50 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium">₦{cartTotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Delivery Fee</span>
                <span className="font-medium">₦{deliveryFee.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Service Charge</span>
                <span className="font-medium">₦{serviceCharge.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-xl font-extrabold pt-4 text-foreground">
                <span>Total</span>
                <span>₦{total.toLocaleString()}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={handlePlaceOrder}
              className="hidden lg:flex items-center justify-center w-full bg-gradient-to-r from-primary to-[var(--primary-container)] text-primary-foreground py-4 rounded-full font-bold text-lg shadow-md hover:scale-[1.02] active:scale-100 transition-all"
            >
              Pay ₦{total.toLocaleString()}
            </button>
            <p className="text-[10px] text-center text-muted-foreground uppercase tracking-widest px-4">
              By placing your order, you agree to BKC&apos;s Terms of Service and Privacy Policy.
            </p>
          </div>
        </aside>
      </main>

      <div className="fixed bottom-0 right-0 -z-10 w-full h-1/2 opacity-15 pointer-events-none hidden lg:block">
        <img
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuBOIXIErvPrX42aoqNJejf7cxl_8v0aonjEZCTp_hRWlapVuZt5jD_suyu07pLffKygu3RXilzAycucRYnX2FfJeWA8qistnS6YV5MDvZPRI83eKAMZtVQE4l3s_9N9hePqL-XpQQP7wKjlntInwMEIAf2G5IJwlBGa7NpPQaWjSUbsN8bdCa_azVfVWd8aWFH37YXRzlsEhjlqWGiP0MAvGFD97oSGQG0mFcDj0DxvCTxxzqGmNGF_IAOV5Bq4oJe3nd_TVdgGvsk"
          alt=""
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
      </div>
    </div>
  );
};
