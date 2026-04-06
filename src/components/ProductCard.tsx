import type { MenuItem } from '../types';
import { ShoppingCart, Sparkles } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface ProductCardProps {
  item: MenuItem;
  onAddToCart: (item: MenuItem) => void;
  onViewDetails: (item: MenuItem) => void;
}

export const ProductCard = ({ item, onAddToCart, onViewDetails }: ProductCardProps) => {
  const canOrder = item.available;

  return (
    <article className="group overflow-hidden rounded-3xl bg-surface-container-lowest shadow-sm transition-all duration-300 hover:shadow-xl dark:bg-zinc-900">
      <button
        type="button"
        className="relative block h-56 w-full overflow-hidden text-left md:h-64"
        onClick={() => onViewDetails(item)}
      >
        <ImageWithFallback
          src={item.image}
          alt={item.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        {item.popular && (
          <span className="absolute left-4 top-4 inline-flex items-center gap-1 rounded-full bg-tertiary-fixed px-3 py-1 text-xs font-bold uppercase tracking-wider text-on-tertiary-fixed">
            <Sparkles className="size-3" />
            Popular
          </span>
        )}
        {!canOrder && (
          <span className="absolute right-4 top-4 rounded-full bg-zinc-900/85 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white backdrop-blur">
            Unavailable
          </span>
        )}
      </button>
      <div className="p-6 sm:p-8">
        <div className="mb-4 flex items-start justify-between gap-3">
          <h3 className="font-headline text-lg font-bold text-on-surface dark:text-zinc-100">{item.name}</h3>
          <span className="shrink-0 font-headline font-bold text-primary">₦{item.price.toLocaleString()}</span>
        </div>
        <p className="mb-6 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{item.description}</p>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={!canOrder}
            onClick={() => canOrder && onAddToCart(item)}
            title={!canOrder ? 'Unavailable at this location' : undefined}
            className="inline-flex flex-1 min-w-[8rem] items-center justify-center gap-2 rounded-full bg-surface-container-high py-3 text-sm font-bold text-on-surface transition-all hover:bg-primary hover:text-white disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-primary"
          >
            <ShoppingCart className="size-4" />
            {canOrder ? 'Add to cart' : 'Unavailable'}
          </button>
          <button
            type="button"
            onClick={() => onViewDetails(item)}
            className="rounded-full border border-outline-variant/40 px-4 py-3 text-sm font-semibold text-on-surface transition-colors hover:bg-surface-container-low dark:border-zinc-700 dark:text-zinc-200"
          >
            Details
          </button>
        </div>
      </div>
    </article>
  );
};
