import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { Store, CartItem } from '../types';
import { stores as mockStores } from '../data/mockData';
import { useStores } from '@/hooks/useStores';
import { useUserGeolocation } from '@/hooks/useUserGeolocation';
import type { GeoStatus } from '@/hooks/useUserGeolocation';
import { haversineKm } from '@/lib/geo';
import { getStoreManualOverride, setStoreManualOverride } from '@/lib/storePreference';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface AppContextType {
  /** Branches sorted by distance when geolocation is available */
  stores: Store[];
  selectedStore: Store | null;
  setSelectedStore: (store: Store) => void;
  /** Clears manual branch lock and selects the closest store (when location is known). */
  clearManualOverrideAndUseNearest: () => void;
  /** Browser geolocation status for branch sorting UI */
  geoStatus: GeoStatus;
  /** User explicitly chose a branch (vs auto nearest) */
  branchLockedByUser: boolean;
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (itemId: string) => void;
  updateCartItemQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  cartTotal: number;
  cartCount: number;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const storeList = useStores();
  const geo = useUserGeolocation();

  const displayStores = useMemo(() => {
    if (geo.status === 'ok' && geo.lat != null && geo.lng != null) {
      const lat = geo.lat;
      const lng = geo.lng;
      return [...storeList]
        .map((s) => ({
          ...s,
          distance: haversineKm(lat, lng, s.lat, s.lng),
        }))
        .sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0));
    }
    return storeList;
  }, [storeList, geo.status, geo.lat, geo.lng]);

  const [selectedStore, setSelectedStoreState] = useState<Store | null>(mockStores[0]);
  const [branchLockedByUser, setBranchLockedByUser] = useState(() => getStoreManualOverride());
  const [locationDialogOpen, setLocationDialogOpen] = useState(false);
  const [pendingStore, setPendingStore] = useState<Store | null>(null);

  useEffect(() => {
    if (displayStores.length === 0) return;
    setSelectedStoreState((prev) => {
      const manual = getStoreManualOverride();
      if (!manual && geo.status === 'ok') {
        return displayStores[0];
      }
      if (prev && displayStores.some((s) => s.id === prev.id)) {
        return displayStores.find((s) => s.id === prev.id)!;
      }
      return displayStores[0];
    });
  }, [displayStores, geo.status]);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem('bkc_cart');
      if (raw) return JSON.parse(raw) as CartItem[];
    } catch {
      /* ignore */
    }
    return [];
  });

  const applyStore = (store: Store, manual: boolean) => {
    if (manual) {
      setStoreManualOverride(true);
      setBranchLockedByUser(true);
    }
    setSelectedStoreState(store);
  };

  const setSelectedStore = (store: Store) => {
    if (selectedStore && selectedStore.id !== store.id && cart.length > 0) {
      setPendingStore(store);
      setLocationDialogOpen(true);
      return;
    }
    applyStore(store, true);
    toast.success(`Now ordering from ${store.name}`);
  };

  const confirmLocationChange = () => {
    if (!pendingStore) return;
    const name = pendingStore.name;
    setCart([]);
    applyStore(pendingStore, true);
    setPendingStore(null);
    setLocationDialogOpen(false);
    toast.info(`Switched to ${name}`);
  };

  const clearManualOverrideAndUseNearest = () => {
    setStoreManualOverride(false);
    setBranchLockedByUser(false);
    if (geo.status === 'ok' && displayStores.length > 0) {
      setSelectedStoreState(displayStores[0]);
      toast.success(`Using nearest branch: ${displayStores[0].name}`);
    } else if (displayStores.length > 0) {
      setSelectedStoreState(displayStores[0]);
      toast.info('Location unavailable; showing branches in default order.');
    }
  };

  const addToCart = (item: CartItem) => {
    const existingItem = cart.find((cartItem) => cartItem.id === item.id);
    if (existingItem) {
      setCart(
        cart.map((cartItem) =>
          cartItem.id === item.id
            ? { ...cartItem, quantity: cartItem.quantity + item.quantity }
            : cartItem
        )
      );
      toast.success('Updated cart quantity');
    } else {
      setCart([...cart, item]);
      toast.success('Added to cart');
    }
  };

  const removeFromCart = (itemId: string) => {
    setCart(cart.filter((item) => item.id !== itemId));
    toast.success('Removed from cart');
  };

  const updateCartItemQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
    } else {
      setCart(cart.map((item) => (item.id === itemId ? { ...item, quantity } : item)));
    }
  };

  const clearCart = () => {
    setCart([]);
  };

  useEffect(() => {
    try {
      localStorage.setItem('bkc_cart', JSON.stringify(cart));
    } catch {
      /* ignore */
    }
  }, [cart]);

  const cartTotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
  const cartCount = cart.reduce((count, item) => count + item.quantity, 0);

  return (
    <AppContext.Provider
      value={{
        stores: displayStores,
        selectedStore,
        setSelectedStore,
        clearManualOverrideAndUseNearest,
        geoStatus: geo.status,
        branchLockedByUser,
        cart,
        addToCart,
        removeFromCart,
        updateCartItemQuantity,
        clearCart,
        cartTotal,
        cartCount,
      }}
    >
      {children}
      <AlertDialog
        open={locationDialogOpen}
        onOpenChange={(open) => {
          setLocationDialogOpen(open);
          if (!open) setPendingStore(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Change branch?</AlertDialogTitle>
            <AlertDialogDescription>
              Changing location may affect item availability. Your cart will be cleared. Continue?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmLocationChange}>Continue</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppContext.Provider>
  );
};
