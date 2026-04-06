import { useState } from 'react';
import { useNavigate, Link, Navigate } from 'react-router';
import { Mail, Lock, User, Phone, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { isValidNigerianPhoneLocal, normalizeNigerianPhone } from '@/lib/phone';
import { getUserFacingError } from '@/lib/firebaseAuthErrors';
import { toast } from 'sonner';

export const Signup = () => {
  const navigate = useNavigate();
  const { signUp, loading, authInitError, user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) {
      toast.error('Please fill in name, email, and password');
      return;
    }
    if (!isValidNigerianPhoneLocal(phone)) {
      toast.error('Enter a valid Nigerian phone number (11 digits, e.g. 08012345678)');
      return;
    }
    setIsSubmitting(true);
    try {
      await signUp(email, password, name, normalizeNigerianPhone(phone));
      toast.success('Welcome! Your account is ready.', {
        duration: 4500,
        description: 'Redirecting you to the menu…',
      });
      window.setTimeout(() => {
        navigate('/menu', { replace: true });
      }, 400);
    } catch (err) {
      toast.error(getUserFacingError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (user) {
    return <Navigate to="/menu" replace />;
  }

  return (
    <main className="flex min-h-screen w-full flex-col lg:flex-row overflow-hidden bg-background">
      <section className="relative hidden lg:flex lg:w-1/2 bg-foreground items-center justify-center p-12 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuBjuYsnhHmZoLQaL0UwPpZvTSO0njMsckuIcYOodN7JvdxyunVIpGecatapSdIfXviKkDLKn9lFT-DGjNWAW2gnybInlLZLoi5JUSL90yhkxkpZjdk5UbG7hwMlVKqvKpt107Dpbmju_6Tr0_-VJfFJQ-Q-y1hnbabKWAFIeCQ7eBBzOX1yP8irF2ThI325iivvf9_FAlVjGANYoJkKlGZTwMQYZBePznlRL4LbcYciK_HGC_uVq32LgEkwYw3RdUxRiygVk4fT84E"
            alt=""
            className="h-full w-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-transparent" />
        </div>
        <div className="relative z-10 max-w-xl">
          <h1 className="font-headline text-4xl font-black text-white mb-4">Create your BKC account</h1>
          <p className="text-white/80 text-lg">Earn rewards, save addresses, and reorder in one tap.</p>
        </div>
      </section>

      <section className="flex flex-1 flex-col justify-center px-6 py-12 lg:px-20">
        <div className="mx-auto w-full max-w-md">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-secondary hover:text-primary mb-8"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="text-sm font-medium">Back to login</span>
          </Link>

          <h2 className="font-headline text-3xl font-black text-foreground mb-2">Sign up</h2>
          <p className="text-muted-foreground mb-8">Start your flavor journey.</p>

          {authInitError && (
            <div
              role="alert"
              className="mb-6 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-foreground"
            >
              {authInitError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold mb-1">Full name *</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-12 rounded-xl bg-muted pl-10 pr-4 border-none focus:ring-2 focus:ring-primary/30"
                  placeholder="Chaw King"
                  disabled={loading || isSubmitting}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Email *</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-12 rounded-xl bg-muted pl-10 pr-4 border-none focus:ring-2 focus:ring-primary/30"
                  placeholder="you@email.com"
                  disabled={loading || isSubmitting}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Phone *</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full h-12 rounded-xl bg-muted pl-10 pr-4 border-none focus:ring-2 focus:ring-primary/30"
                  placeholder="08012345678"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  disabled={loading || isSubmitting}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Password *</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-12 rounded-xl bg-muted pl-10 pr-12 border-none focus:ring-2 focus:ring-primary/30"
                  disabled={loading || isSubmitting}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading || isSubmitting}
              className="w-full min-h-14 rounded-full bg-gradient-to-r from-primary to-[var(--primary-container)] text-primary-foreground font-bold shadow-lg hover:scale-[1.01] transition-transform disabled:opacity-50"
            >
              {isSubmitting ? 'Creating account…' : 'Create account'}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-primary hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
};
