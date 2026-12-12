import { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusCircle,
  Ticket,
  Sparkles,
  UserCircle,
  Users,
  BookOpen,
  BarChart3,
  Bell,
  Settings,
  LogOut,
  Menu,
  X,
  Layers,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { RoleBadge } from '../components/StatusBadge';
import { notificationService } from '../services/helpdeskService';

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    let active = true;
    notificationService
      .list()
      .then((res) => {
        if (active) setUnreadCount(res.data.unreadCount || 0);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate(user?.role === 'admin' ? '/admin/login' : '/login');
  };

  const navItems = (() => {
    if (user?.role === 'admin') {
      return [
        { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
        { to: '/users', label: 'Team & Users', icon: Users },
        { to: '/tickets', label: 'Tickets', icon: Ticket },
        { to: '/knowledge', label: 'Knowledge', icon: BookOpen },
        { to: '/reports', label: 'Analytics', icon: BarChart3 },
        { to: '/notifications', label: 'Alerts', icon: Bell, badge: unreadCount },
        { to: '/settings', label: 'Settings', icon: Settings },
      ];
    }
    if (user?.role === 'technician') {
      return [
        { to: '/dashboard', label: 'Workspace', icon: LayoutDashboard },
        { to: '/tickets', label: 'Assigned', icon: Ticket },
        { to: '/ai-assistant', label: 'Aura AI', icon: Sparkles },
        { to: '/notifications', label: 'Alerts', icon: Bell, badge: unreadCount },
        { to: '/profile', label: 'Profile', icon: UserCircle },
      ];
    }
    return [
      { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
      { to: '/tickets/new', label: 'New Request', icon: PlusCircle },
      { to: '/tickets', label: 'My Tickets', icon: Ticket },
      { to: '/ai-assistant', label: 'Aura AI', icon: Sparkles },
      { to: '/notifications', label: 'Alerts', icon: Bell, badge: unreadCount },
      { to: '/profile', label: 'Profile', icon: UserCircle },
    ];
  })();

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col">
      {/* Top Dark Command Bar */}
      <header className="sticky top-0 z-40 bg-zinc-950 text-white border-b border-zinc-800/80 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-16 flex items-center justify-between gap-4">
            {/* Brand */}
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900"
                aria-label="Open navigation"
              >
                <Menu className="w-5 h-5" />
              </button>
              <NavLink to="/dashboard" className="flex items-center gap-2.5 group">
                <div className="p-2 rounded-xl bg-gradient-to-br from-teal-400 to-emerald-600 text-zinc-950 shadow-sm group-hover:scale-105 transition-transform">
                  <Layers className="w-5 h-5 stroke-[2.25]" />
                </div>
                <div>
                  <span className="text-base font-extrabold tracking-tight text-white block leading-none">
                    AuraDesk
                  </span>
                  <span className="text-[11px] font-medium text-teal-400/90 tracking-wide">
                    {user?.role === 'admin' ? 'Command Center' : 'Support Hub'}
                  </span>
                </div>
              </NavLink>
            </div>

            {/* Desktop Horizontal Pill Nav */}
            <nav className="hidden lg:flex items-center gap-1 overflow-x-auto py-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/tickets' || item.to === '/dashboard'}
                    className={({ isActive }) =>
                      `flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap ${
                        isActive
                          ? 'bg-teal-500/15 text-teal-300 border border-teal-500/30 shadow-inner'
                          : 'text-zinc-400 hover:text-white hover:bg-zinc-900 border border-transparent'
                      }`
                    }
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{item.label}</span>
                    {item.badge > 0 && (
                      <span className="px-1.5 py-0.2 text-[10px] font-bold rounded-full bg-teal-500 text-zinc-950">
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </nav>

            {/* User & Logout */}
            <div className="flex items-center gap-3 shrink-0">
              <div className="hidden sm:flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-zinc-900 border border-zinc-800">
                <span className="text-xs font-semibold text-zinc-200 max-w-[120px] truncate">
                  {user?.name}
                </span>
                <RoleBadge value={user?.role} />
              </div>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-zinc-300 bg-zinc-900 hover:bg-zinc-800 hover:text-white border border-zinc-800 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-zinc-950/60 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-zinc-950 text-white z-50 flex flex-col h-full border-r border-zinc-800">
            <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-gradient-to-br from-teal-400 to-emerald-600 text-zinc-950">
                  <Layers className="w-4 h-4 stroke-[2.25]" />
                </div>
                <span className="text-base font-extrabold tracking-tight">AuraDesk</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/tickets' || item.to === '/dashboard'}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-teal-500/15 text-teal-300 border border-teal-500/30'
                          : 'text-zinc-400 hover:bg-zinc-900 hover:text-white'
                      }`
                    }
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </span>
                    {item.badge > 0 && (
                      <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-teal-500 text-zinc-950">
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </nav>

            <div className="p-4 border-t border-zinc-800">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
                  <p className="text-xs text-zinc-400 truncate">{user?.email}</p>
                </div>
                <RoleBadge value={user?.role} />
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 text-sm font-semibold text-zinc-200 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-xl transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
        <Outlet />
      </main>

      {/* Subtle Footer */}
      <footer className="border-t border-zinc-200/80 bg-white/60 py-3 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-zinc-500">
          <span>AuraDesk — AI-Powered Support &amp; Operations</span>
          <span>Crafted by Ashwika</span>
        </div>
      </footer>
    </div>
  );
}
