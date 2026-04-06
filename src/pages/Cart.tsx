import { useNavigate } from 'react-router';
import { Trash2, Plus, Minus, ShoppingBag, MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';

export const Cart = () => {
  const navigate = useNavigate();
  const { cart, removeFromCart, updateCartItemQuantity, cartTotal, selectedStore } = useApp();

  const deliveryFee = 500;
  const grandTotal = cartTotal + deliveryFee;

  if (cart.length === 0) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center bg-surface px-6 text-on-surface">
        <ShoppingBag className="mb-4 size-20 text-muted-foreground/50" />
        <h1 className="font-headline text-2xl font-bold">Your cart is empty</h1>
        <p className="mt-2 text-muted-foreground">Add something delicious to get started.</p>
        <button
          type="button"
          onClick={() => navigate('/menu')}
          className="mt-8 rounded-full bkc-hero-gradient px-8 py-3 font-bold text-primary-foreground shadow-lg shadow-primary/25"
        >
          Browse menu
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface pb-28 text-on-surface md:pb-10">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
        <div className="mb-8">
          <span className="text-xs font-bold uppercase tracking-widest text-primary">Review</span>
          <h1 className="font-headline text-3xl font-extrabold md:text-4xl">Your order</h1>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {selectedStore && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-outline-variant/20 bg-surface-container-lowest p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                <div className="flex items-center gap-3 text-sm">
                  <MapPin className="size-5 shrink-0 text-primary" />
                  <div>
                    <p className="text-xs text-muted-foreground">Ordering from</p>
                    <p className="font-semibold">{selectedStore.name}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/location')}
                  className="rounded-full bg-surface-container-high px-4 py-2 text-sm font-bold text-primary dark:bg-zinc-800"
                >
                  Change
                </button>
              </div>
            )}

            {cart.map((item) => (
              <div
                key={item.id}
                className="rounded-3xl border border-outline-variant/15 bg-surface-container-lowest p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-5"
              >
                <div className="flex gap-4">
                  <ImageWithFallback
                    src={item.image}
                    alt={item.name}
                    className="size-24 shrink-0 rounded-2xl object-cover sm:size-28"
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="font-headline text-lg font-bold">{item.name}</h3>
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{item.description}</p>
                    {item.addons && item.addons.filter(Boolean).length > 0 && (
                      <p className="mt-2 text-xs text-muted-foreground">
                        Add-ons: {item.addons.filter(Boolean).join(', ')}
                      </p>
                    )}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="inline-flex items-center gap-2 rounded-full bg-surface-container-high p-1 dark:bg-zinc-800">
                        <button
                          type="button"
                          onClick={() => updateCartItemQuantity(item.id, item.quantity - 1)}
                          className="rounded-full p-2 transition-colors hover:bg-surface-container-lowest dark:hover:bg-zinc-700"
                        >
                          <Minus className="size-4" />
                        </button>
                        <span className="min-w-[1.5rem] text-center font-semibold">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateCartItemQuantity(item.id, item.quantity + 1)}
                          className="rounded-full p-2 transition-colors hover:bg-surface-container-lowest dark:hover:bg-zinc-700"
                        >
                          <Plus className="size-4" />
                        </button>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="font-headline text-lg font-bold text-primary">
                          ₦{(item.price * item.quantity).toLocaleString()}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          className="rounded-full p-2 text-primary transition-colors hover:bg-primary/10"
                          aria-label="Remove item"
                        >
                          <Trash2 className="size-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <aside className="lg:col-span-1">
            <div className="sticky top-24 space-y-6 rounded-3xl border border-outline-variant/20 bg-surface-container-lowest p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
              <h2 className="font-headline text-xl font-bold">Order summary</h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span className="font-medium text-on-surface">₦{cartTotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Delivery fee</span>
                  <span className="font-medium text-on-surface">₦{deliveryFee.toLocaleString()}</span>
                </div>
                <div className="flex justify-between border-t border-outline-variant/30 pt-4 font-headline text-lg font-extrabold dark:border-zinc-700">
                  <span>Total</span>
                  <span className="text-primary">₦{grandTotal.toLocaleString()}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('/checkout')}
                className="bkc-btn-primary-gradient w-full rounded-full py-3.5 font-bold text-white shadow-lg shadow-primary/20"
              >
                Proceed to checkout
              </button>
              <button
                type="button"
                onClick={() => navigate('/menu')}
                className="w-full rounded-full border border-outline-variant/40 py-3 text-sm font-bold text-on-surface transition-colors hover:bg-surface-container-low dark:border-zinc-600"
              >
                Continue shopping
              </button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
