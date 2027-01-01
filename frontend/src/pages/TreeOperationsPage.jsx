import React, { useState } from 'react';
import { Layers, Play } from 'lucide-react';
import { api } from '../services/api';

const TREES = [
  { id: 'bst', label: 'BST', color: 'border-slate-300 bg-slate-50 text-slate-800' },
  { id: 'avl', label: 'AVL Tree', color: 'border-sky-300 bg-sky-50 text-sky-900' },
  { id: 'rb', label: 'Red-Black Tree', color: 'border-red-300 bg-red-50 text-red-900' },
];

export function TreeOperationsPage() {
  const [searchId, setSearchId] = useState('1003');
  const [rangeLo, setRangeLo] = useState('1002');
  const [rangeHi, setRangeHi] = useState('1015');
  const [order, setOrder] = useState('inorder');
  const [results, setResults] = useState(null);
  const [mode, setMode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const runAcrossAll = async (kind) => {
    setBusy(true);
    setError('');
    setMode(kind);
    try {
      const data = {};
      await Promise.all(
        TREES.map(async (t) => {
          if (kind === 'search') {
            data[t.id] = await api.searchKey(t.id, Number(searchId));
          } else if (kind === 'range') {
            data[t.id] = await api.rangeQuery(t.id, Number(rangeLo), Number(rangeHi));
          } else if (kind === 'minmax') {
            data[t.id] = await api.minmax(t.id, Number(searchId));
          } else if (kind === 'traversal') {
            data[t.id] = await api.traversal(t.id, order);
          }
        })
      );
      setResults(data);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-indigo-800">
          <Layers className="h-3.5 w-3.5" /> SIDE-BY-SIDE C++ EXECUTION
        </span>
        <h1 className="mt-1.5 text-2xl font-bold text-slate-900">Tree Operations Comparator</h1>
        <p className="text-sm text-slate-600">
          Run the exact same operation simultaneously on custom C++17 <strong>BST</strong>,{' '}
          <strong>AVL</strong>, and <strong>Red-Black</strong> trees and compare paths, comparisons, and output.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="text-xs font-bold text-slate-800">Search by Property ID</div>
          <input
            type="number"
            value={searchId}
            onChange={(e) => setSearchId(e.target.value)}
            className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-1.5 font-mono text-sm"
          />
          <button
            type="button"
            disabled={busy}
            onClick={() => runAcrossAll('search')}
            className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#0f172a] py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <Play className="h-3 w-3" /> Search All 3
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="text-xs font-bold text-slate-800">Range Query [lo, hi]</div>
          <div className="mt-2 flex gap-2">
            <input type="number" value={rangeLo} onChange={(e) => setRangeLo(e.target.value)} className="w-full rounded-lg border border-slate-300 px-2 py-1.5 font-mono text-xs" />
            <input type="number" value={rangeHi} onChange={(e) => setRangeHi(e.target.value)} className="w-full rounded-lg border border-slate-300 px-2 py-1.5 font-mono text-xs" />
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={() => runAcrossAll('range')}
            className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#0284c7] py-1.5 text-xs font-semibold text-white hover:bg-[#0369a1]"
          >
            <Play className="h-3 w-3" /> Range All 3
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="text-xs font-bold text-slate-800">Min / Max / Pred / Succ</div>
          <p className="mt-1 text-[11px] text-slate-500">Uses ID {searchId} for pred/succ</p>
          <button
            type="button"
            disabled={busy}
            onClick={() => runAcrossAll('minmax')}
            className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-slate-800 py-1.5 text-xs font-semibold text-white hover:bg-slate-700"
          >
            <Play className="h-3 w-3" /> Compute All 3
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="text-xs font-bold text-slate-800">Tree Traversal</div>
          <select
            value={order}
            onChange={(e) => setOrder(e.target.value)}
            className="mt-2 w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
          >
            <option value="inorder">Inorder (Sorted)</option>
            <option value="preorder">Preorder</option>
            <option value="postorder">Postorder</option>
            <option value="level">Level-Order (BFS Queue)</option>
          </select>
          <button
            type="button"
            disabled={busy}
            onClick={() => runAcrossAll('traversal')}
            className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-600 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            <Play className="h-3 w-3" /> Traverse All 3
          </button>
        </div>
      </div>

      {error && <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

      {results && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {TREES.map((t) => {
            const r = results[t.id];
            return (
              <section key={t.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="mb-3 flex items-center justify-between">
                  <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${t.color}`}>
                    {t.label}
                  </span>
                  {r.operation && (
                    <span className="font-mono text-[11px] text-slate-500">
                      {r.operation.elapsedUs.toFixed(1)} µs
                    </span>
                  )}
                </div>

                {mode === 'search' && (
                  <div className="space-y-1.5 font-mono text-xs">
                    <div className={r.operation.found ? 'font-bold text-emerald-700' : 'font-bold text-red-700'}>
                      {r.operation.found ? `FOUND #${r.operation.record.id}` : 'NOT FOUND'}
                    </div>
                    <div>Comparisons: <strong>{r.operation.comparisons}</strong></div>
                    <div>Height: <strong>{r.after.metrics.height}</strong></div>
                    <div className="rounded bg-slate-900 p-2 text-sky-200">
                      {r.operation.searchPath.join(' → ')}
                    </div>
                  </div>
                )}

                {mode === 'range' && (
                  <div className="space-y-2 font-mono text-xs">
                    <div className="text-slate-600">{r.operation.event}</div>
                    <div className="flex flex-wrap gap-1">
                      {(r.extra || []).map((x) => (
                        <span key={x.id} className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5">
                          {x.id}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {mode === 'minmax' && (
                  <div className="space-y-1 font-mono text-xs">
                    <div>Min: <strong>{r.min?.id ?? '—'}</strong></div>
                    <div>Max: <strong>{r.max?.id ?? '—'}</strong></div>
                    <div>Pred({searchId}): <strong>{r.predecessor?.id ?? 'none'}</strong></div>
                    <div>Succ({searchId}): <strong>{r.successor?.id ?? 'none'}</strong></div>
                  </div>
                )}

                {mode === 'traversal' && (
                  <div className="space-y-2 font-mono text-xs">
                    <div className="text-slate-500 uppercase">{r.order}</div>
                    <div className="flex flex-wrap gap-1">
                      {(r.records || []).map((x) => (
                        <span key={x.id} className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5">
                          {x.id}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
