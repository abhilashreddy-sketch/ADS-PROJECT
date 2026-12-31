import React, { useEffect, useState } from 'react';
import { Gauge, Play, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';

const SIZES = [1000, 5000, 10000, 50000, 100000, 200000];

export function BenchmarkLabPage() {
  const [workload, setWorkload] = useState('random');
  const [size, setSize] = useState(10000);
  const [trials, setTrials] = useState(1);
  const [seed, setSeed] = useState(42);
  const [busy, setBusy] = useState(false);
  const [latest, setLatest] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getBenchmarks().then((d) => setHistory(d.results || [])).catch(() => {});
  }, []);

  const handleRun = async () => {
    setBusy(true);
    setError('');
    try {
      const res = await api.runBenchmark({ workload, size, trials, seed });
      setLatest(res);
      setHistory((prev) => [res, ...prev].slice(0, 20));
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Benchmark Laboratory</h1>
        <p className="text-sm text-slate-600">
          Executes the exact same workload against custom C++17 BST, AVL, and Red-Black trees using{' '}
          <code>std::chrono::steady_clock</code> and a fixed random seed for reproducibility.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-slate-600">Workload</span>
            <select
              value={workload}
              onChange={(e) => setWorkload(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="random">Random Order</option>
              <option value="sorted">Sorted Ascending</option>
              <option value="reverse">Reverse Sorted</option>
              <option value="duplicates">Duplicate-Containing</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-slate-600">Dataset Size (keys)</span>
            <select
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              className="rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
            >
              {SIZES.map((s) => (
                <option key={s} value={s}>
                  {s.toLocaleString()}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-slate-600">Trials</span>
            <select
              value={trials}
              onChange={(e) => setTrials(Number(e.target.value))}
              className="rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
            >
              {[1, 2, 3].map((t) => (
                <option key={t} value={t}>
                  {t} trial{t > 1 ? 's' : ''}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-slate-600">Random Seed</span>
            <input
              type="number"
              value={seed}
              onChange={(e) => setSeed(Number(e.target.value))}
              className="rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
            />
          </label>
          <div className="flex items-end">
            <button
              type="button"
              disabled={busy}
              onClick={handleRun}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0284c7] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0369a1] disabled:opacity-60"
            >
              {busy ? (
                <>
                  <Gauge className="h-4 w-4 animate-pulse" /> Running C++…
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" /> Run Benchmark
                </>
              )}
            </button>
          </div>
        </div>
        {error && (
          <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            {error}
          </div>
        )}
      </div>

      {latest && (
        <div className="rounded-xl border border-emerald-200 bg-white p-5 shadow-xs">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-slate-900">
              Latest Result — {latest.workload} (N = {latest.size.toLocaleString()})
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
              <ShieldCheck className="h-3.5 w-3.5" /> Verified C++ Run
            </span>
          </div>
          <p className="mb-3 text-xs text-slate-600">{latest.note}</p>
          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs tabular-nums">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-3">Tree</th>
                  <th className="py-2 pr-3">Height</th>
                  <th className="py-2 pr-3">Comparisons</th>
                  <th className="py-2 pr-3">Rotations</th>
                  <th className="py-2 pr-3">Insert (ms)</th>
                  <th className="py-2 pr-3">Search Hit (ms)</th>
                  <th className="py-2 pr-3">Search Miss (ms)</th>
                  <th className="py-2 pr-3">Range (ms)</th>
                  <th className="py-2 pr-3">Traversal (ms)</th>
                  <th className="py-2">Delete (ms)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {latest.results.map((r, i) =>
                  r ? (
                    <tr key={r.tree}>
                      <td className="py-2 pr-3 font-sans font-bold">{r.tree}</td>
                      <td className="py-2 pr-3">{r.height}</td>
                      <td className="py-2 pr-3">{r.comparisons.toLocaleString()}</td>
                      <td className="py-2 pr-3">{r.rotations.toLocaleString()}</td>
                      <td className="py-2 pr-3">{r.insertMs.toFixed(3)}</td>
                      <td className="py-2 pr-3">{r.searchHitMs.toFixed(3)}</td>
                      <td className="py-2 pr-3">{r.searchMissMs.toFixed(3)}</td>
                      <td className="py-2 pr-3">{r.rangeMs.toFixed(3)}</td>
                      <td className="py-2 pr-3">{r.traversalMs.toFixed(3)}</td>
                      <td className="py-2">{r.deleteMs.toFixed(3)}</td>
                    </tr>
                  ) : (
                    <tr key={i} className="text-slate-400">
                      <td className="py-2 pr-3 font-sans">BST</td>
                      <td colSpan={9} className="py-2">Skipped (sorted/reverse &gt; 25,000 keys would be O(n²) multi-minute wait)</td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* History */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="mb-3 text-sm font-bold text-slate-900">Saved Benchmark History ({history.length})</h2>
        {history.length === 0 ? (
          <p className="text-sm text-slate-500">No saved runs yet.</p>
        ) : (
          <div className="space-y-2">
            {history.map((h) => (
              <div
                key={h.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 font-mono text-xs"
              >
                <span>
                  <strong>{h.workload}</strong> · N={h.size.toLocaleString()} · seed={h.seed} · trials={h.trials}
                </span>
                <span className="text-slate-500">{new Date(h.timestamp).toLocaleString()}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
