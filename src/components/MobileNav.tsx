import { Link, useLocation } from 'react-router';
import { UtensilsCrossed, ShoppingBag, MapPin, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '@/context/AuthContext';

export const MobileNav = () => {
  const location = useLocation();
  const { cartCount } = useApp();
  const { user } = useAuth();

  const path = location.pathname;

  const items = [
    { to: '/menu', label: 'Menu', icon: UtensilsCrossed, match: (p: string) => p.startsWith('/menu') || p.startsWith('/product') },
    { to: '/cart', label: 'Cart', icon: ShoppingBag, match: (p: string) => p === '/cart' || p === '/checkout', badge: cartCount },
    { to: '/location', label: 'Nearby', icon: MapPin, match: (p: string) => p.startsWith('/location') },
    {
      to: user ? '/dashboard' : '/login',
      label: 'Profile',
      icon: User,
      match: (p: string) =>
        p.startsWith('/dashboard') ||
        p.startsWith('/settings') ||
        p === '/login' ||
        p === '/signup',
    },
  ];

  return (
    <nav
      className="fixed bottom-0 left-0 z-50 flex w-full justify-around rounded-t-2xl border-t border-zinc-100 bg-white/85 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 bkc-glass-nav shadow-[0_-8px_24px_rgba(0,0,0,0.06)] dark:border-zinc-800 dark:bg-zinc-900/85 md:hidden"
      aria-label="Mobile navigation"
    >
      {items.map(({ to, label, icon: Icon, match, badge }) => {
        const active = match(path);
        return (
          <Link
            key={to + label}
            to={to}
            className={[
              'flex min-w-0 flex-1 flex-col items-center justify-center rounded-xl px-2 py-1.5 transition-all duration-200 tap-highlight-transparent',
              active ? 'bg-red-50 text-primary dark:bg-red-950/30 dark:text-red-400' : 'text-zinc-500 active:bg-zinc-100 dark:text-zinc-400 dark:active:bg-zinc-800',
            ].join(' ')}
          >
            <span className="relative">
              <Icon className="size-[22px]" strokeWidth={active ? 2.25 : 2} />
              {typeof badge === 'number' && badge > 0 && (
                <span className="absolute -right-2 -top-1 flex min-w-[18px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                  {badge > 99 ? '99+' : badge}
                </span>
              )}
            </span>
            <span className="font-headline mt-0.5 max-w-full truncate text-[11px] font-semibold">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
};
