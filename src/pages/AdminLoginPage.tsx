import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { MNWashouseLogo } from '../components/BrandAssets';
import { useToast } from '../context/toastStore';
import { verifyAdminUser } from '../lib/api';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

interface LoginLocationState {
  error?: string;
  from?: string;
}

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();

  const routeState = (location.state as LoginLocationState | null) ?? null;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [checkingExisting, setCheckingExisting] = useState(true);
  const [authError, setAuthError] = useState<string | null>(
    routeState?.error ?? null
  );

  useEffect(() => {
    if (routeState?.error) {
      setAuthError(routeState.error);
    }
  }, [routeState?.error]);

  useEffect(() => {
    let active = true;
    const checkExistingSession = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (session?.user) {
          const verified = await verifyAdminUser(session.user.id);
          if (verified && active) {
            navigate('/admin', { replace: true });
            return;
          }
          await supabase.auth.signOut();
        }
      } finally {
        if (active) setCheckingExisting(false);
      }
    };
    void checkExistingSession();
    return () => {
      active = false;
    };
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setAuthError(null);

    if (!isSupabaseConfigured) {
      setAuthError('Supabase authentication is not configured.');
      return;
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setAuthError('Please enter both your admin email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (error || !data.user) {
        setAuthError('Invalid email or password. Please try again.');
        return;
      }

      const verifiedAdmin = await verifyAdminUser(data.user.id);
      if (!verifiedAdmin) {
        await supabase.auth.signOut();
        setAuthError(
          'Unauthorized access. Your account is not authorized for the MN WASHOUSE Admin Portal.'
        );
        return;
      }

      showToast('Signed in to MN WASHOUSE Admin Portal.', 'success');
      navigate('/admin', { replace: true });
    } catch {
      setAuthError('Network error while signing in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (checkingExisting) {
    return (
      <div className="min-h-screen bg-[#06142E] text-white flex items-center justify-center p-4">
        <Loader2 className="w-6 h-6 animate-spin text-[#00A8E8]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#06142E] text-white flex flex-col justify-between p-4">
      <div className="max-w-md w-full mx-auto pt-4">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#93C5FD] hover:text-[#FFD100] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to MN WASHOUSE Website</span>
        </Link>
      </div>

      <main className="max-w-md w-full mx-auto my-8">
        <div className="rounded-3xl bg-[#0B1F42] border border-[#00A8E8]/35 p-6 sm:p-8 shadow-2xl shadow-black/50 space-y-6">
          <div className="flex flex-col items-center text-center space-y-3">
            <MNWashouseLogo />
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#06142E] border border-[#FFD100]/40 px-3 py-1 text-[11px] font-extrabold text-[#FFD100]">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Authorized Staff Only</span>
            </div>
            <h1 className="text-xl font-black tracking-tight text-white">
              Admin Portal Sign In
            </h1>
            <p className="text-xs text-slate-300">
              Restricted to authorized MN WASHOUSE administrators.
            </p>
          </div>

          {authError && (
            <div
              role="alert"
              className="rounded-xl bg-red-500/15 border border-red-400/50 px-3.5 py-3 flex items-start gap-2.5 text-xs font-semibold text-red-200"
            >
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          {/* Email + Password Login ONLY — Zero Sign Up / Register links */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-bold text-slate-200 mb-1.5"
              >
                Admin Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#00A8E8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@mnwashouse.co.za"
                  className="w-full rounded-xl border border-white/20 bg-[#06142E] pl-10 pr-3.5 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#00A8E8] focus:outline-none focus:ring-2 focus:ring-[#00A8E8]/30"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-bold text-slate-200 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#00A8E8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-white/20 bg-[#06142E] pl-10 pr-3.5 py-3 text-sm text-white placeholder:text-slate-500 focus:border-[#00A8E8] focus:outline-none focus:ring-2 focus:ring-[#00A8E8]/30"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#FFD100] hover:bg-[#FACC15] text-[#06142E] text-sm font-black shadow-md transition-all cursor-pointer disabled:opacity-65 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing In...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Sign In to Admin Dashboard</span>
                </>
              )}
            </button>
          </form>
        </div>
      </main>

      <footer className="text-center text-[11px] text-slate-500 pb-2">
        © {new Date().getFullYear()} MN WASHOUSE • Protected Admin Access
      </footer>
    </div>
  );
};
