import { useState } from 'react';
import { useNavigate, useSearchParams, Link, Navigate } from 'react-router';
import { Mail, Lock, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getFirebaseAuth, isFirebaseConfigured } from '@/lib/firebase';
import { getDefaultPostLoginPath } from '@/lib/postLoginRedirect';
import { toast } from 'sonner';
import { getUserFacingError } from '@/lib/firebaseAuthErrors';

export const Login = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { signIn, signInWithGoogle, loading, authInitError, user } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [tab, setTab] = useState<'login' | 'signup'>('login');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please enter email and password');
      return;
    }
    try {
      await signIn(email, password);
      toast.success('Welcome back!', { duration: 3500 });
      const redirect = searchParams.get('redirect');
      const uid = isFirebaseConfigured() ? getFirebaseAuth().currentUser?.uid : undefined;
      const fallback = uid ? await getDefaultPostLoginPath(uid) : '/menu';
      window.setTimeout(() => {
        navigate(redirect || fallback);
      }, 250);
    } catch (err) {
      toast.error(getUserFacingError(err));
    }
  };

  const handleGoogle = async () => {
    try {
      await signInWithGoogle();
      toast.success('Welcome!', { duration: 3500 });
      const redirect = searchParams.get('redirect');
      const uid = isFirebaseConfigured() ? getFirebaseAuth().currentUser?.uid : undefined;
      const fallback = uid ? await getDefaultPostLoginPath(uid) : '/menu';
      window.setTimeout(() => {
        navigate(redirect || fallback);
      }, 250);
    } catch (err) {
      toast.error(getUserFacingError(err));
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (user) {
    const redirect = searchParams.get('redirect');
    return <Navigate to={redirect || '/menu'} replace />;
  }

  return (
    <main className="flex min-h-screen w-full flex-col lg:flex-row overflow-hidden bg-background">
      <section className="relative hidden lg:flex lg:w-1/2 xl:w-3/5 bg-foreground items-center justify-center p-12 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuBjuYsnhHmZoLQaL0UwPpZvTSO0njMsckuIcYOodN7JvdxyunVIpGecatapSdIfXviKkDLKn9lFT-DGjNWAW2gnybInlLZLoi5JUSL90yhkxkpZjdk5UbG7hwMlVKqvKpt107Dpbmju_6Tr0_-VJfFJQ-Q-y1hnbabKWAFIeCQ7eBBzOX1yP8irF2ThI325iivvf9_FAlVjGANYoJkKlGZTwMQYZBePznlRL4LbcYciK_HGC_uVq32LgEkwYw3RdUxRiygVk4fT84E"
            alt=""
            className="h-full w-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-transparent" />
        </div>
        <div className="relative z-10 max-w-xl text-left">
          <div className="flex items-center gap-3 mb-8">
            <div className="size-10 bg-primary flex items-center justify-center rounded-lg shadow-xl">
              <span className="font-headline font-black text-primary-foreground text-lg">BK</span>
            </div>
            <span className="font-headline text-2xl font-extrabold text-white tracking-tight">
              Big Kiel&apos;s Chaw
            </span>
          </div>
          <h1 className="font-headline text-5xl xl:text-6xl font-black text-white leading-[1.1] mb-6">
            Taste the <br />
            <span className="text-primary-fixed">Bold &amp; New.</span>
          </h1>
          <p className="text-lg text-white/80 max-w-md leading-relaxed">
            Join the exclusive circle of flavor explorers. Authentic recipes, curated by masters,
            delivered to your door.
          </p>
          <div className="mt-12 flex items-center gap-4">
            <div className="h-0.5 w-12 bg-primary" />
            <span className="font-headline text-xs uppercase tracking-[0.2em] text-primary-fixed font-bold">
              The Editorial Kitchen • Vol. 1
            </span>
          </div>
        </div>
      </section>

      <section className="flex flex-1 flex-col justify-center bg-background px-6 py-12 lg:px-20 xl:px-32">
        <div className="mx-auto w-full max-w-md">
          <Link
            to="/menu"
            className="inline-flex items-center gap-2 text-secondary hover:text-primary transition-colors mb-8"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="text-sm font-medium">Back to browsing</span>
          </Link>

          <div className="mb-10">
            <h2 className="font-headline text-3xl font-black tracking-tight text-foreground">
              Welcome back
            </h2>
            <p className="mt-2 text-muted-foreground font-medium">
              Sign in to manage your orders and favorites.
            </p>
          </div>

          {authInitError && (
            <div
              role="alert"
              className="mb-6 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-foreground"
            >
              {authInitError}
            </div>
          )}

          <div className="mb-8 border-b border-border">
            <div className="flex gap-8">
              <button
                type="button"
                onClick={() => setTab('login')}
                className={`border-b-[3px] pb-4 text-sm font-bold transition-all ${
                  tab === 'login'
                    ? 'border-primary text-foreground'
                    : 'border-transparent text-secondary hover:text-foreground'
                }`}
              >
                Login
              </button>
              <Link
                to="/signup"
                className="border-b-[3px] border-transparent pb-4 text-sm font-bold text-secondary hover:text-foreground"
              >
                Signup
              </Link>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-foreground" htmlFor="email">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="chef@kiels.com"
                  className="w-full h-14 rounded-xl border-none bg-muted pl-11 pr-4 text-foreground placeholder:text-muted-foreground focus:ring-0 focus:border-b-2 focus:border-primary transition-all"
                  disabled={loading}
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="block text-sm font-semibold text-foreground" htmlFor="password">
                  Password
                </label>
                <span className="text-xs font-bold text-primary">Forgot?</span>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-14 rounded-xl border-none bg-muted pl-11 pr-12 text-foreground placeholder:text-muted-foreground focus:ring-0 focus:border-b-2 focus:border-primary transition-all"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-14 rounded-full bg-gradient-to-r from-primary to-[var(--primary-container)] text-primary-foreground font-bold tracking-wide shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
            >
              Sign In
            </button>
          </form>

          <div className="relative my-10">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase tracking-widest font-bold text-secondary">
              <span className="bg-background px-4">Or continue with</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <button
              type="button"
              onClick={handleGoogle}
              disabled={loading}
              className="flex h-14 items-center justify-center gap-3 rounded-xl bg-card border border-border text-foreground font-semibold hover:bg-muted transition-colors disabled:opacity-50"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden>
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
              Google
            </button>
          </div>

          <p className="mt-12 text-center text-xs text-secondary leading-relaxed px-4">
            By continuing, you agree to Big Kiel&apos;s Chaw{' '}
            <a href="#" className="font-bold text-foreground hover:underline">
              Terms
            </a>{' '}
            and{' '}
            <a href="#" className="font-bold text-foreground hover:underline">
              Privacy Policy
            </a>
            .
          </p>
        </div>
      </section>
    </main>
  );
};
