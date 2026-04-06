import { useMemo, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { Plus, Pencil, Search, Trash2 } from 'lucide-react';
import { useAuthRole } from '@/hooks/useAuthRole';
import { useMenuCatalog } from '@/hooks/useMenuItems';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { getDb, isFirebaseConfigured } from '@/lib/firebase';
import { getUserFacingError } from '@/lib/firebaseAuthErrors';
import type { MenuItem } from '@/types';
import { toast } from 'sonner';
import { Navigate } from 'react-router';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { MenuItemEditor } from '@/components/admin/MenuItemEditor';
import { MENU_CATEGORIES, categoryLabel } from '@/components/admin/menuCategories';
import { ImageWithFallback } from '@/components/figma/ImageWithFallback';
import { cn } from '@/components/ui/utils';

export function AdminMenuPage() {
  const { isSuperAdmin } = useAuthRole();
  const items = useMenuCatalog();
  const isLg = useMediaQuery('(min-width: 1024px)');
  const [editing, setEditing] = useState<MenuItem | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | MenuItem['category']>('all');

  const editorOpen = creating || editing !== null;

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      const matchCat = categoryFilter === 'all' || item.category === categoryFilter;
      return matchSearch && matchCat;
    });
  }, [items, search, categoryFilter]);

  const closeEditor = () => {
    setCreating(false);
    setEditing(null);
  };

  if (!isSuperAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const saveItem = async (form: Partial<MenuItem> & { name: string; price: number }) => {
    if (!isFirebaseConfigured()) {
      toast.error('Firebase not configured');
      return;
    }
    const db = getDb();
    const payload = {
      name: form.name,
      description: form.description ?? '',
      price: Number(form.price),
      category: form.category ?? 'shawarma',
      image: form.image ?? '',
      popular: Boolean(form.popular),
      available: form.available !== false,
      addonOptions: form.addonOptions ?? [],
      updatedAt: serverTimestamp(),
    };
    try {
      if (editing) {
        await updateDoc(doc(db, 'menuItems', editing.id), payload);
        toast.success('Item updated');
      } else {
        await addDoc(collection(db, 'menuItems'), {
          ...payload,
          createdAt: serverTimestamp(),
        });
        toast.success('Item added to catalog');
      }
      closeEditor();
    } catch (e) {
      toast.error(getUserFacingError(e));
    }
  };

  const confirmRemove = async () => {
    const id = deleteTargetId;
    if (!id) return;
    if (!isFirebaseConfigured()) return;
    try {
      await deleteDoc(doc(getDb(), 'menuItems', id));
      toast.success('Item removed');
      setDeleteTargetId(null);
    } catch (e) {
      toast.error(getUserFacingError(e));
    }
  };

  const editor = (
    <MenuItemEditor
      key={editing?.id ?? 'new'}
      initial={editing ?? undefined}
      onSave={saveItem}
      onCancel={closeEditor}
      variant={isLg ? 'panel' : 'plain'}
    />
  );

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Menu catalog"
        description="Create and edit items, prices, and photos. Changes apply to all branches; use Availability to hide items per store."
        action={
          <button
            type="button"
            onClick={() => {
              setCreating(true);
              setEditing(null);
            }}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-md transition-transform active:scale-[0.98] sm:w-auto"
          >
            <Plus className="size-5 shrink-0" />
            New item
          </button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or description…"
            className="min-h-11 w-full rounded-full border border-outline-variant/40 bg-surface py-2.5 pl-10 pr-4 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-zinc-700"
          />
        </div>
        <p className="text-xs text-muted-foreground sm:text-right">
          {filtered.length} of {items.length} items
        </p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <button
          type="button"
          onClick={() => setCategoryFilter('all')}
          className={cn(
            'shrink-0 rounded-full px-4 py-2 text-sm font-bold transition-colors',
            categoryFilter === 'all'
              ? 'bg-primary text-primary-foreground'
              : 'bg-surface-container-high text-muted-foreground hover:bg-surface-container-highest dark:bg-zinc-800'
          )}
        >
          All
        </button>
        {MENU_CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategoryFilter(c)}
            className={cn(
              'shrink-0 rounded-full px-4 py-2 text-sm font-bold capitalize transition-colors',
              categoryFilter === c
                ? 'bg-primary text-primary-foreground'
                : 'bg-surface-container-high text-muted-foreground hover:bg-surface-container-highest dark:bg-zinc-800'
            )}
          >
            {categoryLabel(c)}
          </button>
        ))}
      </div>

      {isLg && editorOpen && <div className="transition-opacity duration-200">{editor}</div>}

      {!isLg && (
        <Sheet
          open={editorOpen}
          onOpenChange={(open) => {
            if (!open) closeEditor();
          }}
        >
          <SheetContent side="bottom" className="max-h-[92vh] overflow-y-auto rounded-t-2xl px-4 pb-8 pt-2">
            <SheetHeader className="sr-only">
              <SheetTitle>{editing ? 'Edit item' : 'New item'}</SheetTitle>
              <SheetDescription>Menu item details</SheetDescription>
            </SheetHeader>
            {editor}
          </SheetContent>
        </Sheet>
      )}

      {/* Desktop table */}
      <div className="hidden overflow-x-auto rounded-2xl border border-outline-variant/20 md:block dark:border-zinc-800">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-surface-container-low dark:bg-zinc-900">
            <tr>
              <th className="p-3 font-bold">Item</th>
              <th className="p-3 font-bold">Category</th>
              <th className="p-3 font-bold">Price</th>
              <th className="p-3 font-bold">Status</th>
              <th className="w-28 p-3 font-bold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-muted-foreground">
                  No items match. Clear search or add your first dish.
                </td>
              </tr>
            ) : (
              filtered.map((item) => (
                <tr key={item.id} className="border-t border-outline-variant/15 dark:border-zinc-800">
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <div className="size-11 shrink-0 overflow-hidden rounded-lg bg-muted">
                        <ImageWithFallback src={item.image} alt="" className="size-full object-cover" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-foreground">{item.name}</p>
                        <p className="line-clamp-1 text-xs text-muted-foreground">{item.description}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-3 capitalize text-muted-foreground">{categoryLabel(item.category)}</td>
                  <td className="p-3 font-medium tabular-nums">₦{item.price.toLocaleString()}</td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {item.popular && <span className="mr-2 rounded-full bg-primary/15 px-2 py-0.5 font-bold text-primary">Popular</span>}
                    {!item.available && <span className="text-destructive">Hidden</span>}
                    {item.available && <span className="text-green-700 dark:text-green-400">Live</span>}
                  </td>
                  <td className="p-3">
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditing(item);
                          setCreating(false);
                        }}
                        className="rounded-lg p-2.5 hover:bg-surface-container-high"
                        aria-label="Edit"
                      >
                        <Pencil className="size-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTargetId(item.id)}
                        className="rounded-lg p-2.5 text-destructive hover:bg-destructive/10"
                        aria-label="Delete"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <ul className="space-y-3 md:hidden">
        {filtered.length === 0 ? (
          <li className="rounded-2xl border border-dashed border-outline-variant/40 p-8 text-center text-sm text-muted-foreground">
            No items match. Clear search or add your first dish.
          </li>
        ) : (
          filtered.map((item) => (
            <li
              key={item.id}
              className="flex gap-3 rounded-2xl border border-outline-variant/20 bg-surface-container-lowest p-3 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="size-20 shrink-0 overflow-hidden rounded-xl bg-muted">
                <ImageWithFallback src={item.image} alt="" className="size-full object-cover" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-headline font-bold leading-tight">{item.name}</p>
                <p className="mt-0.5 text-xs capitalize text-muted-foreground">{categoryLabel(item.category)}</p>
                <p className="mt-1 font-bold tabular-nums text-primary">₦{item.price.toLocaleString()}</p>
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(item);
                      setCreating(false);
                    }}
                    className="rounded-full bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTargetId(item.id)}
                    className="rounded-full border border-destructive/30 px-3 py-1.5 text-xs font-bold text-destructive"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </li>
          ))
        )}
      </ul>

      <AlertDialog open={deleteTargetId !== null} onOpenChange={(open) => !open && setDeleteTargetId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this menu item?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes it from the catalog for all locations. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmRemove}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
