import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useParams, useNavigate } from 'react-router';
import { Minus, Plus, ShoppingCart, ArrowLeft, MapPin } from 'lucide-react';
import { useMenuItems } from '@/hooks/useMenuItems';
import { useApp } from '../context/AppContext';
import type { CartItem } from '../types';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';

export const ProductDetail = () => {
  const menuItems = useMenuItems();
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, selectedStore } = useApp();
  const [quantity, setQuantity] = useState(1);
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);

  const item = menuItems.find((i) => i.id === id);

  useEffect(() => {
    setSelectedAddons([]);
    setQuantity(1);
  }, [id]);

  if (!item) {
    const emptyCatalog = menuItems.length === 0;
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface px-6">
        <div className="text-center">
          <h1 className="font-headline text-2xl font-bold text-on-surface">
            {emptyCatalog ? 'Menu is being set up' : 'Item not found'}
          </h1>
          <p className="mt-2 text-muted-foreground max-w-sm mx-auto">
            {emptyCatalog
              ? 'Our catalog is updating. Please try again later.'
              : 'This dish may have been removed from the menu.'}
          </p>
          <button
            type="button"
            onClick={() => navigate('/menu')}
            className="mt-6 font-bold text-primary underline-offset-4 hover:underline"
          >
            Back to menu
          </button>
        </div>
      </div>
    );
  }

  const addonList = item.addonOptions ?? [];

  const handleAddonToggle = (addonId: string) => {
    setSelectedAddons((prev) =>
      prev.includes(addonId) ? prev.filter((x) => x !== addonId) : [...prev, addonId]
    );
  };

  const addonTotal = selectedAddons.reduce((total, addonId) => {
    const addon = addonList.find((a) => a.id === addonId);
    return total + (addon?.price || 0);
  }, 0);

  const totalPrice = (item.price + addonTotal) * quantity;

  const handleAddToCart = () => {
    if (!item.available) {
      toast.error('This item is unavailable at your selected location.');
      return;
    }
    const unitPrice = item.price + addonTotal;
    const cartItem: CartItem = {
      ...item,
      id: `${item.id}__${[...selectedAddons].sort().join('_') || 'base'}`,
      price: unitPrice,
      quantity,
      addons: selectedAddons.map((aid) => addonList.find((a) => a.id === aid)?.name || ''),
    };
    addToCart(cartItem);
    navigate('/cart');
  };

  return (
    <div className="min-h-screen bg-surface pb-28 text-on-surface md:pb-10">
      {/* Mobile sub-header */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-zinc-100 bg-surface/95 px-4 py-3 bkc-glass-nav md:hidden dark:border-zinc-800">
        <button
          type="button"
          onClick={() => navigate('/menu')}
          className="flex items-center gap-2 text-sm font-semibold text-on-surface"
        >
          <ArrowLeft className="size-5" />
          Menu
        </button>
        <span className="font-headline text-sm font-black italic text-primary">BKC</span>
        <button
          type="button"
          onClick={() => navigate('/cart')}
          className="text-sm font-semibold text-primary"
        >
          Cart
        </button>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-10">
        <button
          type="button"
          onClick={() => navigate('/menu')}
          className="mb-6 hidden items-center gap-2 text-muted-foreground transition-colors hover:text-primary md:inline-flex"
        >
          <ArrowLeft className="size-5" />
          <span className="font-medium">Back to menu</span>
        </button>

        {!item.available && (
          <div
            className="mb-6 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm font-semibold text-destructive"
            role="status"
          >
            Unavailable at {selectedStore?.name ?? 'this location'}. Choose another item or switch
            branch.
          </div>
        )}

        {selectedStore && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-surface-container-low px-4 py-3 dark:bg-zinc-900">
            <div className="flex items-center gap-2 text-sm">
              <MapPin className="size-4 text-primary" />
              <span className="text-muted-foreground">Pickup / delivery from</span>
              <span className="font-bold">{selectedStore.name}</span>
            </div>
            <button
              type="button"
              onClick={() => navigate('/location')}
              className="text-sm font-bold text-primary"
            >
              Change
            </button>
          </div>
        )}

        <div className="overflow-hidden rounded-3xl border border-outline-variant/20 bg-surface-container-lowest shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="grid md:grid-cols-2">
            <div className="relative aspect-square md:min-h-[420px]">
              <ImageWithFallback
                src={item.image}
                alt={item.name}
                className="size-full object-cover"
              />
              {item.popular && (
                <span className="absolute left-4 top-4 rounded-full bg-tertiary-fixed px-3 py-1 text-xs font-bold uppercase tracking-wider text-on-tertiary-fixed">
                  Popular
                </span>
              )}
            </div>

            <div className="flex flex-col p-6 sm:p-8 lg:p-10">
              <h1 className="font-headline text-3xl font-extrabold tracking-tight md:text-4xl">{item.name}</h1>
              <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{item.description}</p>
              <p className="mt-6 font-headline text-3xl font-bold text-primary">₦{item.price.toLocaleString()}</p>

              <div className="mt-8">
                <span className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Quantity</span>
                <div className="mt-3 inline-flex items-center gap-4 rounded-2xl bg-surface-container-high p-2 dark:bg-zinc-800">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="rounded-xl p-2 transition-colors hover:bg-surface-container-lowest dark:hover:bg-zinc-700"
                  >
                    <Minus className="size-5" />
                  </button>
                  <span className="min-w-[2rem] text-center font-headline text-xl font-bold">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity(quantity + 1)}
                    className="rounded-xl p-2 transition-colors hover:bg-surface-container-lowest dark:hover:bg-zinc-700"
                  >
                    <Plus className="size-5" />
                  </button>
                </div>
              </div>

              {addonList.length > 0 && (
                <div className="mt-8">
                  <span className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                    Add-ons &amp; extras
                  </span>
                  <div className="mt-3 space-y-2">
                    {addonList.map((addon) => (
                      <label
                        key={addon.id}
                        className="flex cursor-pointer items-center justify-between rounded-2xl border border-outline-variant/30 px-4 py-3 transition-colors hover:bg-surface-container-low dark:border-zinc-700 dark:hover:bg-zinc-800"
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={selectedAddons.includes(addon.id)}
                            onChange={() => handleAddonToggle(addon.id)}
                            className="size-5 rounded border-zinc-300 text-primary focus:ring-primary"
                          />
                          <span className="font-medium">{addon.name}</span>
                        </div>
                        <span className="font-semibold text-muted-foreground">+₦{addon.price.toLocaleString()}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-auto border-t border-outline-variant/30 pt-6 dark:border-zinc-700">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-lg font-semibold">Total</span>
                  <span className="font-headline text-2xl font-bold text-primary">₦{totalPrice.toLocaleString()}</span>
                </div>
                <button
                  type="button"
                  disabled={!item.available}
                  onClick={handleAddToCart}
                  className="bkc-btn-primary-gradient flex w-full items-center justify-center gap-2 rounded-full py-4 font-bold text-white shadow-lg shadow-primary/25 transition-transform hover:scale-[1.01] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
                >
                  <ShoppingCart className="size-5" />
                  {item.available ? 'Add to cart' : 'Unavailable'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile sticky CTA */}
      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-zinc-100 bg-surface-container-lowest/95 p-4 bkc-glass-nav md:hidden dark:border-zinc-800 dark:bg-zinc-950/95">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-muted-foreground">Total</p>
            <p className="font-headline text-xl font-bold text-primary">₦{totalPrice.toLocaleString()}</p>
          </div>
          <button
            type="button"
            disabled={!item.available}
            onClick={handleAddToCart}
            className="bkc-btn-primary-gradient flex flex-1 items-center justify-center gap-2 rounded-full py-3.5 font-bold text-white shadow-md disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ShoppingCart className="size-5" />
            {item.available ? 'Add to cart' : 'Unavailable'}
          </button>
        </div>
      </div>
    </div>
  );
};
