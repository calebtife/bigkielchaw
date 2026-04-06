import { RequireAuth } from '@/components/RequireAuth';
import { RequireStaff } from '@/components/RequireStaff';
import { AdminLayout } from '@/pages/admin/AdminLayout';

export function AdminEntry() {
  return (
    <RequireAuth>
      <RequireStaff>
        <AdminLayout />
      </RequireStaff>
    </RequireAuth>
  );
}
