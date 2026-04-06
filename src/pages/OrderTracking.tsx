import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import {
  Phone,
  MessageCircle,
  Info,
  ChefHat,
  Bike,
  CheckCircle2,
  ChevronDown,
  Home,
  HelpCircle,
  CreditCard,
  Loader2,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useOrder } from '@/hooks/useOrder';
import { OrderTrackingScene } from '@/components/order/OrderTrackingScene';
import { ImageWithFallback } from '@/components/figma/ImageWithFallback';
import { cn } from '@/components/ui/utils';
import { startPaystackCheckout } from '@/lib/paystackClient';
import { isFirebaseConfigured } from '@/lib/firebase';
import { toast } from 'sonner';

const steps = [
  { key: 'preparing', label: 'Preparing', sub: 'At the kitchen', Icon: ChefHat },
  { key: 'out_for_delivery', label: 'Out for Delivery', sub: 'Courier en route', Icon: Bike },
  { key: 'delivered', label: 'Delivered', sub: 'Enjoy your meal', Icon: CheckCircle2 },
] as const;

function stepIndex(status: string): number {
  if (status === 'awaiting_payment') return -1;
  if (status === 'preparing') return 0;
  if (status === 'out_for_delivery') return 1;
  if (status === 'delivered') return 2;
  return 0;
}

export const OrderTracking = () => {
  const { orderId } = useParams();
  const { user, loading: authLoading } = useAuth();
  const { order, loading, error } = useOrder(orderId);
  const [payLoading, setPayLoading] = useState(false);

  if (!orderId) {
    return <Navigate to="/menu" replace />;
  }

  if (loading || authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="h-12 w-12 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6">
        <p className="text-muted-foreground mb-4">{error ?? 'Order not found'}</p>
        <Link to="/menu" className="text-primary font-bold hover:underline">
          Back to menu
        </Link>
      </div>
    );
  }

  const isLocal = orderId.startsWith('local-');
  if (!isLocal && !user) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(`/order/${orderId}`)}`} replace />;
  }
  if (!isLocal && user && order.userId !== user.id) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6">
        <p className="text-muted-foreground mb-4">You don&apos;t have access to this order.</p>
        <Link to="/menu" className="text-primary font-bold">
          Back to menu
        </Link>
      </div>
    );
  }

  const idx = stepIndex(order.status);
  const progressVisual =
    order.status === 'awaiting_payment'
      ? 0.05
      : (order.progress ?? (Math.max(0, idx) + 1) / 3);

  const needsPay =
    order.status === 'awaiting_payment' &&
    order.paymentStatus === 'pending' &&
    (order.paymentMethod === 'card' || order.paymentMethod === 'transfer');

  const handlePayNow = async () => {
    if (!orderId || !isFirebaseConfigured()) {
      toast.error('Payments require Firebase and deployed Paystack functions.');
      return;
    }
    setPayLoading(true);
    try {
      const url = await startPaystackCheckout(orderId);
      window.location.href = url;
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not start payment');
    } finally {
      setPayLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface pb-28 text-on-surface selection:bg-primary-fixed md:pb-12">
      {needsPay && (
        <div className="border-b border-primary/20 bg-primary/5 px-6 py-6">
          <div className="mx-auto flex max-w-7xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-headline text-lg font-extrabold text-foreground">Payment required</p>
              <p className="text-sm text-muted-foreground">
                Pay ₦{order.total.toLocaleString()} securely with Paystack to send your order to the kitchen.
              </p>
            </div>
            <button
              type="button"
              onClick={handlePayNow}
              disabled={payLoading}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-8 py-3 font-bold text-primary-foreground shadow-lg transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60"
            >
              {payLoading ? <Loader2 className="size-5 animate-spin" /> : <CreditCard className="size-5" />}
              Pay now
            </button>
          </div>
        </div>
      )}

      <section className="bg-card border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <span className="inline-flex items-center gap-2 px-3 py-1 bg-amber-100 text-amber-950 font-bold text-xs rounded-full mb-4">
                <span className="w-2 h-2 bg-amber-700 rounded-full animate-pulse" />
                Order #{orderId.slice(0, 12).toUpperCase()}
              </span>
              <h1 className="font-headline text-4xl md:text-5xl font-extrabold tracking-tight text-foreground mb-2">
                {order.status === 'awaiting_payment' ? (
                  <>Awaiting payment</>
                ) : (
                  <>
                    Arriving in{' '}
                    <span className="text-primary">
                      {order.etaMinutesMin} - {order.etaMinutesMax} mins
                    </span>
                  </>
                )}
              </h1>
              <p className="text-muted-foreground font-medium">
                {order.status === 'awaiting_payment'
                  ? `Order at ${order.branchName} — kitchen starts after payment.`
                  : `Preparing at ${order.branchName}`}
              </p>
            </div>
            <button
              type="button"
              className="flex items-center gap-2 px-6 py-3 bg-muted rounded-full font-bold text-foreground transition-all active:scale-95"
            >
              <Phone className="w-5 h-5" />
              Help Center
            </button>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 -mt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-8">
            <div className="relative rounded-xl overflow-hidden shadow-sm">
              <OrderTrackingScene progress={progressVisual} />
              <div className="absolute bottom-6 left-6 right-6 md:right-auto md:w-80 bg-card/95 backdrop-blur-md p-4 rounded-xl shadow-xl flex items-center gap-4 border border-border/50">
                <div className="w-12 h-12 rounded-full overflow-hidden bg-muted">
                  <ImageWithFallback
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuC1yyv4d6ATlgd8PoIJsHp5yOw2OgIvUDIMV7zXMCr1CO3THN9QVXuPhVnR3tNbQwD6oM1ucVxG9gLMzQlC2Pjaf_jpnqq-hsRH7Er3hltRw0JDyqDYzEiZzEj-guQz0UeWAArJGHe5nb0pIte23DDIRKefXkI760uN80R807X1eFpyL2zMEhpIyt5v0C_ajHpMrVle92yro_bLCmsM8nEHwVZRJd_a5bHoNnSJRapxjDqKpqG1SHjgn93eIKj7XErmwOajlTOIpZo"
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                    Your Courier
                  </p>
                  <p className="font-bold text-foreground truncate">
                    {order.courierName ?? 'Assigned soon'}
                  </p>
                </div>
                <button
                  type="button"
                  className="w-10 h-10 flex items-center justify-center bg-primary text-primary-foreground rounded-full transition-transform active:scale-90"
                  aria-label="Chat"
                >
                  <MessageCircle className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="bg-card p-8 rounded-xl shadow-sm border border-border/40">
              {idx < 0 ? (
                <p className="text-center text-sm text-muted-foreground">
                  Fulfillment steps unlock after payment is confirmed.
                </p>
              ) : (
              <div className="relative flex justify-between mb-10 px-2">
                <div className="absolute top-6 left-[12%] right-[12%] h-[3px] bg-muted z-0" />
                <div
                  className="absolute top-6 left-[12%] h-[3px] bg-primary z-0 transition-all duration-700"
                  style={{
                    width: `${Math.min(1, idx / Math.max(1, steps.length - 1)) * 76}%`,
                  }}
                />
                {steps.map((step, i) => {
                  const active = i <= idx;
                  const Icon = step.Icon;
                  return (
                    <div key={step.key} className="flex flex-col items-center flex-1 relative z-10 max-w-[33%]">
                      <div
                        className={cn(
                          'w-12 h-12 rounded-full flex items-center justify-center shadow-lg',
                          active
                            ? 'bg-primary text-primary-foreground shadow-primary/20'
                            : 'bg-muted text-muted-foreground'
                        )}
                      >
                        <Icon className="w-6 h-6" />
                      </div>
                      <div className="mt-4 text-center px-1">
                        <p
                          className={cn(
                            'font-bold text-sm',
                            active ? 'text-foreground' : 'text-muted-foreground'
                          )}
                        >
                          {step.label}
                        </p>
                        <p className="text-xs text-muted-foreground">{step.sub}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
              )}

              <div className="bg-muted/80 rounded-xl p-5 flex items-start gap-4">
                <Info className="w-6 h-6 text-primary shrink-0" />
                <div className="text-sm">
                  <p className="font-bold text-foreground">Live Kitchen Update</p>
                  <p className="text-muted-foreground mt-1">
                    {order.kitchenNote ??
                      'Your order is being prepared with care. Quality takes time!'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4">
            <div className="sticky top-24 space-y-6">
              <details className="group bg-card rounded-xl shadow-sm border border-border/40 overflow-hidden" open>
                <summary className="flex justify-between items-center p-6 cursor-pointer list-none">
                  <h3 className="font-headline font-bold text-lg">Order Summary</h3>
                  <ChevronDown className="w-5 h-5 transition-transform group-open:rotate-180" />
                </summary>
                <div className="px-6 pb-6 pt-0 space-y-4">
                  {order.items.map((line) => (
                    <div key={line.id + line.name} className="flex gap-4">
                      <div className="w-16 h-16 rounded-lg overflow-hidden bg-muted shrink-0">
                        {line.image ? (
                          <ImageWithFallback
                            src={line.image}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-muted" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between gap-2">
                          <p className="font-bold text-sm">
                            {line.quantity}× {line.name}
                          </p>
                          <p className="font-bold text-sm whitespace-nowrap">
                            ₦{(line.price * line.quantity).toLocaleString()}
                          </p>
                        </div>
                        {line.addons && line.addons.length > 0 && (
                          <p className="text-xs text-muted-foreground mt-1">
                            {line.addons.filter(Boolean).join(', ')}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                  <div className="pt-4 border-t border-border space-y-2">
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>Subtotal</span>
                      <span>₦{order.subtotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>Delivery Fee</span>
                      <span>₦{order.deliveryFee.toLocaleString()}</span>
                    </div>
                    {order.serviceCharge > 0 && (
                      <div className="flex justify-between text-sm text-muted-foreground">
                        <span>Service</span>
                        <span>₦{order.serviceCharge.toLocaleString()}</span>
                      </div>
                    )}
                    <div className="flex justify-between font-headline font-extrabold text-xl pt-2">
                      <span>Total</span>
                      <span className="text-primary">₦{order.total.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </details>

              <div className="bg-card p-6 rounded-xl shadow-sm border border-border/40">
                <h3 className="font-headline font-bold text-lg mb-4">Delivery To</h3>
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center shrink-0">
                    <Home className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="font-bold">{order.deliveryMode === 'pickup' ? 'Pickup' : 'Address'}</p>
                    <p className="text-sm text-muted-foreground">{order.address}</p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="w-full py-4 text-muted-foreground font-bold text-sm hover:text-primary transition-colors uppercase tracking-widest"
              >
                Cancel Order
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="fixed bottom-6 right-6 z-40 hidden md:flex">
        <div className="bg-primary text-primary-foreground rounded-full p-3 shadow-lg">
          <HelpCircle className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
};
