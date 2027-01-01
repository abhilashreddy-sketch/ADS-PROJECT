import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bath,
  BedDouble,
  CheckCircle2,
  MapPin,
  Maximize2,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { api, formatINR } from '../services/api';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1800&q=85';

const POPULAR_LOCATIONS = [
  { name: 'Gachibowli', city: 'Hyderabad', img: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=600&q=80' },
  { name: 'HITEC City', city: 'Hyderabad', img: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=600&q=80' },
  { name: 'Banjara Hills', city: 'Hyderabad', img: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=600&q=80' },
  { name: 'Kondapur', city: 'Hyderabad', img: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80' },
];

const SAMPLE_TESTIMONIALS = [
  { name: 'Ananya K.', role: 'Homebuyer · Sample Review', quote: 'Finding a 3BHK near the IT corridor took minutes instead of days. Clean listings and accurate filters.' },
  { name: 'Rohan M.', role: 'Property Owner · Sample Review', quote: 'Listing my villa was effortless and I could track inquiries and mark availability in one place.' },
  { name: 'Priya S.', role: 'Tenant · Sample Review', quote: 'Loved saving my favorites and comparing prices side-by-side without cluttered pop-ups.' },
];

export function OverviewPage() {
  const navigate = useNavigate();
  const [featured, setFeatured] = useState([]);
  const [recent, setRecent] = useState([]);
  const [stats, setStats] = useState(null);

  const [tab, setTab] = useState('buy');
  const [location, setLocation] = useState('');
  const [type, setType] = useState('All');
  const [bedrooms, setBedrooms] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  useEffect(() => {
    api
      .getProperties({ limit: 6, sortBy: 'newest' })
      .then((res) => {
        const items = res.properties || [];
        setFeatured(items.slice(0, 3));
        setRecent(items.slice(0, 6));
        setStats(res.stats);
      })
      .catch(() => {});
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (tab) params.set('listing_type', tab);
    if (location.trim()) params.set('location', location.trim());
    if (type !== 'All') params.set('type', type);
    if (bedrooms) params.set('bedrooms', bedrooms);
    if (maxPrice) params.set('maxPrice', maxPrice);
    navigate(`/properties?${params.toString()}`);
  };

  return (
    <div className="flex flex-col bg-[#f8fafc]">
      {/* Commercial Real-Estate Hero */}
      <section className="relative flex min-h-[540px] items-center overflow-hidden bg-[#0f172a]">
        <img
          src={HERO_IMAGE}
          alt="Luxury modern residence"
          className="absolute inset-0 h-full w-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a]/90 via-[#0f172a]/50 to-[#0f172a]/40" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-16 sm:px-6">
          <div className="max-w-2xl">
            <h1 className="text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              Find a Place You&apos;ll Love to Call Home.
            </h1>
            <p className="mt-4 text-base text-slate-200 sm:text-lg">
              Discover curated villas, apartments, and commercial spaces across prime neighborhoods with instant smart search.
            </p>
          </div>

          {/* Search Interface */}
          <div className="mt-8 max-w-4xl rounded-2xl bg-white p-4 shadow-2xl sm:p-5">
            <div className="mb-3 flex gap-2 border-b border-slate-100 pb-3">
              {[
                { id: 'buy', label: 'Buy' },
                { id: 'rent', label: 'Rent' },
                { id: 'commercial', label: 'Commercial' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                    tab === t.id
                      ? 'bg-[#0f172a] text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSearch} className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <input
                type="text"
                placeholder="Location or neighborhood"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-[#0284c7] focus:outline-none"
              />
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900"
              >
                <option value="All">Property Type</option>
                <option value="Apartment">Apartment</option>
                <option value="Villa">Villa</option>
                <option value="Penthouse">Penthouse</option>
                <option value="Studio">Studio</option>
                <option value="Plot">Plot</option>
              </select>
              <select
                value={bedrooms}
                onChange={(e) => setBedrooms(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900"
              >
                <option value="">Bedrooms (Any)</option>
                <option value="1">1+ BHK</option>
                <option value="2">2+ BHK</option>
                <option value="3">3+ BHK</option>
                <option value="4">4+ BHK</option>
              </select>
              <input
                type="number"
                placeholder="Max Price (INR)"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0284c7] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0369a1]"
              >
                <Search className="h-4 w-4" />
                Search
              </button>
            </form>
          </div>

          {stats && (
            <div className="mt-6 flex flex-wrap gap-6 text-sm text-white/90">
              <span><strong className="font-bold text-white">{stats.total}</strong> Active Listings</span>
              <span><strong className="font-bold text-white">{stats.available}</strong> Available Now</span>
              <span>Avg. Price <strong className="font-bold text-white">{formatINR(stats.avgPrice)}</strong></span>
            </div>
          )}
        </div>
      </section>

      {/* Featured Properties */}
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold text-[#0f172a] sm:text-3xl">Featured Properties</h2>
            <p className="mt-1 text-sm text-slate-600">Handpicked residences available right now.</p>
          </div>
          <Link to="/properties" className="text-sm font-semibold text-[#0284c7] hover:underline">
            View all listings →
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          {featured.map((p) => (
            <Link
              key={p.id}
              to={`/properties/${p.id}`}
              className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:-translate-y-0.5 hover:shadow-lg"
            >
              <div className="relative h-56 overflow-hidden bg-slate-200">
                <img src={p.image_url} alt={p.name} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" loading="lazy" />
                <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold uppercase text-[#0f172a] shadow-xs">
                  {p.type}
                </span>
                <span className={`absolute right-3 top-3 rounded-full px-3 py-1 text-[11px] font-bold uppercase text-white ${p.status === 'sold' ? 'bg-red-600' : 'bg-emerald-600'}`}>
                  {p.status}
                </span>
              </div>
              <div className="p-5">
                <div className="text-xl font-bold text-[#0f172a]">{formatINR(p.price)}</div>
                <h3 className="mt-1 text-base font-semibold text-slate-900">{p.name}</h3>
                <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500">
                  <MapPin className="h-3.5 w-3.5 text-[#0284c7]" /> {p.location}, {p.city || 'Hyderabad'}
                </p>
                <div className="mt-4 flex items-center gap-4 border-t border-slate-100 pt-3 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1"><BedDouble className="h-4 w-4 text-slate-400" /> {p.bedrooms} Beds</span>
                  <span className="inline-flex items-center gap-1"><Bath className="h-4 w-4 text-slate-400" /> {p.bathrooms ?? 2} Baths</span>
                  <span className="inline-flex items-center gap-1"><Maximize2 className="h-4 w-4 text-slate-400" /> {p.area} sqft</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Popular Locations */}
      <section className="bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold text-[#0f172a] sm:text-3xl">Popular Locations</h2>
          <p className="mt-1 text-sm text-slate-600">Explore top-demand neighborhoods across the city.</p>
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {POPULAR_LOCATIONS.map((loc) => (
              <Link
                key={loc.name}
                to={`/properties?location=${encodeURIComponent(loc.name)}`}
                className="group relative h-52 overflow-hidden rounded-2xl bg-slate-900"
              >
                <img src={loc.img} alt={loc.name} className="h-full w-full object-cover opacity-80 transition duration-300 group-hover:scale-105" loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent" />
                <div className="absolute bottom-4 left-4 text-white">
                  <div className="text-lg font-bold">{loc.name}</div>
                  <div className="text-xs text-slate-200">{loc.city}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose PropertyIndex Pro */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold text-[#0f172a] sm:text-3xl">Why Choose PropertyIndex Pro</h2>
          <p className="mt-2 text-sm text-slate-600">
            Designed for buyers, renters, and property owners who value speed, clarity, and reliability.
          </p>
        </div>
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {[
            { icon: Sparkles, title: 'Instant Smart Search', desc: 'Find properties by neighborhood, budget, bedrooms, or exact Property ID with zero lag.' },
            { icon: ShieldCheck, title: 'Verified Account Security', desc: 'Protected accounts, owner-only listing controls, and persistent cloud storage.' },
            { icon: TrendingUp, title: 'Clear Market Insights', desc: 'Compare pricing, floor area, and availability across prime localities at a glance.' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-[#0284c7]">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-[#0f172a]">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{desc}</p>
            </div>
          ))}
        </div>

        {/* Subtle customer-facing platform capabilities */}
        <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
          <h3 className="text-lg font-bold text-[#0f172a]">How Our Platform Works</h3>
          <p className="mt-1 text-sm text-slate-600">
            Five engineered capabilities working behind the scenes to deliver a fast, dependable property search experience.
          </p>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              ['01', 'Smart Property Indexing', 'Organized records for rapid lookup across every listing.'],
              ['02', 'Search Optimization', 'Balanced retrieval that stays quick as inventory grows.'],
              ['03', 'Reliable Index Updates', 'Smooth, accurate additions, edits, and removals.'],
              ['04', 'Advanced Discovery', 'Range filtering, sorted browsing, and instant details.'],
              ['05', 'Verified Search Quality', 'Continuous checks for accuracy and consistent speed.'],
            ].map(([num, title, desc]) => (
              <div key={num} className="rounded-xl bg-slate-50 p-4">
                <div className="text-xs font-bold text-[#0284c7]">{num}</div>
                <div className="mt-1 text-sm font-bold text-[#0f172a]">{title}</div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recently Added */}
      {recent.length > 0 && (
        <section className="bg-white py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="flex items-end justify-between">
              <h2 className="text-2xl font-bold text-[#0f172a]">Recently Added</h2>
              <Link to="/properties?sortBy=newest" className="text-sm font-semibold text-[#0284c7] hover:underline">Browse all →</Link>
            </div>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {recent.map((p) => (
                <Link key={p.id} to={`/properties/${p.id}`} className="flex items-center gap-4 rounded-xl border border-slate-200 p-3 transition hover:border-[#0284c7]">
                  <img src={p.image_url} alt={p.name} className="h-20 w-24 shrink-0 rounded-lg object-cover" loading="lazy" />
                  <div className="min-w-0">
                    <div className="truncate font-semibold text-[#0f172a]">{p.name}</div>
                    <div className="text-xs text-slate-500">{p.location} · {p.bedrooms} BHK</div>
                    <div className="mt-1 text-sm font-bold text-[#0284c7]">{formatINR(p.price)}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Sample Testimonials */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-[#0f172a]">What Our Users Say</h2>
          <p className="mt-1 text-xs text-slate-500">Illustrative sample testimonials for preview purposes.</p>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
          {SAMPLE_TESTIMONIALS.map((t) => (
            <div key={t.name} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <p className="text-sm leading-relaxed text-slate-700">&ldquo;{t.quote}&rdquo;</p>
              <div className="mt-4 flex items-center gap-2 text-xs">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span className="font-semibold text-[#0f172a]">{t.name}</span>
                <span className="text-slate-400">· {t.role}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
