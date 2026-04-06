import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { ArrowLeft, LogOut, Mail, User, Phone, MapPin, Lock } from 'lucide-react';
import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  updatePassword,
} from 'firebase/auth';
import { doc, updateDoc } from 'firebase/firestore';
import { useAuth } from '@/context/AuthContext';
import { getDb, isFirebaseConfigured } from '@/lib/firebase';
import { toast } from 'sonner';
import { isValidNigerianPhoneLocal, normalizeNigerianPhone } from '@/lib/phone';
import { getUserFacingError } from '@/lib/firebaseAuthErrors';

export const Settings = () => {
  const { user, signOut, firebaseUser } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [addresses, setAddresses] = useState<string[]>(user?.savedAddresses ?? []);
  const [newAddr, setNewAddr] = useState('');
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setName(user.name);
    setPhone(user.phone ?? '');
    setAddresses(user.savedAddresses ?? []);
  }, [user]);

  if (!user) {
    return null;
  }

  const saveProfile = async () => {
    if (!isFirebaseConfigured() || !firebaseUser) {
      toast.error('Firebase is not configured');
      return;
    }
    const p = phone.trim();
    if (p && !isValidNigerianPhoneLocal(p)) {
      toast.error('Enter a valid Nigerian phone number (11 digits, e.g. 08012345678)');
      return;
    }
    setSaving(true);
    try {
      await updateDoc(doc(getDb(), 'users', user.id), {
        name: name.trim(),
        phone: p ? normalizeNigerianPhone(p) : null,
        savedAddresses: addresses,
      });
      toast.success('Profile saved');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not save');
    } finally {
      setSaving(false);
    }
  };

  const addAddress = () => {
    const t = newAddr.trim();
    if (!t) return;
    setAddresses([...addresses, t]);
    setNewAddr('');
  };

  const removeAddress = (i: number) => {
    setAddresses(addresses.filter((_, idx) => idx !== i));
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser?.email) return;
    if (newPw.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    if (newPw !== confirmPw) {
      toast.error('New passwords do not match');
      return;
    }
    setSaving(true);
    try {
      const cred = EmailAuthProvider.credential(firebaseUser.email, currentPw);
      await reauthenticateWithCredential(firebaseUser, cred);
      await updatePassword(firebaseUser, newPw);
      setCurrentPw('');
      setNewPw('');
      setConfirmPw('');
      toast.success('Password updated');
    } catch (err) {
      toast.error(getUserFacingError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut();
      toast.success('Signed out');
    } catch (e) {
      toast.error(getUserFacingError(e));
    }
  };

  return (
    <div className="min-h-screen bg-surface pb-24 text-on-surface md:pb-10">
      <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
        <Link
          to="/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary"
        >
          <ArrowLeft className="size-4" />
          Back to account
        </Link>

        <h1 className="font-headline text-3xl font-extrabold">Settings</h1>
        <p className="mt-1 text-muted-foreground">Manage your profile and security.</p>

        <section className="mt-10 rounded-3xl border border-outline-variant/20 bg-surface-container-lowest p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="font-headline text-lg font-bold">Profile</h2>
          <div className="mt-4 space-y-4">
            <div>
              <label className="text-sm font-semibold" htmlFor="name">
                Name
              </label>
              <div className="relative mt-1">
                <User className="absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-outline-variant/30 bg-surface-container-low py-3 pl-10 pr-4 dark:border-zinc-700 dark:bg-zinc-950"
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-semibold">Email</label>
              <div className="relative mt-1">
                <Mail className="absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
                <input
                  readOnly
                  value={user.email}
                  className="w-full cursor-not-allowed rounded-xl border border-outline-variant/30 bg-muted/50 py-3 pl-10 pr-4 text-muted-foreground"
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-semibold" htmlFor="phone">
                Phone
              </label>
              <div className="relative mt-1">
                <Phone className="absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="08012345678"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  className="w-full rounded-xl border border-outline-variant/30 bg-surface-container-low py-3 pl-10 pr-4 dark:border-zinc-700 dark:bg-zinc-950"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={saveProfile}
              disabled={saving}
              className="rounded-full bg-primary px-6 py-2.5 font-bold text-primary-foreground disabled:opacity-50"
            >
              Save profile
            </button>
          </div>
        </section>

        <section className="mt-8 rounded-3xl border border-outline-variant/20 bg-surface-container-lowest p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="font-headline flex items-center gap-2 text-lg font-bold">
            <MapPin className="size-5" />
            Saved addresses
          </h2>
          <ul className="mt-4 space-y-2">
            {addresses.map((a, i) => (
              <li
                key={`${i}-${a.slice(0, 20)}`}
                className="flex items-center justify-between gap-2 rounded-xl bg-surface-container-low px-4 py-3 text-sm dark:bg-zinc-950"
              >
                <span>{a}</span>
                <button
                  type="button"
                  onClick={() => removeAddress(i)}
                  className="text-primary text-xs font-bold"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex gap-2">
            <input
              value={newAddr}
              onChange={(e) => setNewAddr(e.target.value)}
              placeholder="Add an address"
              className="flex-1 rounded-xl border border-outline-variant/30 bg-surface-container-low px-4 py-2 dark:border-zinc-700 dark:bg-zinc-950"
            />
            <button
              type="button"
              onClick={addAddress}
              className="rounded-full border border-primary px-4 py-2 text-sm font-bold text-primary"
            >
              Add
            </button>
          </div>
          <button
            type="button"
            onClick={saveProfile}
            disabled={saving}
            className="mt-4 rounded-full bg-surface-container-high px-6 py-2 text-sm font-bold dark:bg-zinc-800"
          >
            Save addresses
          </button>
        </section>

        {firebaseUser?.providerData.some((p) => p.providerId === 'password') && (
          <section className="mt-8 rounded-3xl border border-outline-variant/20 bg-surface-container-lowest p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="font-headline flex items-center gap-2 text-lg font-bold">
              <Lock className="size-5" />
              Change password
            </h2>
            <form onSubmit={changePassword} className="mt-4 space-y-3">
              <input
                type="password"
                autoComplete="current-password"
                placeholder="Current password"
                value={currentPw}
                onChange={(e) => setCurrentPw(e.target.value)}
                className="w-full rounded-xl border border-outline-variant/30 bg-surface-container-low px-4 py-3 dark:border-zinc-700 dark:bg-zinc-950"
              />
              <input
                type="password"
                autoComplete="new-password"
                placeholder="New password"
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
                className="w-full rounded-xl border border-outline-variant/30 bg-surface-container-low px-4 py-3 dark:border-zinc-700 dark:bg-zinc-950"
              />
              <input
                type="password"
                autoComplete="new-password"
                placeholder="Confirm new password"
                value={confirmPw}
                onChange={(e) => setConfirmPw(e.target.value)}
                className="w-full rounded-xl border border-outline-variant/30 bg-surface-container-low px-4 py-3 dark:border-zinc-700 dark:bg-zinc-950"
              />
              <button
                type="submit"
                disabled={saving}
                className="rounded-full bg-primary px-6 py-2.5 font-bold text-primary-foreground disabled:opacity-50"
              >
                Update password
              </button>
            </form>
          </section>
        )}

        <section className="mt-8 rounded-3xl border border-outline-variant/20 p-6 dark:border-zinc-800">
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 font-bold text-primary"
          >
            <LogOut className="size-5" />
            Sign out
          </button>
        </section>
      </div>
    </div>
  );
};
