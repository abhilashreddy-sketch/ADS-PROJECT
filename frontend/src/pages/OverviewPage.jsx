import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Building2,
  CheckCircle2,
  Gauge,
  GitFork,
  Play,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { api, formatINR } from '../services/api';

export function OverviewPage() {
  const [propsStats, setPropsStats] = useState(null);
  const [trees, setTrees] = useState(null);
  const [benchmarks, setBenchmarks] = useState([]);
  const [demoOut, setDemoOut] = useState('Click "Run C++ Demo" to execute the compiled custom tree engine.');
  const [busyDemo, setBusyDemo] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const [p, t, b] = await Promise.all([
        api.getProperties(),
        api.getAllTrees(),
        api.getBenchmarks(),
      ]);
      setPropsStats(p.stats);
      setTrees(t);
      setBenchmarks(b.results || []);
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to reach Express backend.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const runDemo = async () => {
    setBusyDemo(true);
    try {
      const text = await api.engineDemo();
      setDemoOut(text);
    } catch (err) {
      setDemoOut(`Error: ${err.response?.data?.error || err.message}`);
    } finally {
      setBusyDemo(false);
    }
  };

  const bstM = trees?.bst?.metrics;
  const avlM = trees?.avl?.metrics;
  const rbM = trees?.rb?.metrics;
  const totalComparisons = (bstM?.comparisons || 0) + (avlM?.comparisons || 0) + (rbM?.comparisons || 0);
  const totalRotations = (avlM?.rotations || 0) + (rbM?.rotations || 0);
  const lastBm = benchmarks[0] || null;

  return (
    <div className="flex flex-col gap-6 pb-12">
      {/* Preserved Dark Navy Hero */}
      <section className="bg-gradient-to-br from-[#0b1220] via-[#0f172a] to-[#1e293b] text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#38bdf8]/40 bg-[#0ea5e9]/10 px-3 py-1 font-mono text-[11px] font-medium tracking-wider text-[#38bdf8]">
              ADVANCED DATA STRUCTURES PROJECT 03
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">
              Search smarter.
              <br />
              <span className="text-[#38bdf8]">Understand the structure.</span>
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
              A complete real-world property indexing engine built on custom C++17{' '}
              <strong>Binary Search</strong>, <strong>AVL</strong>, and <strong>Red-Black</strong>{' '}
              trees. Zero STL tree substitutes — inspect real structures, balance factors, node
              colors, invariants, and 200,000+ key benchmarks live.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={runDemo}
                disabled={busyDemo}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0ea5e9] px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-[#38bdf8] disabled:opacity-60"
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                {busyDemo ? 'Running C++ Engine…' : 'Run C++ demo'}
              </button>
              <Link
                to="/benchmark"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-600 bg-slate-800/70 px-5 py-2.5 text-sm font-semibold text-white transition hover:border-[#38bdf8] hover:text-[#38bdf8]"
              >
                <Gauge className="h-4 w-4" aria-hidden="true" />
                Open Benchmark Lab
              </Link>
              <button
                type="button"
                onClick={loadDashboard}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3.5 py-2.5 text-sm text-slate-300 transition hover:bg-slate-800 hover:text-white"
                aria-label="Refresh dashboard statistics"
              >
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 sm:px-6">
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <strong>Backend Error:</strong> {error}
          </div>
        )}

        {/* Real Statistics Strip */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Total / Active Records</span>
              <Building2 className="h-4 w-4 text-[#0284c7]" />
            </div>
            <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900">
              {propsStats ? propsStats.total : '—'}
            </div>
            <div className="mt-1 text-xs text-slate-500">
              Synchronized across BST, AVL &amp; RB
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Average Property Price</span>
              <TrendingUp className="h-4 w-4 text-emerald-600" />
            </div>
            <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900">
              {propsStats ? formatINR(propsStats.avgPrice) : '—'}
            </div>
            <div className="mt-1 font-mono text-[11px] text-slate-500 tabular-nums">
              {propsStats
                ? `${formatINR(propsStats.minPrice)} – ${formatINR(propsStats.maxPrice)}`
                : 'Loading…'}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Tree Heights (BST / AVL / RB)</span>
              <GitFork className="h-4 w-4 text-indigo-600" />
            </div>
            <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900">
              {trees ? `${bstM.height} / ${avlM.height} / ${rbM.height}` : '—'}
            </div>
            <div className="mt-1 text-xs text-slate-500">
              Computed live by C++17 engine
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Comparisons / Rotations</span>
              <Activity className="h-4 w-4 text-amber-600" />
            </div>
            <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900">
              {trees ? `${totalComparisons} / ${totalRotations}` : '—'}
            </div>
            <div className="mt-1 flex items-center gap-1 text-xs text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {trees?.validation?.bst?.valid &&
              trees?.validation?.avl?.valid &&
              trees?.validation?.rb?.valid
                ? 'All 3 tree invariants valid'
                : 'Checking invariants…'}
            </div>
          </div>
        </section>

        {/* Three Tree Cards */}
        <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            {
              to: '/visualizer?tree=bst',
              title: 'Binary Search Tree (BST)',
              badge: 'Unbalanced',
              badgeClass: 'bg-slate-100 text-slate-700',
              desc: 'Simple left < root < right ordering. Fast on random data, but degrades to O(n) height on sorted input. Implemented iteratively to handle 200k+ skewed keys safely.',
              metrics: bstM,
              valid: trees?.validation?.bst?.valid,
            },
            {
              to: '/visualizer?tree=avl',
              title: 'AVL Tree',
              badge: 'Strict Balance',
              badgeClass: 'bg-sky-100 text-sky-800',
              desc: 'Maintains balance factor in {-1, 0, +1} at every node using LL, RR, LR, and RL rotations after every insert and delete.',
              metrics: avlM,
              valid: trees?.validation?.avl?.valid,
            },
            {
              to: '/visualizer?tree=rb',
              title: 'Red-Black Tree',
              badge: 'CLRS Color Rules',
              badgeClass: 'bg-red-100 text-red-800',
              desc: 'Black NIL sentinel, root always black, no red-red parent-child, equal black-height on every root-to-leaf path. Fewer rotations than AVL on writes.',
              metrics: rbM,
              valid: trees?.validation?.rb?.valid,
            },
          ].map((card) => (
            <Link
              key={card.to}
              to={card.to}
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-[#0ea5e9] hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${card.badgeClass}`}>
                    {card.badge}
                  </span>
                  {card.valid && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                      <ShieldCheck className="h-3.5 w-3.5" /> Valid
                    </span>
                  )}
                </div>
                <h2 className="mt-3 text-lg font-bold text-slate-900">{card.title}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{card.desc}</p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 font-mono text-xs text-slate-600 tabular-nums">
                <span>
                  h={card.metrics?.height ?? '—'} · cmp={card.metrics?.comparisons ?? '—'} · rot={card.metrics?.rotations ?? '—'}
                </span>
                <span className="inline-flex items-center gap-1 font-sans font-semibold text-[#0284c7] group-hover:translate-x-0.5 transition">
                  View Tree <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </section>

        {/* Last Benchmark + C++ Terminal */}
        <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">Last Benchmark Summary</h2>
              <Link to="/comparison" className="text-xs font-semibold text-[#0284c7] hover:underline">
                View Comparison →
              </Link>
            </div>
            {lastBm ? (
              <div className="mt-3 space-y-3">
                <div className="flex flex-wrap gap-2 font-mono text-xs text-slate-600">
                  <span className="rounded bg-slate-100 px-2 py-0.5">workload: {lastBm.workload}</span>
                  <span className="rounded bg-slate-100 px-2 py-0.5">N = {lastBm.size.toLocaleString()}</span>
                  <span className="rounded bg-slate-100 px-2 py-0.5">seed: {lastBm.seed}</span>
                </div>
                <table className="w-full text-left font-mono text-xs tabular-nums">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-1.5">Tree</th>
                      <th className="py-1.5">Height</th>
                      <th className="py-1.5">Insert (ms)</th>
                      <th className="py-1.5">Rotations</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lastBm.results.map((r, i) =>
                      r ? (
                        <tr key={r.tree} className="border-b border-slate-100">
                          <td className="py-1.5 font-semibold">{r.tree}</td>
                          <td className="py-1.5">{r.height}</td>
                          <td className="py-1.5">{r.insertMs.toFixed(2)}</td>
                          <td className="py-1.5">{r.rotations.toLocaleString()}</td>
                        </tr>
                      ) : (
                        <tr key={i} className="border-b border-slate-100 text-slate-400">
                          <td className="py-1.5">BST</td>
                          <td className="py-1.5" colSpan={3}>Skipped (skewed O(n²) cap)</td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="mt-4 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-600">
                No benchmark saved yet. Run a reproducible workload in the{' '}
                <Link to="/benchmark" className="font-semibold text-[#0284c7] hover:underline">
                  Benchmark Lab
                </Link>{' '}
                (up to 200,000+ keys) to populate real timings here.
              </div>
            )}
          </div>

          {/* Engine Output Terminal */}
          <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#0f172a] text-slate-200 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-4 py-2.5 font-mono text-xs text-slate-400">
              <span>ENGINE OUTPUT · property_index.exe</span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
              </span>
            </div>
            <pre className="max-h-60 overflow-auto p-4 font-mono text-xs leading-relaxed text-sky-200">
              {demoOut}
            </pre>
          </div>
        </section>
      </div>
    </div>
  );
}
