import { Link, NavLink, useNavigate } from 'react-router';
import { ShoppingCart, MapPin, Settings } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { useAuthRole } from '@/hooks/useAuthRole';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  [
    'py-1 transition-colors border-b-2',
    isActive
      ? 'text-primary font-extrabold border-primary'
      : 'text-zinc-600 dark:text-zinc-400 hover:text-primary border-transparent',
  ].join(' ');

export const Navbar = () => {
  const { cartCount, selectedStore } = useApp();
  const { user } = useAuth();
  const { canAccessAdmin } = useAuthRole();
  const isAuthenticated = !!user;
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-50 border-b border-zinc-100/80 bg-surface/95 bkc-glass-nav dark:border-zinc-800 dark:bg-zinc-950/95">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-6 md:gap-8">
          <Link
            to="/"
            className="shrink-0 font-headline text-xl font-black italic tracking-tighter text-primary sm:text-2xl"
          >
            Big Kiel&apos;s Chaw
          </Link>
          <nav className="hidden items-center gap-6 md:flex">
            <NavLink to="/menu" className={navLinkClass}>
              Menu
            </NavLink>
            <NavLink to="/location" className={navLinkClass}>
              Locations
            </NavLink>
            <Link
              to="/menu"
              className="border-b-2 border-transparent py-1 text-zinc-600 transition-colors hover:text-primary dark:text-zinc-400"
            >
              Deals
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => navigate('/location')}
            className="hidden rounded-full p-2 text-zinc-600 transition-all hover:bg-zinc-100 active:scale-90 dark:text-zinc-400 dark:hover:bg-zinc-800 md:inline-flex"
            aria-label={selectedStore ? `Location: ${selectedStore.name}` : 'Choose location'}
            title={selectedStore?.name ?? 'Select location'}
          >
            <MapPin className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => navigate('/cart')}
            className="relative rounded-full p-2 text-zinc-600 transition-all hover:bg-zinc-100 active:scale-90 dark:text-zinc-400 dark:hover:bg-zinc-800"
            aria-label="Cart"
          >
            <ShoppingCart className="size-5" />
            {cartCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                {cartCount > 99 ? '99+' : cartCount}
              </span>
            )}
          </button>
          {isAuthenticated && (
            <button
              type="button"
              onClick={() => navigate('/settings')}
              className="hidden rounded-full p-2 text-zinc-600 transition-colors hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800 md:inline-flex"
              aria-label="Settings"
              title="Settings"
            >
              <Settings className="size-5" />
            </button>
          )}
          {isAuthenticated && canAccessAdmin && (
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className="hidden rounded-full px-3 py-2 text-sm font-bold text-primary transition-colors hover:bg-primary/10 md:inline-block"
            >
              Admin
            </button>
          )}
          <button
            type="button"
            onClick={() => navigate(isAuthenticated ? '/dashboard' : '/login')}
            className="inline-flex min-h-10 items-center rounded-full px-3 py-2 text-sm font-semibold text-zinc-600 transition-colors hover:bg-zinc-100 sm:px-4 dark:text-zinc-400 dark:hover:bg-zinc-800"
          >
            {isAuthenticated ? 'Account' : 'Login'}
          </button>
          {!isAuthenticated && (
            <button
              type="button"
              onClick={() => navigate('/signup')}
              className="min-h-10 rounded-full bg-primary-container px-4 py-2.5 text-sm font-bold text-on-primary-container shadow-lg shadow-primary/20 transition-transform active:scale-95 sm:px-6"
            >
              Sign Up
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
