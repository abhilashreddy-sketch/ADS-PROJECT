import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, ShieldCheck, Search } from 'lucide-react';

export function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <h1 className="text-3xl font-bold text-[#0f172a]">About PropertyIndex Pro</h1>
      <p className="mt-3 text-base leading-relaxed text-slate-600">
        PropertyIndex Pro is a modern real-estate search and management platform designed to help homebuyers, tenants, and property owners discover, compare, and manage listings effortlessly.
      </p>

      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <Search className="h-6 w-6 text-[#0284c7]" />
          <h2 className="mt-3 text-base font-bold text-[#0f172a]">Fast, Accurate Search</h2>
          <p className="mt-1.5 text-sm text-slate-600">Filter by location, budget, property type, bedrooms, or exact Property ID with instant results.</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <Building2 className="h-6 w-6 text-[#0284c7]" />
          <h2 className="mt-3 text-base font-bold text-[#0f172a]">Complete Listing Control</h2>
          <p className="mt-1.5 text-sm text-slate-600">Publish new listings, manage availability status, and keep your favorite homes organized in one dashboard.</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <ShieldCheck className="h-6 w-6 text-[#0284c7]" />
          <h2 className="mt-3 text-base font-bold text-[#0f172a]">Built for Reliability</h2>
          <p className="mt-1.5 text-sm text-slate-600">Secure authentication, owner-level edit permissions, and high-speed backend indexing keep everything dependable.</p>
        </div>
      </div>

      <div className="mt-10 rounded-2xl bg-[#0f172a] p-8 text-white">
        <h2 className="text-xl font-bold">Ready to find your next property?</h2>
        <p className="mt-1.5 text-sm text-slate-300">Explore our live listings or create an account to start saving favorites.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link to="/properties" className="rounded-lg bg-[#0284c7] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0369a1]">Explore Listings</Link>
          <Link to="/register" className="rounded-lg border border-slate-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800">Create Account</Link>
        </div>
      </div>
    </div>
  );
}
