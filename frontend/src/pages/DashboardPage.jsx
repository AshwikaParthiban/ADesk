import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Ticket,
  Clock,
  CheckCircle2,
  AlertCircle,
  PlusCircle,
  Sparkles,
  Users,
  Activity,
  ArrowRight,
  Flame,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { dashboardService } from '../services/helpdeskService';
import { StatusBadge, PriorityBadge } from '../components/StatusBadge';
import { formatDate } from '../utils/constants';

function StatCard({ label, value, icon: Icon, tone = 'teal' }) {
  const tones = {
    teal: 'bg-teal-50 text-teal-700 border-teal-100',
    amber: 'bg-amber-50 text-amber-700 border-amber-100',
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    rose: 'bg-rose-50 text-rose-700 border-rose-100',
    cyan: 'bg-cyan-50 text-cyan-700 border-cyan-100',
    zinc: 'bg-zinc-100 text-zinc-700 border-zinc-200',
  };

  return (
    <div className="bg-white border border-zinc-200/90 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">{label}</p>
          <p className="mt-2 text-3xl font-extrabold text-zinc-900 tracking-tight">{value ?? 0}</p>
        </div>
        <div className={`p-2.5 rounded-xl border ${tones[tone] || tones.teal}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    dashboardService
      .getStats()
      .then((res) => {
        if (active) {
          setData(res.data);
          setError('');
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || 'Failed to load dashboard statistics.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-teal-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700">
        <p className="font-semibold">Dashboard Error</p>
        <p className="text-sm mt-1">{error}</p>
      </div>
    );
  }

  const stats = data?.stats || {};
  const recentTickets = data?.recentTickets || [];
  const recentActivities = data?.recentActivities || [];

  return (
    <div className="space-y-6">
      {/* Dark Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-zinc-950 via-zinc-900 to-teal-950 text-white p-6 sm:p-8 shadow-sm">
        <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-teal-400">
              {user?.role === 'admin'
                ? 'Command Center'
                : user?.role === 'technician'
                ? 'Specialist Workspace'
                : 'AuraDesk Support Hub'}
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">
              {user?.role === 'admin'
                ? 'Operations Overview'
                : user?.role === 'technician'
                ? `Active Queue, ${user?.name}`
                : `Welcome back, ${user?.name}`}
            </h1>
            <p className="text-sm text-zinc-400 mt-1.5 max-w-xl">
              Live ticket telemetry, SLA priority tracking, and grounded AI diagnostics in one place.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/ai-assistant"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-teal-300 bg-teal-500/15 hover:bg-teal-500/25 border border-teal-500/30 rounded-xl transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              Ask Aura AI
            </Link>
            {user?.role === 'user' && (
              <Link
                to="/tickets/new"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-zinc-950 bg-teal-400 hover:bg-teal-300 rounded-xl transition-colors"
              >
                <PlusCircle className="w-4 h-4" />
                New Request
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Role-specific KPI cards */}
      {user?.role === 'admin' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Members" value={stats.totalUsers} icon={Users} tone="zinc" />
          <StatCard label="Total Tickets" value={stats.totalTickets} icon={Ticket} tone="teal" />
          <StatCard label="Open Queue" value={stats.openTickets} icon={AlertCircle} tone="cyan" />
          <StatCard label="In Progress" value={stats.inProgressTickets} icon={Clock} tone="amber" />
          <StatCard label="Resolved" value={stats.resolvedTickets} icon={CheckCircle2} tone="emerald" />
          <StatCard label="Closed" value={stats.closedTickets} icon={CheckCircle2} tone="zinc" />
          <StatCard label="High Priority" value={stats.highPriorityTickets} icon={Flame} tone="amber" />
          <StatCard label="Critical" value={stats.criticalTickets} icon={Flame} tone="rose" />
        </div>
      ) : user?.role === 'technician' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Assigned Tickets" value={stats.totalTickets} icon={Ticket} tone="teal" />
          <StatCard label="Pending Queue" value={stats.assignedTickets} icon={Clock} tone="cyan" />
          <StatCard label="In Progress" value={stats.inProgressTickets} icon={AlertCircle} tone="amber" />
          <StatCard label="Resolved" value={stats.resolvedTickets} icon={CheckCircle2} tone="emerald" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Requests" value={stats.totalTickets} icon={Ticket} tone="teal" />
          <StatCard label="Open" value={stats.openTickets} icon={AlertCircle} tone="cyan" />
          <StatCard label="In Progress" value={stats.inProgressTickets} icon={Clock} tone="amber" />
          <StatCard label="Resolved" value={stats.resolvedTickets} icon={CheckCircle2} tone="emerald" />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Tickets */}
        <div
          className={`${
            recentActivities.length > 0 ? 'lg:col-span-2' : 'lg:col-span-3'
          } bg-white border border-zinc-200 rounded-2xl shadow-sm overflow-hidden`}
        >
          <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between bg-stone-50/60">
            <h2 className="text-base font-bold text-zinc-900">Recent Tickets</h2>
            <Link
              to="/tickets"
              className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentTickets.length === 0 ? (
            <div className="p-10 text-center">
              <Ticket className="w-10 h-10 text-zinc-300 mx-auto mb-3" />
              <p className="text-sm font-semibold text-zinc-700">No tickets found yet</p>
              <p className="text-xs text-zinc-500 mt-1">
                {user?.role === 'user'
                  ? 'Submit your first support request or ask Aura AI for instant troubleshooting.'
                  : 'Tickets assigned or created will appear here.'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-zinc-100">
              {recentTickets.map((ticket) => (
                <Link
                  key={ticket._id}
                  to={`/tickets/${ticket._id}`}
                  className="block px-6 py-4 hover:bg-stone-50 transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded">
                          {ticket.ticketNumber}
                        </span>
                        <span className="text-xs text-zinc-400">&bull;</span>
                        <span className="text-xs font-medium text-zinc-500">{ticket.category}</span>
                      </div>
                      <p className="text-sm font-semibold text-zinc-900 truncate mt-1">
                        {ticket.title}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <PriorityBadge value={ticket.priority} />
                      <StatusBadge value={ticket.status} />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Recent Activities (Staff & Admin) */}
        {recentActivities.length > 0 && (
          <div className="bg-white border border-zinc-200 rounded-2xl shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-zinc-200 flex items-center gap-2 bg-stone-50/60">
              <Activity className="w-4 h-4 text-teal-600" />
              <h2 className="text-base font-bold text-zinc-900">Activity Feed</h2>
            </div>
            <div className="divide-y divide-zinc-100 max-h-96 overflow-y-auto">
              {recentActivities.map((act) => (
                <div key={act._id} className="px-5 py-3.5 text-sm">
                  <p className="font-semibold text-zinc-900">
                    {act.performedBy?.name || 'System'}{' '}
                    <span className="font-normal text-zinc-600">{act.comment}</span>
                  </p>
                  <p className="text-xs text-zinc-400 mt-1 font-mono">
                    {act.ticketId?.ticketNumber} &bull; {formatDate(act.createdAt)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
