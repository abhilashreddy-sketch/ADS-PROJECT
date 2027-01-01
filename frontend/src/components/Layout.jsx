import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  Building2,
  Gauge,
  GitFork,
  Home,
  LogIn,
  LogOut,
  Menu,
  Shield,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const BASE_NAV = [
  { to: '/', label: 'Overview', icon: Home },
  { to: '/properties', label: 'Properties', icon: Building2 },
  { to: '/visualizer', label: 'Tree Visualizer', icon: GitFork },
  { to: '/comparison', label: 'Comparison', icon: BarChart3 },
  { to: '/benchmark', label: 'Benchmark', icon: Gauge },
  { to: '/docs', label: 'Docs', icon: BookOpen },
];

export function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const navItems = [...BASE_NAV];
  if (user) {
    navItems.push({ to: '/dashboard', label: 'Dashboard', icon: User });
    if (user.role === 'admin') {
      navItems.push({ to: '/admin', label: 'Admin', icon: Shield });
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc] text-slate-900">
      <header className="sticky top-0 z-40 border-b border-slate-800 bg-[#0f172a] text-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <NavLink to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0ea5e9] font-mono text-sm font-bold text-slate-950">
              PI
            </div>
            <div>
              <div className="text-[15px] font-bold leading-tight tracking-tight">
                PropertyIndex <span className="text-[#38bdf8]">Pro</span>
              </div>
              <div className="hidden text-[11px] text-slate-400 sm:block">
                Smart Property Search · Comparative Tree Engine
              </div>
            </div>
          </NavLink>

          <nav className="hidden items-center gap-1 xl:flex" aria-label="Primary navigation">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors ${
                    isActive
                      ? 'bg-[#0ea5e9]/20 text-[#38bdf8]'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {user ? (
              <div className="hidden items-center gap-2 sm:flex">
                <NavLink
                  to="/dashboard"
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-xs font-medium text-slate-200 hover:border-[#38bdf8]"
                >
                  <User className="h-3.5 w-3.5 text-[#38bdf8]" />
                  <span>{user.name.split(' ')[0]}</span>
                  {user.role === 'admin' && (
                    <span className="rounded bg-[#0ea5e9]/20 px-1 py-0.5 font-mono text-[10px] text-[#38bdf8]">
                      ADMIN
                    </span>
                  )}
                </NavLink>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                  aria-label="Log out"
                  title="Log out"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <NavLink
                to="/login"
                className="hidden items-center gap-1.5 rounded-md bg-[#0ea5e9] px-3 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-[#38bdf8] sm:inline-flex"
              >
                <LogIn className="h-3.5 w-3.5" />
                Login
              </NavLink>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-700 text-slate-200 hover:bg-slate-800 xl:hidden"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav className="border-t border-slate-800 bg-[#0f172a] px-4 py-3 xl:hidden">
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {navItems.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1.5 rounded-md px-2.5 py-2 text-[13px] font-medium ${
                      isActive ? 'bg-[#0ea5e9]/20 text-[#38bdf8]' : 'text-slate-300 hover:bg-slate-800'
                    }`
                  }
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {label}
                </NavLink>
              ))}
              {!user ? (
                <NavLink
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#0ea5e9] px-2.5 py-2 text-[13px] font-semibold text-slate-950"
                >
                  <LogIn className="h-3.5 w-3.5" /> Login / Register
                </NavLink>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                    navigate('/');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 px-2.5 py-2 text-[13px] font-medium text-slate-200"
                >
                  <LogOut className="h-3.5 w-3.5" /> Logout
                </button>
              )}
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-slate-200 bg-white py-5 text-center text-xs text-slate-500">
        PropertyIndex Pro · SQLite + Express + JWT Auth + Custom C++17 BST, AVL &amp; Red-Black Tree Engine
      </footer>
    </div>
  );
}
