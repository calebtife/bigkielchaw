import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { Search, MapPin, SlidersHorizontal } from 'lucide-react';
import { useMenuItems } from '@/hooks/useMenuItems';
import { useApp } from '../context/AppContext';
import { ProductCard } from '../components/ProductCard';
import type { CartItem, MenuItem } from '../types';
import { toast } from 'sonner';

const categories = [
  { id: 'all', name: 'All Items' },
  { id: 'breakfast', name: 'Breakfast' },
  { id: 'shawarma', name: 'Shawarma' },
  { id: 'burgers', name: 'Burgers' },
  { id: 'fries', name: 'Fries' },
  { id: 'ice-cream', name: 'Ice Cream' },
  { id: 'drinks', name: 'Drinks' },
  { id: 'toasts', name: 'Toasts' },
] as const;

export const Menu = () => {
  const menuItems = useMenuItems();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { addToCart, selectedStore } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const selectedCategory = searchParams.get('category') || 'all';

  const setSelectedCategory = (id: string) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (id === 'all') next.delete('category');
      else next.set('category', id);
      return next;
    });
  };

  const filteredItems = menuItems.filter((item) => {
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleAddToCart = (item: MenuItem) => {
    if (!item.available) {
      toast.error('This item is unavailable at your selected location.');
      return;
    }
    addToCart({ ...item, quantity: 1 } satisfies CartItem);
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <div className="sticky top-0 z-40 border-b border-zinc-100 bg-surface/95 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/90">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2 text-sm">
            <MapPin className="size-5 shrink-0 text-primary" aria-hidden />
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Ordering from</p>
              <p className="truncate font-semibold">
                {selectedStore ? selectedStore.name : 'No location selected'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/location')}
            className="shrink-0 rounded-full bg-surface-container-high px-4 py-2 text-sm font-bold text-primary transition-colors hover:bg-surface-container-highest dark:bg-zinc-800"
          >
            Change
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="mb-2 block text-xs font-bold uppercase tracking-widest text-primary">Full menu</span>
            <h1 className="font-headline text-3xl font-extrabold md:text-4xl">Order your favorites</h1>
            <p className="mt-2 max-w-xl text-muted-foreground">
              Search, filter by category, and add to cart — same flavors as in-store.
            </p>
          </div>
          <div className="relative w-full max-w-md lg:w-80">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              placeholder="Search dishes, coffee, combos…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-12 w-full rounded-2xl border border-outline-variant/30 bg-surface-container-lowest pl-10 pr-4 text-sm text-on-surface placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-zinc-700 dark:bg-zinc-900"
            />
          </div>
        </div>

        <div className="mb-8 flex flex-col gap-6 lg:flex-row">
          <aside className="hidden w-56 shrink-0 lg:block">
            <p className="mb-3 flex items-center gap-2 text-sm font-bold text-on-surface">
              <SlidersHorizontal className="size-4" />
              Categories
            </p>
            <ul className="space-y-1 rounded-2xl border border-outline-variant/20 bg-surface-container-lowest p-2 dark:border-zinc-800 dark:bg-zinc-900">
              {categories.map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedCategory(c.id)}
                    className={[
                      'w-full rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition-colors',
                      selectedCategory === c.id
                        ? 'bg-primary text-primary-foreground shadow-sm'
                        : 'text-muted-foreground hover:bg-surface-container-high dark:hover:bg-zinc-800',
                    ].join(' ')}
                  >
                    {c.name}
                  </button>
                </li>
              ))}
            </ul>
          </aside>

          <div className="min-w-0 flex-1">
            <div className="hide-scrollbar mb-6 -mx-1 flex gap-2 overflow-x-auto pb-1 lg:hidden">
              {categories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setSelectedCategory(category.id)}
                  className={[
                    'shrink-0 rounded-full px-4 py-2.5 text-sm font-bold transition-all',
                    selectedCategory === category.id
                      ? 'bg-primary text-primary-foreground shadow-md shadow-primary/25'
                      : 'bg-surface-container-lowest text-on-surface ring-1 ring-outline-variant/30 dark:bg-zinc-900 dark:ring-zinc-700',
                  ].join(' ')}
                >
                  {category.name}
                </button>
              ))}
            </div>

            {menuItems.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-outline-variant/50 bg-surface-container-low py-16 text-center dark:border-zinc-700 dark:bg-zinc-900/50">
                <p className="text-lg font-semibold text-on-surface">Menu is being set up</p>
                <p className="mt-2 max-w-md mx-auto text-muted-foreground">
                  Our catalog is loading from the kitchen. Check back soon, or try again in a moment.
                </p>
              </div>
            ) : filteredItems.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {filteredItems.map((item) => (
                  <ProductCard
                    key={item.id}
                    item={item}
                    onAddToCart={handleAddToCart}
                    onViewDetails={(i) => navigate(`/product/${i.id}`)}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-outline-variant/50 bg-surface-container-low py-16 text-center dark:border-zinc-700 dark:bg-zinc-900/50">
                <p className="text-lg text-muted-foreground">No items match your search.</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('all');
                  }}
                  className="mt-4 font-bold text-primary underline-offset-4 hover:underline"
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
