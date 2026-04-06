import { useEffect, useState } from 'react';
import { collection, doc, onSnapshot, updateDoc } from 'firebase/firestore';
import { Navigate } from 'react-router';
import { useAuthRole } from '@/hooks/useAuthRole';
import { useStores } from '@/hooks/useStores';
import { getDb, isFirebaseConfigured } from '@/lib/firebase';
import type { UserRole } from '@/types';
import { toast } from 'sonner';
import { getUserFacingError } from '@/lib/firebaseAuthErrors';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';

type UserRow = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  managedStoreIds: string[];
};

export function AdminUsersPage() {
  const { isSuperAdmin } = useAuthRole();
  const stores = useStores();
  const [rows, setRows] = useState<UserRow[]>([]);

  useEffect(() => {
    if (!isSuperAdmin || !isFirebaseConfigured()) {
      return;
    }
    const db = getDb();
    const unsub = onSnapshot(
      collection(db, 'users'),
      (snap) => {
        setRows(
          snap.docs.map((d) => {
            const x = d.data() as Record<string, unknown>;
            return {
              id: d.id,
              name: String(x.name ?? ''),
              email: String(x.email ?? ''),
              role: (x.role as UserRole) ?? 'customer',
              managedStoreIds: Array.isArray(x.managedStoreIds)
                ? (x.managedStoreIds as string[])
                : [],
            };
          })
        );
      },
      () => setRows([])
    );
    return () => unsub();
  }, [isSuperAdmin]);

  const save = async (r: UserRow) => {
    if (!isFirebaseConfigured()) return;
    try {
      await updateDoc(doc(getDb(), 'users', r.id), {
        role: r.role,
        managedStoreIds: r.role === 'store_admin' ? r.managedStoreIds : [],
      });
      toast.success('User updated');
    } catch (e) {
      toast.error(getUserFacingError(e));
    }
  };

  if (!isSuperAdmin) {
    return <Navigate to="/admin" replace />;
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Users & roles"
        description={
          <>
            Assign store admins per branch. Full admin access is controlled by the{' '}
            <code className="rounded bg-muted px-1 py-0.5 text-xs">superAdminAllowlist</code> collection in Firebase
            Console.
          </>
        }
      />

      <div className="overflow-x-auto rounded-2xl border border-outline-variant/20 dark:border-zinc-800">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-surface-container-low dark:bg-zinc-900">
            <tr>
              <th className="p-3 font-bold">Name</th>
              <th className="p-3 font-bold">Email</th>
              <th className="p-3 font-bold">App role</th>
              <th className="p-3 font-bold">Stores (store admin)</th>
              <th className="p-3 font-bold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <UserRowEditor
                key={r.id}
                row={r}
                stores={stores}
                onSave={save}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function UserRowEditor({
  row,
  stores,
  onSave,
}: {
  row: UserRow;
  stores: { id: string; name: string }[];
  onSave: (r: UserRow) => void;
}) {
  const [role, setRole] = useState<UserRole>(row.role);
  const [managed, setManaged] = useState<string[]>(row.managedStoreIds);

  const toggleStore = (id: string) => {
    setManaged((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <tr className="border-t border-outline-variant/15 dark:border-zinc-800">
      <td className="p-3">{row.name}</td>
      <td className="p-3 text-muted-foreground">{row.email}</td>
      <td className="p-3">
        <select
          value={role}
          onChange={(e) => setRole(e.target.value as UserRole)}
          className="rounded-lg border border-outline-variant/30 bg-surface px-2 py-1 dark:border-zinc-700"
        >
          <option value="customer">customer</option>
          <option value="store_admin">store_admin</option>
        </select>
      </td>
      <td className="p-3">
        {role === 'store_admin' ? (
          <div className="flex flex-wrap gap-2">
            {stores.map((s) => (
              <label key={s.id} className="flex items-center gap-1 text-xs">
                <input
                  type="checkbox"
                  checked={managed.includes(s.id)}
                  onChange={() => toggleStore(s.id)}
                />
                {s.name}
              </label>
            ))}
          </div>
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        )}
      </td>
      <td className="p-3">
        <button
          type="button"
          onClick={() => onSave({ ...row, role, managedStoreIds: managed })}
          className="rounded-full bg-primary px-4 py-1.5 text-xs font-bold text-primary-foreground"
        >
          Save
        </button>
      </td>
    </tr>
  );
}
