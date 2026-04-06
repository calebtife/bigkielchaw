import { Link } from 'react-router';
import { ClipboardList, Package, UtensilsCrossed, Store, Users, ArrowRight } from 'lucide-react';
import { useAuthRole } from '@/hooks/useAuthRole';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';

export function AdminDashboard() {
  const { isSuperAdmin } = useAuthRole();

  const cards = [
    {
      to: '/admin/orders',
      icon: ClipboardList,
      title: 'Orders',
      desc: 'Track status, payments, and kitchen notes',
      show: true,
    },
    {
      to: '/admin/availability',
      icon: Package,
      title: 'Availability',
      desc: 'Per-store stock: hide items when sold out',
      show: true,
    },
    {
      to: '/admin/menu',
      icon: UtensilsCrossed,
      title: 'Menu catalog',
      desc: 'Dishes, prices, photos, categories',
      show: isSuperAdmin,
    },
    {
      to: '/admin/stores',
      icon: Store,
      title: 'Stores',
      desc: 'Branches, hours, map pins for nearest-branch',
      show: isSuperAdmin,
    },
    {
      to: '/admin/users',
      icon: Users,
      title: 'Users & roles',
      desc: 'Store admins and permissions',
      show: isSuperAdmin,
    },
  ].filter((c) => c.show);

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Overview"
        description={
          isSuperAdmin
            ? 'Manage the full catalog, branches, and staff. Store admins see orders and availability for assigned locations only.'
            : 'Manage orders and item availability for your assigned branches.'
        }
      />

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(({ to, icon: Icon, title, desc }) => (
          <li key={to}>
            <Link
              to={to}
              className="group flex h-full flex-col rounded-2xl border border-outline-variant/20 bg-surface-container-lowest p-5 shadow-sm transition-all hover:border-primary/30 hover:shadow-md active:scale-[0.99] dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <Icon className="size-6" />
                </span>
                <ArrowRight className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
              </div>
              <h2 className="mt-4 font-headline text-lg font-bold text-foreground">{title}</h2>
              <p className="mt-1 flex-1 text-sm text-muted-foreground">{desc}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
