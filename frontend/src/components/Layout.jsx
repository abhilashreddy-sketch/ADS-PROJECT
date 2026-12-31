import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  Building2,
  Gauge,
  GitFork,
  Home,
  Menu,
  X,
} from 'lucide-react';

const NAV = [
  { to: '/', label: 'Overview', icon: Home },
  { to: '/properties', label: 'Properties', icon: Building2 },
  { to: '/visualizer', label: 'Tree Visualizer', icon: GitFork },
  { to: '/comparison', label: 'Tree Comparison', icon: BarChart3 },
  { to: '/benchmark', label: 'Benchmark Lab', icon: Gauge },
  { to: '/docs', label: 'Documentation', icon: BookOpen },
];

export function Layout({ children }) {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc] text-slate-900">
      <header className="sticky top-0 z-40 border-b border-slate-800 bg-[#0f172a] text-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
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

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
            {NAV.map(({ to, label, icon: Icon }) => (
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

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-700 text-slate-200 hover:bg-slate-800 lg:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <nav className="border-t border-slate-800 bg-[#0f172a] px-4 py-2 lg:hidden">
            <div className="grid grid-cols-2 gap-1 sm:grid-cols-4">
              {NAV.map(({ to, label, icon: Icon }) => (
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
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-slate-200 bg-white py-5 text-center text-xs text-slate-500">
        PropertyIndex Pro · Custom C++17 BST, AVL &amp; Red-Black Tree Implementations · Zero STL Tree Substitutes
      </footer>
    </div>
  );
}
