import { useNavigate, Link } from 'react-router';
import {
  User,
  MapPin,
  LogOut,
  ChevronRight,
  History,
  Settings,
  PartyPopper,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useUserOrders } from '@/hooks/useUserOrders';
import { toast } from 'sonner';
import { ImageWithFallback } from '@/components/figma/ImageWithFallback';

export const Dashboard = () => {
  const navigate = useNavigate();
  const { user, signOut, loading } = useAuth();
  const { orders, loading: ordersLoading } = useUserOrders(user?.id);

  const handleLogout = async () => {
    try {
      await signOut();
      toast.success('Logged out');
      navigate('/');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Logout failed');
    }
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="h-10 w-10 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      <main className="pt-8 pb-20 px-4 md:px-6 max-w-7xl mx-auto flex flex-col md:flex-row gap-8">
        <aside className="w-full md:w-64 shrink-0">
          <div className="sticky top-24 space-y-1">
            <div className="px-4 py-3 mb-4">
              <h2 className="font-headline font-extrabold text-2xl tracking-tight text-foreground">
                Account
              </h2>
              <p className="text-sm text-muted-foreground">Welcome back, {user.name.split(' ')[0]}</p>
            </div>
            <Link
              to="/dashboard"
              className="flex items-center gap-3 px-4 py-3 text-muted-foreground hover:bg-muted rounded-xl transition-all"
            >
              <User className="w-5 h-5" />
              <span className="font-headline font-bold">Profile</span>
            </Link>
            <div className="flex items-center gap-3 px-4 py-3 bg-red-50 text-primary rounded-xl">
              <History className="w-5 h-5" style={{ strokeWidth: 2.5 }} />
              <span className="font-headline font-extrabold">Order History</span>
            </div>
            <Link
              to="/settings"
              className="w-full flex items-center gap-3 px-4 py-3 text-muted-foreground hover:bg-muted rounded-xl transition-all"
            >
              <MapPin className="w-5 h-5" />
              <span className="font-headline font-bold">Saved addresses</span>
              <ChevronRight className="w-4 h-4 ml-auto opacity-50" />
            </Link>
            <Link
              to="/settings"
              className="w-full flex items-center gap-3 px-4 py-3 text-muted-foreground hover:bg-muted rounded-xl transition-all"
            >
              <Settings className="w-5 h-5" />
              <span className="font-headline font-bold">Settings</span>
              <ChevronRight className="w-4 h-4 ml-auto opacity-50" />
            </Link>
            <div className="pt-8 px-4">
              <div className="bg-primary/10 p-4 rounded-2xl relative overflow-hidden group">
                <div className="relative z-10">
                  <p className="text-primary font-bold text-xs uppercase tracking-wider mb-1">
                    Exclusive Perk
                  </p>
                  <p className="font-headline font-extrabold text-foreground text-sm leading-tight">
                    Get free delivery on your next 3 orders!
                  </p>
                </div>
                <PartyPopper className="absolute -right-2 -bottom-2 w-16 h-16 opacity-10 transition-transform group-hover:scale-110 text-primary" />
              </div>
            </div>
          </div>
        </aside>

        <section className="flex-grow">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="bg-card p-6 rounded-xl flex flex-col justify-between border border-border/50 shadow-sm">
              <span className="text-amber-800 font-bold text-xs uppercase tracking-widest">
                Total Chaws
              </span>
              <div className="mt-4">
                <span className="text-4xl font-headline font-black italic text-primary">
                  {ordersLoading ? '—' : orders.length}
                </span>
                <p className="text-secondary text-sm font-medium">Orders completed</p>
              </div>
            </div>
            <div className="bg-card p-6 rounded-xl border border-border/50 shadow-sm">
              <span className="text-amber-800 font-bold text-xs uppercase tracking-widest">
                Reward Points
              </span>
              <div className="mt-4">
                <span className="text-4xl font-headline font-black italic text-foreground">
                  {user.rewardPoints?.toLocaleString() ?? '—'}
                </span>
                <p className="text-secondary text-sm font-medium">Burn for free sides</p>
              </div>
            </div>
            <div className="bg-primary p-6 rounded-xl flex flex-col justify-between text-primary-foreground shadow-md">
              <span className="font-bold text-xs uppercase tracking-widest opacity-80">
                Favorite Branch
              </span>
              <div className="mt-4">
                <span className="text-2xl font-headline font-black">BKC Lekki</span>
                <p className="opacity-90 text-sm font-medium">Your last order branch</p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between px-2">
              <h3 className="font-headline font-extrabold text-xl">Order History</h3>
              <span className="text-xs font-bold text-secondary">All time</span>
            </div>

            {ordersLoading ? (
              <p className="text-muted-foreground text-sm">Loading orders…</p>
            ) : orders.length === 0 ? (
              <p className="text-muted-foreground">No orders yet. Hungry?</p>
            ) : (
              orders.map((o) => (
                <div
                  key={o.id}
                  className="bg-card rounded-2xl overflow-hidden group hover:shadow-lg transition-all duration-300 border border-border/50"
                >
                  <div className="p-6 flex flex-col md:flex-row md:items-center gap-6">
                    <div className="h-20 w-20 rounded-xl overflow-hidden flex-shrink-0 bg-muted">
                      {o.items[0]?.image ? (
                        <ImageWithFallback
                          src={o.items[0].image}
                          alt=""
                          className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                      ) : (
                        <div className="h-full w-full bg-muted" />
                      )}
                    </div>
                    <div className="flex-grow space-y-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-primary tracking-widest uppercase">
                          #{o.id.slice(0, 8)}
                        </span>
                        <span
                          className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                            o.status === 'delivered'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-amber-100 text-amber-900'
                          }`}
                        >
                          {o.status.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <h4 className="font-headline font-extrabold text-lg text-foreground truncate">
                        {o.items.map((i) => i.name).join(', ')}
                      </h4>
                      <p className="text-secondary text-sm">
                        {o.branchName} • ₦{o.total.toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center justify-between md:flex-col md:items-end gap-4 border-t md:border-t-0 pt-4 md:pt-0 border-border/50">
                      <button
                        type="button"
                        onClick={() => navigate(`/order/${o.id}`)}
                        className="bg-primary hover:bg-primary/90 text-primary-foreground font-headline font-bold px-6 py-2 rounded-full transition-all active:scale-95 shadow-lg shadow-primary/10"
                      >
                        Track / View
                      </button>
                      <ChevronRight className="w-5 h-5 text-muted-foreground hidden md:block" />
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="mt-10 w-full md:w-auto md:px-8 bg-muted text-foreground py-3 rounded-full font-semibold hover:bg-muted/80 transition-colors flex items-center justify-center gap-2"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </section>
      </main>
    </div>
  );
};
