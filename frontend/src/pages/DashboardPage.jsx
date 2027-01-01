import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Home, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api, formatINR } from '../services/api';

export function DashboardPage() {
  const { user, refreshUser } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [myListings, setMyListings] = useState([]);
  const [profile, setProfile] = useState({ name: '', phone: '', bio: '' });
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!user) return;
    setProfile({ name: user.name || '', phone: user.phone || '', bio: user.bio || '' });
    Promise.all([
      api.getFavorites(),
      api.getProperties({ ownerOnly: 'true' }),
    ]).then(([favRes, myRes]) => {
      setFavorites(favRes.properties || []);
      setMyListings(myRes.properties || []);
    }).catch(() => {});
  }, [user]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    await api.updateProfile(profile);
    await refreshUser();
    setNotice('Profile saved successfully.');
    setTimeout(() => setNotice(''), 3000);
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Sign in to view your dashboard</h1>
        <p className="mt-2 text-sm text-slate-600">Manage your saved favorites, listings, and profile.</p>
        <Link to="/login" className="mt-5 inline-block rounded-lg bg-[#0284c7] px-5 py-2.5 text-sm font-semibold text-white">
          Go to Login
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Welcome, {user.name}</h1>
          <p className="text-sm text-slate-600">{user.email} · role: <strong className="uppercase">{user.role}</strong></p>
        </div>
        <Link to="/properties" className="rounded-lg bg-[#0284c7] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0369a1]">
          Browse / Add Properties
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500"><span>My Property Listings</span><Home className="h-4 w-4 text-[#0284c7]" /></div>
          <div className="mt-1 font-mono text-3xl font-bold">{myListings.length}</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500"><span>Saved Favorites</span><Heart className="h-4 w-4 text-red-500" /></div>
          <div className="mt-1 font-mono text-3xl font-bold">{favorites.length}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="mb-3 text-base font-bold text-slate-900">Saved Favorites</h2>
          {favorites.length === 0 ? (
            <p className="text-sm text-slate-500">No favorites yet. Click the heart icon on any listing.</p>
          ) : (
            <div className="space-y-2">
              {favorites.map((p) => (
                <Link key={p.id} to={`/properties/${p.id}`} className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-sm hover:border-[#0284c7]">
                  <span className="font-semibold text-slate-900">#{p.id} {p.name}</span>
                  <span className="font-mono text-xs text-[#0284c7]">{formatINR(p.price)}</span>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="mb-3 text-base font-bold text-slate-900">User Profile</h2>
          {notice && <div className="mb-3 rounded bg-emerald-50 px-3 py-2 text-xs text-emerald-700">{notice}</div>}
          <form onSubmit={handleSaveProfile} className="space-y-3 text-sm">
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-slate-600">Full Name</span>
              <input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-1.5" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-slate-600">Phone</span>
              <input value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-1.5" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-slate-600">Bio</span>
              <textarea rows={2} value={profile.bio} onChange={(e) => setProfile({ ...profile, bio: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-1.5" />
            </label>
            <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f172a] px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800">
              <Save className="h-3.5 w-3.5" /> Save Profile
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
