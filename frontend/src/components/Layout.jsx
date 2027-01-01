import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, Menu, Shield, User, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const MAIN_NAV = [
  { to: '/', label: 'Home' },
  { to: '/properties?listing_type=buy', label: 'Buy' },
  { to: '/properties?listing_type=rent', label: 'Rent' },
  { to: '/properties?listing_type=commercial', label: 'Commercial' },
  { to: '/properties', label: 'Explore' },
  { to: '/properties?action=sell', label: 'Sell' },
  { to: '/about', label: 'About Us' },
];

export function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc] text-slate-900">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0f172a] text-sm font-bold text-white">
              PI
            </div>
            <div className="leading-tight">
              <div className="text-[16px] font-bold tracking-tight text-[#0f172a]">
                PropertyIndex <span className="text-[#0284c7]">Pro</span>
              </div>
              <div className="hidden text-[10px] font-medium text-slate-500 sm:block">
                Smart Real Estate Platform
              </div>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 md:flex" aria-label="Primary navigation">
            {MAIN_NAV.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className="text-sm font-medium text-slate-700 transition hover:text-[#0284c7]"
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/properties"
              className="hidden"
              aria-hidden="true"
            />
          </nav>

          <div className="flex items-center gap-2.5">
            {user ? (
              <div className="hidden items-center gap-2 sm:flex">
                <NavLink
                  to="/dashboard"
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:border-[#0284c7]"
                >
                  <User className="h-3.5 w-3.5 text-[#0284c7]" />
                  <span>{user.name.split(' ')[0]}</span>
                </NavLink>
                {user.role === 'admin' && (
                  <NavLink
                    to="/admin"
                    className="inline-flex items-center gap-1 rounded-full bg-[#0f172a] px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    <Shield className="h-3.5 w-3.5 text-[#38bdf8]" /> Admin
                  </NavLink>
                )}
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                  aria-label="Log out"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-100"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="hidden items-center gap-2 sm:flex">
                <Link
                  to="/login"
                  className="rounded-lg px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="rounded-lg bg-[#0284c7] px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-[#0369a1]"
                >
                  Sign Up
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 md:hidden"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
            <div className="flex flex-col gap-2">
              {MAIN_NAV.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100"
                >
                  {item.label}
                </Link>
              ))}
              {!user ? (
                <div className="mt-2 flex gap-2">
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="flex-1 rounded-lg border border-slate-300 py-2 text-center text-sm font-semibold">Login</Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)} className="flex-1 rounded-lg bg-[#0284c7] py-2 text-center text-sm font-semibold text-white">Sign Up</Link>
                </div>
              ) : (
                <button type="button" onClick={() => { logout(); setMobileOpen(false); navigate('/'); }} className="mt-2 rounded-lg border border-slate-300 py-2 text-sm font-semibold">Logout</button>
              )}
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-slate-200 bg-[#0f172a] text-slate-300">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2 text-white font-bold text-lg">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0284c7] text-xs">PI</span>
              PropertyIndex Pro
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-400">
              Modern real-estate discovery and management platform designed for fast, transparent property search.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">Discover</h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li><Link to="/properties?listing_type=buy" className="hover:text-white">Properties for Sale</Link></li>
              <li><Link to="/properties?listing_type=rent" className="hover:text-white">Properties for Rent</Link></li>
              <li><Link to="/properties?listing_type=commercial" className="hover:text-white">Commercial Spaces</Link></li>
              <li><Link to="/properties" className="hover:text-white">Explore All Listings</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">Account</h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li><Link to="/login" className="hover:text-white">Login</Link></li>
              <li><Link to="/register" className="hover:text-white">Create Account</Link></li>
              <li><Link to="/dashboard" className="hover:text-white">My Dashboard</Link></li>
              <li><Link to="/about" className="hover:text-white">About Us</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">Contact</h3>
            <p className="mt-3 text-xs text-slate-400">Hyderabad, Telangana</p>
            <p className="mt-1 text-xs text-slate-400">support@propertyindex.local</p>
          </div>
        </div>
        <div className="border-t border-slate-800 py-4 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} PropertyIndex Pro. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
