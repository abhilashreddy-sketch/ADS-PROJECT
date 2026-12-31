import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '../services/api';

export function ComparisonPage() {
  const [benchmarks, setBenchmarks] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getBenchmarks()
      .then((d) => {
        const list = d.results || [];
        setBenchmarks(list);
        if (list.length > 0) setSelectedId(list[0].id);
      })
      .finally(() => setLoading(false));
  }, []);

  const current = benchmarks.find((b) => b.id === selectedId) || benchmarks[0];
  const validRows = current ? current.results.filter(Boolean) : [];

  const timeChartData = validRows.map((r) => ({
    tree: r.tree,
    Insert: Number(r.insertMs.toFixed(3)),
    SearchHit: Number(r.searchHitMs.toFixed(3)),
    SearchMiss: Number(r.searchMissMs.toFixed(3)),
    Delete: Number(r.deleteMs.toFixed(3)),
    Range: Number(r.rangeMs.toFixed(3)),
    Traversal: Number(r.traversalMs.toFixed(3)),
  }));

  const structureData = validRows.map((r) => ({
    tree: r.tree,
    Height: r.height,
    Rotations: r.rotations,
  }));

  // Scaling line chart across all saved runs for the same workload
  const scalingData = benchmarks
    .filter((b) => current && b.workload === current.workload)
    .slice()
    .sort((a, b) => a.size - b.size)
    .map((b) => {
      const bst = b.results.find((r) => r && r.tree === 'BST');
      const avl = b.results.find((r) => r && r.tree === 'AVL');
      const rb = b.results.find((r) => r && r.tree === 'Red-Black');
      return {
        size: b.size,
        BST: bst ? Number(bst.insertMs.toFixed(2)) : null,
        AVL: avl ? Number(avl.insertMs.toFixed(2)) : null,
        RB: rb ? Number(rb.insertMs.toFixed(2)) : null,
      };
    });

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tree Comparison Dashboard</h1>
          <p className="text-sm text-slate-600">
            Side-by-side comparison using actual C++ benchmark runs — zero invented numbers.
          </p>
        </div>
        {benchmarks.length > 0 && (
          <select
            value={selectedId || ''}
            onChange={(e) => setSelectedId(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs"
          >
            {benchmarks.map((b) => (
              <option key={b.id} value={b.id}>
                {b.workload} · N={b.size.toLocaleString()} · seed={b.seed}
              </option>
            ))}
          </select>
        )}
      </div>

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Loading benchmark results…
        </div>
      ) : !current ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-base font-semibold text-slate-800">No benchmark runs yet</p>
          <p className="mt-1 text-sm text-slate-500">
            Execute a real workload in the Benchmark Lab to compare BST, AVL, and Red-Black trees.
          </p>
          <Link
            to="/benchmark"
            className="mt-4 inline-block rounded-lg bg-[#0284c7] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0369a1]"
          >
            Go to Benchmark Lab
          </Link>
        </div>
      ) : (
        <>
          <div className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs text-sky-900">
            <strong>Run metadata:</strong> workload=<code>{current.workload}</code> · N=
            <code>{current.size.toLocaleString()}</code> · trials=<code>{current.trials}</code> ·
            seed=<code>{current.seed}</code> · {current.note}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
              <h2 className="mb-3 text-sm font-bold text-slate-900">Execution Times (ms)</h2>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={timeChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="tree" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="Insert" fill="#0f172a" />
                    <Bar dataKey="SearchHit" fill="#0ea5e9" />
                    <Bar dataKey="Delete" fill="#dc2626" />
                    <Bar dataKey="Traversal" fill="#10b981" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
              <h2 className="mb-3 text-sm font-bold text-slate-900">Tree Height Comparison</h2>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={structureData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="tree" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="Height" fill="#0284c7" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {scalingData.length >= 2 && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
              <h2 className="mb-3 text-sm font-bold text-slate-900">
                Insert Time Scaling ({current.workload} workload)
              </h2>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={scalingData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="size" />
                    <YAxis unit=" ms" />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="BST" stroke="#0f172a" strokeWidth={2} />
                    <Line type="monotone" dataKey="AVL" stroke="#0ea5e9" strokeWidth={2} />
                    <Line type="monotone" dataKey="RB" stroke="#dc2626" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
            <table className="w-full border-collapse text-left font-mono text-xs tabular-nums">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="px-4 py-3">Tree</th>
                  <th className="px-4 py-3">Height</th>
                  <th className="px-4 py-3">Comparisons</th>
                  <th className="px-4 py-3">Rotations</th>
                  <th className="px-4 py-3">Insert (ms)</th>
                  <th className="px-4 py-3">Hit (ms)</th>
                  <th className="px-4 py-3">Miss (ms)</th>
                  <th className="px-4 py-3">Range (ms)</th>
                  <th className="px-4 py-3">Delete (ms)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {validRows.map((r) => (
                  <tr key={r.tree}>
                    <td className="px-4 py-3 font-sans font-bold">{r.tree}</td>
                    <td className="px-4 py-3">{r.height}</td>
                    <td className="px-4 py-3">{r.comparisons.toLocaleString()}</td>
                    <td className="px-4 py-3">{r.rotations.toLocaleString()}</td>
                    <td className="px-4 py-3">{r.insertMs.toFixed(3)}</td>
                    <td className="px-4 py-3">{r.searchHitMs.toFixed(3)}</td>
                    <td className="px-4 py-3">{r.searchMissMs.toFixed(3)}</td>
                    <td className="px-4 py-3">{r.rangeMs.toFixed(3)}</td>
                    <td className="px-4 py-3">{r.deleteMs.toFixed(3)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Complexity Reference */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="mb-3 text-sm font-bold text-slate-900">Asymptotic Complexity Reference</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-4">Operation</th>
                <th className="py-2 pr-4">BST (Avg / Worst)</th>
                <th className="py-2 pr-4">AVL Tree</th>
                <th className="py-2">Red-Black Tree</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr><td className="py-2 pr-4 font-sans">Search / Insert / Delete</td><td className="py-2 pr-4">O(log n) / O(n)</td><td className="py-2 pr-4">O(log n)</td><td className="py-2">O(log n)</td></tr>
              <tr><td className="py-2 pr-4 font-sans">Height Bound</td><td className="py-2 pr-4">~1.39 log₂n / n</td><td className="py-2 pr-4">≤ 1.44 log₂(n+2)</td><td className="py-2">≤ 2 log₂(n+1)</td></tr>
              <tr><td className="py-2 pr-4 font-sans">Rotations per Insert</td><td className="py-2 pr-4">0</td><td className="py-2 pr-4">≤ 2</td><td className="py-2">≤ 2</td></tr>
              <tr><td className="py-2 pr-4 font-sans">Rotations per Delete</td><td className="py-2 pr-4">0</td><td className="py-2 pr-4">O(log n)</td><td className="py-2">≤ 3</td></tr>
              <tr><td className="py-2 pr-4 font-sans">Inorder Traversal</td><td className="py-2 pr-4">O(n)</td><td className="py-2 pr-4">O(n)</td><td className="py-2">O(n)</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
