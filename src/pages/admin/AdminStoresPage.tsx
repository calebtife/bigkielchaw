import { useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react';
import { Navigate } from 'react-router';
import { useAuthRole } from '@/hooks/useAuthRole';
import { useStores } from '@/hooks/useStores';
import { getDb, isFirebaseConfigured } from '@/lib/firebase';
import type { Store } from '@/types';
import { toast } from 'sonner';
import { getUserFacingError } from '@/lib/firebaseAuthErrors';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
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

export function AdminStoresPage() {
  const { isSuperAdmin } = useAuthRole();
  const stores = useStores();
  const [editing, setEditing] = useState<Store | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  if (!isSuperAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const save = async (s: Omit<Store, 'id'> & { id?: string }) => {
    if (!isFirebaseConfigured()) return;
    const db = getDb();
    const payload = {
      name: s.name,
      address: s.address,
      distance: s.distance ?? null,
      isOpen: s.isOpen,
      hours: s.hours,
      lat: s.lat,
      lng: s.lng,
      updatedAt: serverTimestamp(),
    };
    try {
      if (s.id) {
        await updateDoc(doc(db, 'stores', s.id), payload);
        toast.success('Store updated');
      } else {
        await addDoc(collection(db, 'stores'), {
          ...payload,
          createdAt: serverTimestamp(),
        });
        toast.success('Store created');
      }
      setEditing(null);
      setCreating(false);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Save failed');
    }
  };

  const confirmRemove = async () => {
    const id = deleteTargetId;
    if (!id) return;
    if (!isFirebaseConfigured()) return;
    try {
      await deleteDoc(doc(getDb(), 'stores', id));
      toast.success('Store removed');
      setDeleteTargetId(null);
    } catch (e) {
      toast.error(getUserFacingError(e));
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Stores & branches"
        description="Customer-facing locations, hours, and map pins for “nearest branch”. Keep latitude/longitude accurate for delivery distance."
        action={
          <button
            type="button"
            onClick={() => {
              setCreating(true);
              setEditing(null);
            }}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-md sm:w-auto"
          >
            <Plus className="size-5 shrink-0" />
            Add store
          </button>
        }
      />

      <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4 text-sm text-foreground dark:border-primary/30 dark:bg-primary/10">
        <p className="font-semibold text-primary">Getting accurate coordinates</p>
        <p className="mt-1 text-muted-foreground">
          Open{' '}
          <a
            href="https://www.google.com/maps"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-bold text-primary underline-offset-2 hover:underline"
          >
            Google Maps
            <ExternalLink className="size-3.5" />
          </a>
          , search for your exact shop or landmark, right-click the pin → copy the first number as latitude, second as
          longitude (decimal degrees). KWASU Malete main gate area is roughly{' '}
          <span className="font-mono text-xs">8.721, 4.484</span> — adjust per outlet.
        </p>
      </div>

      {(creating || editing) && (
        <StoreForm
          initial={editing ?? undefined}
          onCancel={() => {
            setCreating(false);
            setEditing(null);
          }}
          onSave={save}
        />
      )}

      <div className="space-y-3">
        {stores.length === 0 && (
          <p className="rounded-2xl border border-dashed border-outline-variant/40 p-8 text-center text-sm text-muted-foreground">
            No stores yet. Add BKC Tarmac and BKC Safari here, or seed Firestore.
          </p>
        )}
        {stores.map((s) => (
          <div
            key={s.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-outline-variant/20 bg-surface-container-lowest p-4 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="min-w-0">
              <p className="font-headline font-bold">{s.name}</p>
              <p className="text-sm text-muted-foreground">{s.address}</p>
              <p className="text-xs text-muted-foreground">
                {s.isOpen ? 'Open' : 'Closed'} · {s.hours}
              </p>
              <p className="mt-1 font-mono text-[10px] text-muted-foreground">
                {s.lat.toFixed(5)}, {s.lng.toFixed(5)}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditing(s);
                  setCreating(false);
                }}
                className="rounded-lg p-2 hover:bg-surface-container-high"
                aria-label="Edit store"
              >
                <Pencil className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => setDeleteTargetId(s.id)}
                className="rounded-lg p-2 text-primary hover:bg-primary/10"
                aria-label="Delete store"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <AlertDialog open={deleteTargetId !== null} onOpenChange={(open) => !open && setDeleteTargetId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this store?</AlertDialogTitle>
            <AlertDialogDescription>
              Orders that reference this branch may still exist in history. This cannot be undone.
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

function StoreForm({
  initial,
  onCancel,
  onSave,
}: {
  initial?: Store;
  onCancel: () => void;
  onSave: (s: Omit<Store, 'id'> & { id?: string }) => void;
}) {
  const [name, setName] = useState(initial?.name ?? '');
  const [address, setAddress] = useState(initial?.address ?? '');
  const [hours, setHours] = useState(initial?.hours ?? '7:00 AM - 11:00 PM');
  const [lat, setLat] = useState(String(initial?.lat ?? ''));
  const [lng, setLng] = useState(String(initial?.lng ?? ''));
  const [isOpen, setIsOpen] = useState(initial?.isOpen ?? true);

  return (
    <div className="mt-6 rounded-2xl border border-primary/30 bg-surface-container-lowest p-6 dark:bg-zinc-900">
      <h2 className="font-headline text-lg font-bold">{initial ? 'Edit store' : 'New store'}</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="sm:col-span-2">
          <span className="text-xs font-bold uppercase text-muted-foreground">Name</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full rounded-xl border border-outline-variant/30 bg-surface px-3 py-2 dark:border-zinc-700"
          />
        </label>
        <label className="sm:col-span-2">
          <span className="text-xs font-bold uppercase text-muted-foreground">Address</span>
          <input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="mt-1 w-full rounded-xl border border-outline-variant/30 bg-surface px-3 py-2 dark:border-zinc-700"
          />
        </label>
        <label className="sm:col-span-2">
          <span className="text-xs font-bold uppercase text-muted-foreground">Hours</span>
          <input
            value={hours}
            onChange={(e) => setHours(e.target.value)}
            className="mt-1 w-full rounded-xl border border-outline-variant/30 bg-surface px-3 py-2 dark:border-zinc-700"
          />
        </label>
        <label>
          <span className="text-xs font-bold uppercase text-muted-foreground">Latitude</span>
          <input
            value={lat}
            onChange={(e) => setLat(e.target.value)}
            inputMode="decimal"
            placeholder="8.721"
            className="mt-1 w-full rounded-xl border border-outline-variant/30 bg-surface px-3 py-2 font-mono text-sm dark:border-zinc-700"
          />
        </label>
        <label>
          <span className="text-xs font-bold uppercase text-muted-foreground">Longitude</span>
          <input
            value={lng}
            onChange={(e) => setLng(e.target.value)}
            inputMode="decimal"
            placeholder="4.484"
            className="mt-1 w-full rounded-xl border border-outline-variant/30 bg-surface px-3 py-2 font-mono text-sm dark:border-zinc-700"
          />
        </label>
        <label className="flex items-center gap-2 sm:col-span-2">
          <input type="checkbox" checked={isOpen} onChange={(e) => setIsOpen(e.target.checked)} />
          <span className="text-sm font-medium">Open for orders</span>
        </label>
      </div>
      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={() =>
            onSave({
              id: initial?.id,
              name: name.trim(),
              address: address.trim(),
              hours: hours.trim(),
              lat: Number(lat) || 0,
              lng: Number(lng) || 0,
              isOpen,
            })
          }
          className="rounded-full bg-primary px-6 py-2 font-bold text-primary-foreground"
        >
          Save
        </button>
        <button type="button" onClick={onCancel} className="rounded-full border px-6 py-2 font-bold">
          Cancel
        </button>
      </div>
    </div>
  );
}
