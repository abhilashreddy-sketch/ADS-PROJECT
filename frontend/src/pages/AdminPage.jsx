import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, CheckCircle2, Code2, Gauge, GitFork, Layers, Shield, ShieldCheck, Trash2, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api, formatINR } from '../services/api';

export function AdminPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const [s, u] = await Promise.all([api.adminStats(), api.adminUsers()]);
      setStats(s);
      setUsers(u.users || []);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') load();
  }, [user]);

  if (!user || user.role !== 'admin') {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <Shield className="mx-auto h-10 w-10 text-red-500" />
        <h1 className="mt-3 text-xl font-bold text-slate-900">Admin Access Required</h1>
        <p className="mt-1 text-sm text-slate-600">Sign in with an administrator account to access this console.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
        <p className="text-sm text-slate-600">Platform-wide SQLite statistics, registered users, and listing controls.</p>
      </div>

      {error && <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

      {stats && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5"><div className="flex justify-between text-xs text-slate-500"><span>Registered Users</span><Users className="h-4 w-4 text-[#0284c7]" /></div><div className="mt-1 font-mono text-3xl font-bold">{stats.totalUsers}</div></div>
          <div className="rounded-xl border border-slate-200 bg-white p-5"><div className="flex justify-between text-xs text-slate-500"><span>Total Properties</span><Building2 className="h-4 w-4 text-indigo-600" /></div><div className="mt-1 font-mono text-3xl font-bold">{stats.totalProperties}</div></div>
          <div className="rounded-xl border border-slate-200 bg-white p-5"><div className="flex justify-between text-xs text-slate-500"><span>Available / Sold</span><CheckCircle2 className="h-4 w-4 text-emerald-600" /></div><div className="mt-1 font-mono text-2xl font-bold">{stats.availableProperties} / {stats.soldProperties}</div></div>
          <div className="rounded-xl border border-slate-200 bg-white p-5"><div className="flex justify-between text-xs text-slate-500"><span>Saved Benchmarks</span><Gauge className="h-4 w-4 text-amber-600" /></div><div className="mt-1 font-mono text-3xl font-bold">{stats.totalBenchmarks}</div></div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-3 text-base font-bold text-slate-900">Registered Users ({users.length})</h2>
          <table className="w-full text-left text-xs">
            <thead><tr className="border-b border-slate-200 text-slate-500"><th className="py-2">Name</th><th className="py-2">Email</th><th className="py-2">Role</th><th className="py-2 text-right">Action</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="py-2 font-semibold">{u.name}</td>
                  <td className="py-2 text-slate-600">{u.email}</td>
                  <td className="py-2"><span className={`rounded px-1.5 py-0.5 font-mono text-[10px] uppercase ${u.role === 'admin' ? 'bg-sky-100 text-sky-800' : 'bg-slate-100 text-slate-700'}`}>{u.role}</span></td>
                  <td className="py-2 text-right">
                    {u.id !== user.id && (
                      <button
                        type="button"
                        onClick={async () => {
                          if (!window.confirm(`Delete user ${u.email}?`)) return;
                          await api.adminDeleteUser(u.id);
                          load();
                        }}
                        className="rounded p-1 text-slate-500 hover:text-red-600"
                        aria-label={`Delete user ${u.email}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-3 text-base font-bold text-slate-900">Recent Property Additions</h2>
          <table className="w-full text-left text-xs">
            <thead><tr className="border-b border-slate-200 text-slate-500"><th className="py-2">Property</th><th className="py-2">Location</th><th className="py-2">Price</th><th className="py-2">Status</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {(stats?.recentProperties || []).map((p) => (
                <tr key={p.id}>
                  <td className="py-2 font-semibold">#{p.id} {p.name}</td>
                  <td className="py-2 text-slate-600">{p.location}</td>
                  <td className="py-2 font-mono">{formatINR(p.price)}</td>
                  <td className="py-2"><span className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${p.status === 'sold' ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'}`}>{p.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      {/* Internal Engine & Academic Diagnostics (Admin Only) */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-base font-bold text-slate-900">Internal Engine Diagnostics</h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Direct access to internal indexing, validation, and performance benchmarking tools (hidden from public navigation).
        </p>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { to: '/validation', label: 'Tree Validation', icon: ShieldCheck },
            { to: '/comparison', label: 'Comparison', icon: Gauge },
            { to: '/benchmark', label: 'Benchmark Lab', icon: Gauge },
            { to: '/visualizer?tree=avl', label: 'Tree Visualizer', icon: GitFork },
            { to: '/operations', label: 'Tree Operations', icon: Layers },
            { to: '/code-explorer', label: 'C++ Source', icon: Code2 },
          ].map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-800 hover:border-[#0284c7] hover:bg-sky-50">
              <Icon className="h-4 w-4 text-[#0284c7]" /> {label}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
