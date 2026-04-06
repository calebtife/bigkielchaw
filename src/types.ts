export interface Store {
  id: string;
  name: string;
  address: string;
  distance?: number;
  isOpen: boolean;
  hours: string;
  lat: number;
  lng: number;
}

/** Optional extra / side sold with a menu item (configured in admin). */
export interface MenuItemAddon {
  id: string;
  name: string;
  price: number;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: 'breakfast' | 'shawarma' | 'fries' | 'ice-cream' | 'drinks' | 'burgers' | 'toasts';
  image: string;
  popular?: boolean;
  available: boolean;
  /** Sides & extras shown on the product page; each has its own price. */
  addonOptions?: MenuItemAddon[];
}

export interface CartItem extends MenuItem {
  quantity: number;
  addons?: string[];
}

export interface Order {
  id: string;
  items: CartItem[];
  total: number;
  storeId: string;
  storeName: string;
  status: 'preparing' | 'on-the-way' | 'delivered';
  date: string;
  deliveryAddress?: string;
  estimatedTime?: string;
}

export type UserRole = 'customer' | 'store_admin' | 'super_admin';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  savedAddresses: string[];
  rewardPoints?: number;
  /** App role; super_admin in allowlist also has full admin UI */
  role: UserRole;
  /** Store IDs this user can manage when role is store_admin */
  managedStoreIds: string[];
}
