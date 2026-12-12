import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, Mail, Lock, ArrowRight, Loader2, Layers } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function AdminLoginPage() {
  const { adminLogin } = useAuth();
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
      await adminLogin(form.email, form.password);
      toast.success('Administrator signed in.');
      navigate('/dashboard');
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        'Administrator authentication failed. Check your credentials.';
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 grid grid-cols-1 lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-between bg-zinc-950 text-white p-12 relative overflow-hidden">
        <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-teal-500/15 blur-3xl pointer-events-none" />
        <div className="relative flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-teal-400 to-emerald-600 text-zinc-950">
            <Layers className="w-6 h-6 stroke-[2.25]" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight">AuraDesk</h1>
            <p className="text-xs text-teal-400 font-medium">Command Center</p>
          </div>
        </div>

        <div className="relative space-y-4 max-w-md">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-teal-400 text-xs font-semibold">
            <Shield className="w-3.5 h-3.5" />
            Restricted Administrative Access
          </div>
          <h2 className="text-4xl font-extrabold tracking-tight leading-tight">
            Operations &amp; Knowledge Control.
          </h2>
          <p className="text-sm text-zinc-400 leading-relaxed">
            Manage support specialists, assign priority queues, monitor SLA analytics, and curate
            the Aura AI knowledge base.
          </p>
        </div>

        <p className="relative text-xs text-zinc-500">
          AuraDesk Command Center &bull; Crafted by Ashwika
        </p>
      </div>

      <div className="flex flex-col justify-center items-center p-6 sm:p-10">
        <div className="w-full max-w-md bg-white border border-zinc-200 rounded-2xl shadow-sm p-7 sm:p-9">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 rounded-xl bg-zinc-950 text-teal-400">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-zinc-900">Command Center Login</h1>
              <p className="text-sm text-zinc-500">Restricted to AuraDesk administrators</p>
            </div>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-zinc-700 mb-1.5">
                Administrator Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="ashwika@auradesk.local"
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-zinc-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-zinc-700 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Enter administrator password"
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-zinc-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-zinc-950 hover:bg-zinc-800 text-white text-sm font-semibold rounded-xl transition-colors disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Verifying...
                </>
              ) : (
                <>
                  Sign In as Admin
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-zinc-600">
            Standard member or specialist?{' '}
            <Link to="/login" className="font-semibold text-teal-600 hover:text-teal-700">
              Standard Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
