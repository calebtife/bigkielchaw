import { useState } from 'react';
import { ImageIcon, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import type { MenuItem, MenuItemAddon } from '@/types';
import { ImageWithFallback } from '@/components/figma/ImageWithFallback';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/components/ui/utils';
import { MENU_CATEGORIES, categoryLabel } from '@/components/admin/menuCategories';

interface MenuItemEditorProps {
  initial?: MenuItem;
  onSave: (form: Partial<MenuItem> & { name: string; price: number }) => void;
  onCancel: () => void;
  variant?: 'panel' | 'plain';
}

export function MenuItemEditor({ initial, onSave, onCancel, variant = 'panel' }: MenuItemEditorProps) {
  const [name, setName] = useState(initial?.name ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [price, setPrice] = useState(String(initial?.price ?? ''));
  const [category, setCategory] = useState<MenuItem['category']>(initial?.category ?? 'shawarma');
  const [image, setImage] = useState(initial?.image ?? '');
  const [popular, setPopular] = useState(initial?.popular ?? false);
  const [available, setAvailable] = useState(initial?.available ?? true);
  const [addonOptions, setAddonOptions] = useState<MenuItemAddon[]>(() =>
    initial?.addonOptions?.length ? [...initial.addonOptions] : []
  );

  const addAddonRow = () => {
    setAddonOptions((prev) => [
      ...prev,
      { id: crypto.randomUUID(), name: '', price: 0 },
    ]);
  };

  const updateAddon = (id: string, patch: Partial<Pick<MenuItemAddon, 'name' | 'price'>>) => {
    setAddonOptions((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...patch } : a))
    );
  };

  const removeAddon = (id: string) => {
    setAddonOptions((prev) => prev.filter((a) => a.id !== id));
  };

  const handleSave = () => {
    const n = name.trim();
    if (!n) {
      toast.error('Enter a name for this item');
      return;
    }
    const p = Number(price);
    if (!Number.isFinite(p) || p < 0) {
      toast.error('Enter a valid price in Naira');
      return;
    }
    const cleanedAddons = addonOptions
      .map((a) => ({
        id: a.id,
        name: a.name.trim(),
        price: Number(a.price),
      }))
      .filter((a) => a.name.length > 0)
      .map((a) => ({
        ...a,
        price: Number.isFinite(a.price) && a.price >= 0 ? a.price : 0,
      }));

    onSave({
      name: n,
      description,
      price: p,
      category,
      image: image.trim(),
      popular,
      available,
      addonOptions: cleanedAddons,
    });
  };

  const shell = variant === 'panel' ? 'rounded-2xl border border-primary/25 bg-surface-container-lowest p-5 shadow-sm dark:border-zinc-700 dark:bg-zinc-900' : '';

  return (
    <div className={cn('space-y-5', shell)}>
      <div className="flex items-start justify-between gap-3">
        <h2 className="font-headline text-lg font-bold">{initial ? 'Edit menu item' : 'New menu item'}</h2>
        <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary">
          {initial ? 'Update' : 'Create'}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="sm:col-span-2">
          <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-muted-foreground">Name *</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Chicken Shawarma Wrap"
            className="min-h-11 w-full rounded-xl border border-outline-variant/40 bg-surface px-3 py-2.5 text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-zinc-600"
          />
        </label>

        <label className="sm:col-span-2">
          <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-muted-foreground">
            Description
          </span>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            placeholder="Short line for the menu card and product page"
            className="w-full resize-y rounded-xl border border-outline-variant/40 bg-surface px-3 py-2.5 text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-zinc-600"
          />
        </label>

        <label>
          <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-muted-foreground">
            Price (₦) *
          </span>
          <input
            type="number"
            inputMode="decimal"
            min={0}
            step={50}
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="2500"
            className="min-h-11 w-full rounded-xl border border-outline-variant/40 bg-surface px-3 py-2.5 text-base tabular-nums focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-zinc-600"
          />
        </label>

        <label>
          <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-muted-foreground">
            Category
          </span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as MenuItem['category'])}
            className="min-h-11 w-full rounded-xl border border-outline-variant/40 bg-surface px-3 py-2.5 text-base focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-zinc-600"
          >
            {MENU_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {categoryLabel(c)}
              </option>
            ))}
          </select>
        </label>

        <div className="sm:col-span-2">
          <div className="mb-2 flex flex-wrap items-end justify-between gap-2">
            <span className="block text-xs font-bold uppercase tracking-wide text-muted-foreground">
              Sides &amp; add-ons
            </span>
            <button
              type="button"
              onClick={addAddonRow}
              className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/5 px-3 py-1.5 text-xs font-bold text-primary hover:bg-primary/10"
            >
              <Plus className="size-3.5" />
              Add option
            </button>
          </div>
          <p className="mb-3 text-xs text-muted-foreground">
            Optional extras customers can tick on the product page (each price is added to the base).
          </p>
          {addonOptions.length === 0 ? (
            <p className="rounded-xl border border-dashed border-outline-variant/40 bg-surface-container-low px-4 py-6 text-center text-sm text-muted-foreground dark:border-zinc-700">
              No add-ons yet. Use &quot;Add option&quot; for extra cheese, drinks, sides, etc.
            </p>
          ) : (
            <ul className="space-y-2">
              {addonOptions.map((a) => (
                <li
                  key={a.id}
                  className="flex flex-col gap-2 rounded-xl border border-outline-variant/30 bg-surface-container-low p-3 sm:flex-row sm:items-end sm:gap-3 dark:border-zinc-700"
                >
                  <label className="min-w-0 flex-1">
                    <span className="mb-1 block text-[10px] font-bold uppercase text-muted-foreground">
                      Label
                    </span>
                    <input
                      value={a.name}
                      onChange={(e) => updateAddon(a.id, { name: e.target.value })}
                      placeholder="e.g. Extra cheese"
                      className="min-h-10 w-full rounded-lg border border-outline-variant/40 bg-surface px-3 py-2 text-sm dark:border-zinc-600"
                    />
                  </label>
                  <label className="w-full sm:w-32">
                    <span className="mb-1 block text-[10px] font-bold uppercase text-muted-foreground">
                      Price (₦)
                    </span>
                    <input
                      type="number"
                      inputMode="decimal"
                      min={0}
                      step={50}
                      value={a.price}
                      onChange={(e) =>
                        updateAddon(a.id, { price: Number(e.target.value) || 0 })
                      }
                      placeholder="0"
                      className="min-h-10 w-full rounded-lg border border-outline-variant/40 bg-surface px-3 py-2 text-sm tabular-nums dark:border-zinc-600"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => removeAddon(a.id)}
                    className="flex shrink-0 items-center justify-center rounded-lg p-2.5 text-destructive hover:bg-destructive/10 sm:mb-0.5"
                    aria-label="Remove add-on"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="sm:col-span-2">
          <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-muted-foreground">
            Image URL
          </span>
          <input
            value={image}
            onChange={(e) => setImage(e.target.value)}
            placeholder="https://…"
            className="min-h-11 w-full rounded-xl border border-outline-variant/40 bg-surface px-3 py-2.5 text-base focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-zinc-600"
          />
          <div className="mt-3 flex gap-4 rounded-xl border border-dashed border-outline-variant/50 bg-surface-container-low p-3 dark:border-zinc-700">
            <div className="relative size-24 shrink-0 overflow-hidden rounded-lg bg-muted">
              {image.trim() ? (
                <ImageWithFallback src={image.trim()} alt="" className="size-full object-cover" />
              ) : (
                <div className="flex size-full flex-col items-center justify-center gap-1 text-muted-foreground">
                  <ImageIcon className="size-8 opacity-50" />
                  <span className="text-[10px] font-medium">Preview</span>
                </div>
              )}
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Use a square or landscape image URL. Customers see this on the menu and checkout.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center">
          <label className="flex min-h-11 cursor-pointer items-center gap-3" htmlFor="menu-pop">
            <Checkbox checked={popular} onCheckedChange={(c) => setPopular(c === true)} id="menu-pop" />
            <span className="text-sm font-medium">Mark as popular (featured on home)</span>
          </label>
          <label className="flex min-h-11 cursor-pointer items-center gap-3" htmlFor="menu-avail">
            <Checkbox checked={available} onCheckedChange={(c) => setAvailable(c === true)} id="menu-avail" />
            <span className="text-sm font-medium">Globally available (uncheck to hide everywhere)</span>
          </label>
        </div>
      </div>

      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="min-h-11 rounded-full border border-outline-variant/50 px-6 py-2.5 text-sm font-bold text-foreground hover:bg-surface-container-high"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleSave}
          className="min-h-11 rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-primary-foreground shadow-md hover:opacity-95 active:scale-[0.99]"
        >
          {initial ? 'Save changes' : 'Add to catalog'}
        </button>
      </div>
    </div>
  );
}
