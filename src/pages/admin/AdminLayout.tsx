import { NavLink, Outlet, Link } from 'react-router';
import { LayoutDashboard, UtensilsCrossed, Store, Users, ClipboardList, Package, ArrowLeft } from 'lucide-react';
import { useAuthRole } from '@/hooks/useAuthRole';
import { cn } from '@/components/ui/utils';

const navClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold transition-colors',
    isActive
      ? 'bg-primary text-primary-foreground'
      : 'text-muted-foreground hover:bg-surface-container-high hover:text-on-surface'
  );

export function AdminLayout() {
  const { isSuperAdmin } = useAuthRole();

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <header className="sticky top-0 z-40 border-b border-outline-variant/20 bg-surface-container-lowest/95 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-primary"
            >
              <ArrowLeft className="size-4" />
              Storefront
            </Link>
            <span className="font-headline text-lg font-extrabold text-primary">BKC Admin</span>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 md:flex-row md:px-6">
        <aside className="w-full shrink-0 md:w-56">
          <nav className="-mx-1 flex flex-row gap-1 overflow-x-auto pb-1 md:mx-0 md:flex-col md:overflow-visible md:pb-0 md:gap-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <NavLink to="/admin" end className={navClass}>
              <LayoutDashboard className="size-5 shrink-0" />
              Overview
            </NavLink>
            <NavLink to="/admin/orders" className={navClass}>
              <ClipboardList className="size-5 shrink-0" />
              Orders
            </NavLink>
            <NavLink to="/admin/availability" className={navClass}>
              <Package className="size-5 shrink-0" />
              Availability
            </NavLink>
            {isSuperAdmin && (
              <>
                <NavLink to="/admin/menu" className={navClass}>
                  <UtensilsCrossed className="size-5 shrink-0" />
                  Menu
                </NavLink>
                <NavLink to="/admin/stores" className={navClass}>
                  <Store className="size-5 shrink-0" />
                  Stores
                </NavLink>
                <NavLink to="/admin/users" className={navClass}>
                  <Users className="size-5 shrink-0" />
                  Users & roles
                </NavLink>
              </>
            )}
          </nav>
        </aside>
        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
