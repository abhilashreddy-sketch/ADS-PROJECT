import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Play,
  RotateCcw,
  Search,
  ShieldCheck,
  SkipForward,
  Trash2,
} from 'lucide-react';
import { TreeSvg } from '../components/TreeSvg';
import { api } from '../services/api';

const META = {
  bst: {
    title: 'Binary Search Tree (BST) Visualizer',
    subtitle: 'Iterative stack-safe ordinary BST generated directly from the C++17 engine.',
    notes: [
      'Property: every key in left subtree < node key < every key in right subtree.',
      'Limitation: sorted or reverse-sorted insertions create a skewed O(n) chain.',
      'Deletion: handles leaf, one-child, two-child (inorder successor), and root.',
    ],
  },
  avl: {
    title: 'AVL Tree Visualizer',
    subtitle: 'Strictly height-balanced BST displaying live balance factors (bf = left − right).',
    notes: [
      'LL rotation: right rotate unbalanced node when bf > +1 and left child bf >= 0.',
      'RR rotation: left rotate unbalanced node when bf < −1 and right child bf <= 0.',
      'LR / RL rotations: double rotation (child first, then parent) for zig-zag cases.',
    ],
  },
  rb: {
    title: 'Red-Black Tree Visualizer',
    subtitle: 'CLRS-style Red-Black Tree with black NIL sentinel, recoloring, and full deletion fix-up.',
    notes: [
      'Root and NIL sentinel are always BLACK; no RED node may have a RED child.',
      'Every root-to-NIL path contains the exact same number of BLACK nodes (black-height).',
      'Insertion & deletion fix-up restore balance via recoloring + left/right rotations.',
    ],
  },
};

export function TreeVisualizerPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const paramTree = searchParams.get('tree');
  const treeType = ['bst', 'avl', 'rb'].includes(paramTree) ? paramTree : 'bst';
  const info = META[treeType];
  const selectTree = (t) => setSearchParams({ tree: t });
  const [treeData, setTreeData] = useState(null);
  const [beforeTree, setBeforeTree] = useState(null);
  const [validation, setValidation] = useState(null);
  const [keyInput, setKeyInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [lastOp, setLastOp] = useState(null);
  const [stepIdx, setStepIdx] = useState(null);
  const [traversalOrder, setTraversalOrder] = useState('inorder');
  const [traversalList, setTraversalList] = useState([]);
  const [minmax, setMinmax] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const [t, tr] = await Promise.all([
        api.getTree(treeType),
        api.traversal(treeType, traversalOrder),
      ]);
      setTreeData(t);
      setValidation(t.validation);
      setTraversalList(tr.records || []);
      setBeforeTree(null);
      setLastOp(null);
      setStepIdx(null);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [treeType]);

  const handleOp = async (action) => {
    const id = Number(keyInput);
    if (!Number.isInteger(id) || id <= 0) {
      setError('Enter a valid positive integer Property ID.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      let res;
      if (action === 'insert') {
        res = await api.insertKey(treeType, { id, name: nameInput || `Property ${id}` });
      } else if (action === 'search') {
        res = await api.searchKey(treeType, id);
      } else {
        res = await api.deleteKey(treeType, id);
      }
      setBeforeTree(action !== 'search' ? res.before : null);
      setTreeData(res.after);
      setValidation(res.validation);
      setLastOp(res.operation);
      setStepIdx(res.operation.searchPath?.length ? res.operation.searchPath.length - 1 : null);
      const tr = await api.traversal(treeType, traversalOrder);
      setTraversalList(tr.records || []);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleTraversal = async (order) => {
    setTraversalOrder(order);
    try {
      const tr = await api.traversal(treeType, order);
      setTraversalList(tr.records || []);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    }
  };

  const handleMinMax = async () => {
    try {
      const id = Number(keyInput) || 1003;
      const res = await api.minmax(treeType, id);
      setMinmax({ key: id, ...res });
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    }
  };

  const handleReset = async () => {
    if (!window.confirm('Reset dataset back to the 10 default properties across all trees?')) return;
    setBusy(true);
    try {
      await api.resetTrees();
      await load();
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleRunValidation = async () => {
    setBusy(true);
    setError('');
    try {
      const v = await api.runValidation();
      setValidation(v[treeType]);
      setLastOp({
        event: v.allValid
          ? `All 3 tree invariants valid · differential parity=${v.differentialParity}`
          : `Validation issue: ${v[treeType]?.message}`,
        comparisons: 0,
        rotations: 0,
        recolorings: 0,
        elapsedUs: 0,
        searchPath: [],
      });
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleQuickDemo = async (keys, label) => {
    setBusy(true);
    setError('');
    try {
      let lastRes = null;
      for (const k of keys) {
        lastRes = await api.insertKey(treeType, { id: k, name: `${label} ${k}`, persist: true });
      }
      if (lastRes) {
        setBeforeTree(lastRes.before);
        setTreeData(lastRes.after);
        setValidation(lastRes.validation);
        setLastOp({
          ...lastRes.operation,
          event: `${label}: ${lastRes.operation.event}`,
        });
        setStepIdx(lastRes.operation.searchPath?.length ? lastRes.operation.searchPath.length - 1 : null);
      }
      const tr = await api.traversal(treeType, traversalOrder);
      setTraversalList(tr.records || []);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setBusy(false);
    }
  };

  const playStepAnimation = () => {
    if (!lastOp?.searchPath?.length) return;
    setStepIdx(0);
    lastOp.searchPath.forEach((_, idx) => {
      setTimeout(() => setStepIdx(idx), (idx + 1) * 550);
    });
  };

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-8 sm:px-6">
      {/* Unified 3-Tab Switcher */}
      <div className="inline-flex w-fit rounded-lg border border-slate-200 bg-white p-1 shadow-xs" role="tablist" aria-label="Select tree structure">
        {[
          { id: 'bst', label: 'BST' },
          { id: 'avl', label: 'AVL Tree' },
          { id: 'rb', label: 'Red-Black Tree' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={treeType === tab.id}
            onClick={() => selectTree(tab.id)}
            className={`rounded-md px-4 py-1.5 text-sm font-semibold transition-colors ${
              treeType === tab.id
                ? 'bg-[#0f172a] text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{info.title}</h1>
          <p className="text-sm text-slate-600">{info.subtitle}</p>
        </div>
        <div className="flex items-center gap-2">
          {validation && (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                validation.valid
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-red-100 text-red-800'
              }`}
            >
              <ShieldCheck className="h-4 w-4" />
              {validation.valid ? 'Invariants Valid' : 'Violation Detected'}
            </span>
          )}
          <button
            type="button"
            disabled={busy}
            onClick={handleRunValidation}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
          >
            <ShieldCheck className="h-3.5 w-3.5" /> Validate All
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Tree
          </button>
        </div>
      </div>

      {/* Interactive Controls */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-end gap-2.5">
          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-semibold text-slate-500">Property ID (key)</span>
            <input
              type="number"
              placeholder="e.g. 1030"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              className="w-36 rounded-lg border border-slate-300 px-3 py-1.5 font-mono text-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-medium text-slate-500">Name (for insert)</span>
            <input
              placeholder="Optional label"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="w-44 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
            />
          </label>
          <button
            type="button"
            disabled={busy}
            onClick={() => handleOp('insert')}
            className="rounded-lg bg-[#0284c7] px-3.5 py-2 text-sm font-semibold text-white hover:bg-[#0369a1]"
          >
            Insert
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => handleOp('search')}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            <Search className="h-3.5 w-3.5" /> Search
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => handleOp('delete')}
            className="inline-flex items-center gap-1 rounded-lg border border-red-300 bg-red-50 px-3.5 py-2 text-sm font-semibold text-red-700 hover:bg-red-100"
          >
            <Trash2 className="h-3.5 w-3.5" /> Delete
          </button>
          <button
            type="button"
            onClick={handleMinMax}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Min / Max / Pred / Succ
          </button>

          {lastOp?.searchPath?.length > 0 && (
            <div className="ml-auto flex items-center gap-1.5">
              <button
                type="button"
                onClick={playStepAnimation}
                className="inline-flex items-center gap-1 rounded-lg border border-sky-300 bg-sky-50 px-2.5 py-1.5 text-xs font-semibold text-sky-800"
              >
                <Play className="h-3.5 w-3.5" /> Animate Path
              </button>
              <button
                type="button"
                onClick={() =>
                  setStepIdx((prev) =>
                    prev === null ? 0 : Math.min(lastOp.searchPath.length - 1, prev + 1)
                  )
                }
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700"
              >
                <SkipForward className="h-3.5 w-3.5" /> Step
              </button>
            </div>
          )}
        </div>

        {error && (
          <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-700">
            {error}
          </div>
        )}

        {lastOp && (
          <div className="mt-3 flex flex-wrap items-center gap-3 rounded-lg bg-slate-900 px-4 py-2.5 font-mono text-xs text-sky-200">
            <span className="font-semibold text-white">{lastOp.event}</span>
            <span>·</span>
            <span>cmp={lastOp.comparisons}</span>
            <span>rot={lastOp.rotations}</span>
            {treeType === 'rb' && <span>recolor={lastOp.recolorings}</span>}
            <span>{lastOp.elapsedUs.toFixed(1)} µs</span>
            {lastOp.searchPath?.length > 0 && (
              <span className="text-emerald-300">path: {lastOp.searchPath.join(' → ')}</span>
            )}
          </div>
        )}

        {/* Quick one-click rotation / fix-up triggers */}
        {(treeType === 'avl' || treeType === 'rb') && (
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
            <span className="text-[11px] font-semibold text-slate-500">
              {treeType === 'avl' ? 'Quick Rotation Demos:' : 'Quick RB Fix-Up Demos:'}
            </span>
            {treeType === 'avl' ? (
              <>
                <button type="button" disabled={busy} onClick={() => handleQuickDemo([1040, 1035, 1030], 'LL Demo')} className="rounded-md border border-sky-200 bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-800 hover:bg-sky-100">Trigger LL</button>
                <button type="button" disabled={busy} onClick={() => handleQuickDemo([1050, 1055, 1060], 'RR Demo')} className="rounded-md border border-sky-200 bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-800 hover:bg-sky-100">Trigger RR</button>
                <button type="button" disabled={busy} onClick={() => handleQuickDemo([1070, 1062, 1066], 'LR Demo')} className="rounded-md border border-sky-200 bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-800 hover:bg-sky-100">Trigger LR</button>
                <button type="button" disabled={busy} onClick={() => handleQuickDemo([1080, 1088, 1084], 'RL Demo')} className="rounded-md border border-sky-200 bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-800 hover:bg-sky-100">Trigger RL</button>
              </>
            ) : (
              <>
                <button type="button" disabled={busy} onClick={() => handleQuickDemo([1030, 1040, 1050], 'RB Fix-Up')} className="rounded-md border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-800 hover:bg-red-100">Insert Recolor / Rotate</button>
                <button type="button" disabled={busy} onClick={() => handleQuickDemo([1060, 1055, 1058], 'RB Zig-Zag')} className="rounded-md border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-800 hover:bg-red-100">Trigger Double Rotation</button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Stats Strip */}
      {treeData && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-lg border border-slate-200 bg-white p-3">
            <div className="text-[11px] text-slate-500">Node Count</div>
            <div className="font-mono text-xl font-bold tabular-nums">{treeData.metrics.size}</div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-3">
            <div className="text-[11px] text-slate-500">Tree Height</div>
            <div className="font-mono text-xl font-bold tabular-nums">{treeData.metrics.height}</div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-3">
            <div className="text-[11px] text-slate-500">Comparisons</div>
            <div className="font-mono text-xl font-bold tabular-nums">{treeData.metrics.comparisons}</div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-3">
            <div className="text-[11px] text-slate-500">
              {treeType === 'rb' ? 'Rotations / Black-H' : 'Total Rotations'}
            </div>
            <div className="font-mono text-xl font-bold tabular-nums">
              {treeType === 'rb'
                ? `${treeData.metrics.rotations} / ${validation?.blackHeight ?? '—'}`
                : treeData.metrics.rotations}
            </div>
          </div>
        </div>
      )}

      {/* Main Live Tree Visualization */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-slate-900">
            {beforeTree ? 'After Operation (Live C++ State)' : 'Live C++ Tree Structure'}
          </h2>
          <div className="flex flex-wrap gap-3 text-[11px] text-slate-600">
            <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-[#38bdf8]" /> Search path</span>
            <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-[#22c55e]" /> Target node</span>
            <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-[#f59e0b]" /> Changed/rotated</span>
          </div>
        </div>
        <TreeSvg
          treeData={treeData}
          treeType={treeType}
          searchPath={lastOp?.searchPath || []}
          changedKeys={lastOp?.changedKeys || []}
          activeStepIndex={stepIdx}
        />
      </div>

      {/* Before Structure for Comparison */}
      {beforeTree && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-4">
          <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-amber-800">
            Before Operation (Structure Comparison)
          </h3>
          <TreeSvg treeData={beforeTree} treeType={treeType} />
        </div>
      )}

      {minmax && (
        <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-white p-4 font-mono text-xs sm:grid-cols-4">
          <div><div className="text-slate-500">Minimum</div><div className="font-bold">{minmax.min ? `#${minmax.min.id} ${minmax.min.name}` : '—'}</div></div>
          <div><div className="text-slate-500">Maximum</div><div className="font-bold">{minmax.max ? `#${minmax.max.id} ${minmax.max.name}` : '—'}</div></div>
          <div><div className="text-slate-500">Pred({minmax.key})</div><div className="font-bold">{minmax.predecessor ? `#${minmax.predecessor.id}` : 'none'}</div></div>
          <div><div className="text-slate-500">Succ({minmax.key})</div><div className="font-bold">{minmax.successor ? `#${minmax.successor.id}` : 'none'}</div></div>
        </div>
      )}

      {/* Traversals + Algorithm Notes */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900">Traversals</h2>
            <div className="flex gap-1">
              {['inorder', 'preorder', 'postorder', 'level'].map((ord) => (
                <button
                  key={ord}
                  type="button"
                  onClick={() => handleTraversal(ord)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium capitalize ${
                    traversalOrder === ord
                      ? 'bg-[#0284c7] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {ord === 'level' ? 'Level-Order' : ord}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5 font-mono text-xs">
            {traversalList.map((item) => (
              <span key={item.id} className="rounded border border-slate-200 bg-slate-50 px-2 py-1">
                {item.id}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <h2 className="mb-2 text-sm font-bold text-slate-900">Key Rules &amp; Invariant Checks</h2>
          <ul className="space-y-1.5 text-xs text-slate-700">
            {info.notes.map((n) => (
              <li key={n} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0284c7]" />
                <span>{n}</span>
              </li>
            ))}
            {validation?.checks?.map((c) => (
              <li key={c} className="flex items-start gap-2 text-emerald-700">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{c}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
