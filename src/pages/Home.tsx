import { useNavigate } from 'react-router';
import { ArrowRight, ChevronDown, MapPin, Quote, Star } from 'lucide-react';
import { Coffee, IceCream, Sandwich, UtensilsCrossed, GlassWater } from 'lucide-react';
import { testimonials } from '../data/mockData';
import { useMenuItems } from '@/hooks/useMenuItems';
import { useApp } from '../context/AppContext';
import { ProductCard } from '../components/ProductCard';
import type { CartItem, MenuItem } from '../types';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';

const categoryTiles = [
  { name: 'Breakfast', category: 'breakfast', icon: UtensilsCrossed },
  { name: 'Shawarma', category: 'shawarma', icon: Sandwich },
  { name: 'Fries', category: 'fries', icon: UtensilsCrossed },
  { name: 'Ice Cream', category: 'ice-cream', icon: IceCream },
  { name: 'Coffee', category: 'drinks', icon: Coffee },
  { name: 'Smoothies', category: 'drinks', icon: GlassWater },
] as const;

const HERO_IMG =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuDU7_bZ-gOTb5eYsLbX7iSCVbDIt5xvO53uAMa9UweA4A0JC6AEsbwfcD-kOjoKVxsz3c1y8wHt-yBLl-LZC-Cn8YTDLZEuVSRCaKsBGyfPF3fkUlpGug17YRZ8ciJ10jsqWcIUZBXEXL2zdF0YaQE_nzfjl51UI_vvCh2Evh2hjOaUo2o3GHHbAabBdn5YzD6edjQY-hMV_SGmpdzk3PB2O-44W-GP1ya_0AKRmGWx09uiyl-Y4sk7qTa3gICG_aKnAz_JOewYfs8';

export const Home = () => {
  const menuItems = useMenuItems();
  const navigate = useNavigate();
  const { addToCart, selectedStore } = useApp();

  const featuredItems = menuItems.filter((item) => item.popular).slice(0, 6);

  const handleAddToCart = (item: MenuItem) => {
    addToCart({ ...item, quantity: 1 } satisfies CartItem);
  };

  return (
    <div className="bg-surface font-sans text-on-surface">
      {/* Location strip — matches stitch home */}
      <div className="z-40 bg-surface-container-low py-3">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-3 px-4 md:justify-start md:px-6">
          <MapPin className="size-4 shrink-0 text-primary" aria-hidden />
          <p className="text-sm font-medium text-muted-foreground">Delivering to:</p>
          <button
            type="button"
            onClick={() => navigate('/location')}
            className="group inline-flex items-center gap-1 text-sm font-bold text-on-surface"
          >
            {selectedStore ? selectedStore.name : 'Select your nearest BKC branch'}
            <ChevronDown className="size-4 transition-transform group-hover:translate-y-0.5" aria-hidden />
          </button>
        </div>
      </div>

      {/* Hero */}
      <section className="relative overflow-hidden bg-surface py-10 md:py-20">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 md:px-6 lg:grid-cols-2 lg:gap-12">
          <div className="z-10 text-center lg:text-left">
            <span className="mb-4 inline-block rounded-full bg-tertiary-fixed px-4 py-1.5 text-xs font-bold tracking-widest text-on-tertiary-fixed">
              EST. 2024
            </span>
            <h1 className="font-headline text-4xl font-extrabold leading-[1.1] tracking-tight text-on-surface sm:text-5xl md:text-6xl lg:text-7xl">
              Your favorite breakfast &amp; <span className="text-primary italic">fast food</span>, delivered fresh.
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-lg text-muted-foreground lg:mx-0">
              From sunrise wraps to late-night shawarma cravings, Big Kiel&apos;s Chaw brings the culinary canvas to
              your doorstep.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row lg:justify-start">
              <button
                type="button"
                onClick={() => navigate('/menu')}
                className="bkc-hero-gradient rounded-full px-10 py-4 text-lg font-bold text-primary-foreground shadow-xl shadow-primary/30 transition-transform hover:scale-[1.02] active:scale-95"
              >
                Order now
              </button>
              <button
                type="button"
                onClick={() => navigate('/menu')}
                className="rounded-full bg-surface-container-high px-10 py-4 text-lg font-bold text-on-surface transition-colors hover:bg-surface-container-highest dark:bg-zinc-800 dark:hover:bg-zinc-700"
              >
                View menu
              </button>
            </div>
          </div>
          <div className="relative">
            <div className="absolute -right-12 -top-12 size-64 rounded-full bg-primary-fixed opacity-30 blur-3xl" />
            <div className="absolute -bottom-12 -left-12 size-80 rounded-full bg-tertiary-fixed-dim opacity-20 blur-3xl" />
            <div className="relative z-10 flex flex-col items-center">
              <ImageWithFallback
                src={HERO_IMG}
                alt="BKC signature shawarma"
                className="w-full max-w-lg -rotate-2 rounded-3xl shadow-2xl transition-transform duration-500 hover:rotate-0"
              />
              <div className="absolute -bottom-2 right-0 max-w-xs rounded-2xl border border-white/20 bg-surface-container-lowest/85 p-5 shadow-xl backdrop-blur-md dark:border-zinc-700/50 dark:bg-zinc-900/85 md:-right-6 md:bottom-8">
                <div className="flex items-center gap-4">
                  <ImageWithFallback
                    src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=200&q=80"
                    alt="Coffee"
                    className="size-16 rounded-xl object-cover"
                  />
                  <div>
                    <p className="font-headline font-bold text-on-surface dark:text-zinc-100">Signature brew</p>
                    <p className="text-xs text-muted-foreground">The perfect companion to your morning wrap.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="bg-surface-container-low py-14 md:py-20">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="mb-10 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="mb-2 block text-xs font-bold uppercase tracking-widest text-primary">The selection</span>
              <h2 className="font-headline text-3xl font-extrabold text-on-surface md:text-4xl">Browse by category</h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/menu')}
              className="inline-flex items-center gap-2 font-bold text-primary transition-all hover:gap-3"
            >
              Full menu
              <ArrowRight className="size-4" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6 lg:gap-6">
            {categoryTiles.map(({ name, category, icon: Icon }) => (
              <button
                key={name}
                type="button"
                onClick={() => navigate(`/menu?category=${category}`)}
                className="group flex flex-col items-center rounded-3xl bg-surface-container-lowest p-6 text-center shadow-sm transition-all duration-300 hover:bg-primary dark:bg-zinc-900 dark:hover:bg-primary"
              >
                <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-primary-fixed transition-colors group-hover:bg-white/20 dark:bg-primary-fixed/80">
                  <Icon className="size-8 text-primary transition-colors group-hover:text-white" />
                </div>
                <span className="font-headline font-bold text-on-surface transition-colors group-hover:text-white dark:text-zinc-100">
                  {name}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Featured */}
      <section className="bg-surface py-14 md:py-20">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="mb-12 text-center">
            <h2 className="font-headline text-3xl font-extrabold text-on-surface md:text-4xl">Popular this week</h2>
            <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
              Crowd favorites that keep our grills sizzling and coffee machines humming.
            </p>
          </div>
          {featuredItems.length === 0 ? (
            <p className="text-center text-muted-foreground">
              Popular picks will appear here once the menu is published in Firebase.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {featuredItems.map((item) => (
                <ProductCard
                  key={item.id}
                  item={item}
                  onAddToCart={handleAddToCart}
                  onViewDetails={(i) => navigate(`/product/${i.id}`)}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Testimonials */}
      <section className="relative overflow-hidden bg-surface-container-low py-14 md:py-20">
        <Quote
          className="pointer-events-none absolute right-4 top-0 size-28 text-on-surface/10 md:size-32"
          aria-hidden
        />
        <div className="relative mx-auto max-w-7xl px-4 md:px-6">
          <div className="mb-10 max-w-3xl">
            <h2 className="font-headline text-3xl font-extrabold text-on-surface md:text-4xl">The Chaw community</h2>
            <p className="mt-3 text-muted-foreground">Real talk from real fans of the Big Kiel&apos;s lifestyle.</p>
          </div>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            {testimonials.slice(0, 2).map((t) => (
              <div
                key={t.id}
                className="rounded-[32px] bg-surface-container-lowest p-8 shadow-sm dark:bg-zinc-900 md:p-10"
              >
                <div className="mb-6 flex gap-0.5">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="size-5 fill-tertiary-fixed-dim text-tertiary-fixed-dim" />
                  ))}
                </div>
                <p className="mb-8 text-lg italic leading-relaxed text-on-surface dark:text-zinc-100">
                  &ldquo;{t.comment}&rdquo;
                </p>
                <div className="flex items-center gap-4">
                  <div className="flex size-12 items-center justify-center rounded-full bg-primary-fixed font-bold text-primary">
                    {t.name
                      .split(' ')
                      .map((p) => p[0])
                      .join('')
                      .slice(0, 2)}
                  </div>
                  <div>
                    <p className="font-bold text-on-surface dark:text-zinc-100">{t.name}</p>
                    <p className="text-xs uppercase tracking-widest text-muted-foreground">Verified customer</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bkc-hero-gradient py-14 text-primary-foreground md:py-16">
        <div className="mx-auto max-w-4xl px-4 text-center md:px-6">
          <h2 className="font-headline text-3xl font-extrabold md:text-4xl">Ready to order?</h2>
          <p className="mt-3 text-lg text-white/90">Get your favorites delivered hot and fresh.</p>
          <button
            type="button"
            onClick={() => navigate('/menu')}
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-8 py-4 font-bold text-primary shadow-lg transition-colors hover:bg-surface-container-low"
          >
            Browse menu
            <ArrowRight className="size-5" />
          </button>
        </div>
      </section>
    </div>
  );
};
