import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Layers, Mail, Lock, ArrowRight, Loader2, Sparkles, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function LoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await login(form.email, form.password);
      toast.success('Welcome back to AuraDesk!');
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || 'Unable to sign in. Please check your credentials.';
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 grid grid-cols-1 lg:grid-cols-2">
      {/* Left Brand Showcase */}
      <div className="hidden lg:flex flex-col justify-between bg-zinc-950 text-white p-12 relative overflow-hidden">
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-teal-500/15 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-80 h-80 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />

        <div className="relative flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-teal-400 to-emerald-600 text-zinc-950">
            <Layers className="w-6 h-6 stroke-[2.25]" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight">AuraDesk</h1>
            <p className="text-xs text-teal-400 font-medium">AI Support &amp; Operations</p>
          </div>
        </div>

        <div className="relative space-y-6 max-w-md">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-300 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            Powered by Aura AI &amp; Knowledge RAG
          </div>
          <h2 className="text-4xl font-extrabold tracking-tight leading-tight">
            Resolve issues faster with intelligent triage.
          </h2>
          <p className="text-sm text-zinc-400 leading-relaxed">
            Submit support requests, track live resolutions, and get instant grounded troubleshooting
            from your organization&apos;s knowledge base.
          </p>
          <ul className="space-y-3 pt-2 text-sm text-zinc-300">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
              Instant AI diagnostics backed by verified docs
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
              Real-time ticket status &amp; specialist updates
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
              Role-tailored workspace for members &amp; staff
            </li>
          </ul>
        </div>

        <p className="relative text-xs text-zinc-500">
          AuraDesk Workspace &bull; Crafted by Ashwika
        </p>
      </div>

      {/* Right Sign In Form */}
      <div className="flex flex-col justify-center items-center p-6 sm:p-10">
        <div className="w-full max-w-md bg-white border border-zinc-200 rounded-2xl shadow-sm p-7 sm:p-9">
          <div className="flex items-center gap-3 mb-7 lg:hidden">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-teal-400 to-emerald-600 text-zinc-950">
              <Layers className="w-5 h-5 stroke-[2.25]" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-zinc-900">AuraDesk</h1>
              <p className="text-xs text-zinc-500">AI Support &amp; Operations</p>
            </div>
          </div>

          <div className="mb-6">
            <h2 className="text-2xl font-bold text-zinc-900">Sign in to your account</h2>
            <p className="text-sm text-zinc-500 mt-1">
              Enter your credentials to access AuraDesk
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-zinc-700 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="ashwika@auradesk.local"
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-zinc-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-semibold text-zinc-700">Password</label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-teal-600 hover:text-teal-700"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-zinc-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold rounded-xl transition-colors disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-zinc-100 space-y-2.5 text-center">
            <p className="text-sm text-zinc-600">
              New to AuraDesk?{' '}
              <Link to="/register" className="font-semibold text-teal-600 hover:text-teal-700">
                Create an account
              </Link>
            </p>
            <p className="text-xs text-zinc-500">
              Workspace Administrator?{' '}
              <Link to="/admin/login" className="font-semibold text-zinc-800 hover:text-teal-600">
                Open Command Center Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
