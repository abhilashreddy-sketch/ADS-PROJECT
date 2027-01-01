import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Lightbulb,
  Play,
  ShieldCheck,
} from 'lucide-react';
import { TreeSvg } from '../components/TreeSvg';
import { getMemberBySlug } from '../data/teamData';
import { api } from '../services/api';

export function MemberContributionPage() {
  const { slug } = useParams();
  const member = getMemberBySlug(slug);

  const [treeData, setTreeData] = useState(null);
  const [validation, setValidation] = useState(null);
  const [benchmarks, setBenchmarks] = useState([]);
  const [searchId, setSearchId] = useState('1003');
  const [lastOp, setLastOp] = useState(null);
  const [opsResult, setOpsResult] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!member) return;
    setLastOp(null);
    setOpsResult(null);
    if (member.treeType === 'bst' || member.treeType === 'avl' || member.treeType === 'rb') {
      api.getTree(member.treeType).then((t) => {
        setTreeData(t);
        setValidation(t.validation);
      }).catch(() => {});
    } else if (member.treeType === 'bench') {
      Promise.all([api.getValidation(), api.getBenchmarks()])
        .then(([v, b]) => {
          setValidation(v);
          setBenchmarks(b.results || []);
        })
        .catch(() => {});
    } else if (member.treeType === 'ops') {
      runSideBySide('inorder');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const runTreeSearch = async () => {
    if (!member || !['bst', 'avl', 'rb'].includes(member.treeType)) return;
    setBusy(true);
    try {
      const res = await api.searchKey(member.treeType, Number(searchId));
      setTreeData(res.after);
      setValidation(res.validation);
      setLastOp(res.operation);
    } finally {
      setBusy(false);
    }
  };

  const runSideBySide = async (order = 'inorder') => {
    setBusy(true);
    try {
      const [b, a, r] = await Promise.all([
        api.traversal('bst', order),
        api.traversal('avl', order),
        api.traversal('rb', order),
      ]);
      setOpsResult({ order, bst: b, avl: a, rb: r });
    } finally {
      setBusy(false);
    }
  };

  if (!member) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Team member not found</h1>
        <Link to="/team" className="mt-4 inline-block text-sm font-semibold text-[#0284c7] hover:underline">
          ← Back to Team Contributions
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#f8fafc] pb-16">
      {/* Hero Banner */}
      <section className={`bg-gradient-to-br ${member.accent} text-white`}>
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <Link to="/team" className="inline-flex items-center gap-1.5 text-xs font-medium text-white/80 hover:text-white">
            <ArrowLeft className="h-3.5 w-3.5" /> All Team Contributions
          </Link>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-xl font-bold">
              {member.initials}
            </div>
            <div>
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold">
                Member {member.number} · Student ID: {member.studentId}
              </span>
              <h1 className="mt-1.5 text-3xl font-bold">{member.name}</h1>
              <p className="text-base text-white/85">{member.title}</p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 pt-8 sm:px-6">
        {/* SECTION A — Member Overview */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2">
            <div>
              <h2 className="text-lg font-bold text-[#0f172a]">Contribution Overview</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{member.description}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">Problem Addressed</h3>
              <p className="mt-1 text-sm text-slate-700">{member.problemAddressed}</p>
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#0f172a]">Key Responsibilities</h3>
              <ul className="mt-2 space-y-2">
                {member.responsibilities.map((r) => (
                  <li key={r} className="flex items-start gap-2 text-sm text-slate-600">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex items-start gap-3 rounded-xl border border-sky-200 bg-sky-50/70 p-4">
              <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-[#0284c7]" />
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wide text-sky-900">What Was Learned</h3>
                <p className="mt-0.5 text-sm text-sky-900/90">{member.learned}</p>
              </div>
            </div>
          </div>

          <aside className="flex flex-col gap-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h3 className="text-sm font-bold text-[#0f172a]">Time &amp; Space Complexity</h3>
              <dl className="mt-3 space-y-2 font-mono text-xs">
                <div className="flex justify-between border-b border-slate-100 pb-1.5">
                  <dt className="text-slate-500">Insert</dt>
                  <dd className="font-semibold text-slate-900">{member.complexity.insert}</dd>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-1.5">
                  <dt className="text-slate-500">Search</dt>
                  <dd className="font-semibold text-slate-900">{member.complexity.search}</dd>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-1.5">
                  <dt className="text-slate-500">Delete</dt>
                  <dd className="font-semibold text-slate-900">{member.complexity.delete}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Space</dt>
                  <dd className="font-semibold text-slate-900">{member.complexity.space}</dd>
                </div>
              </dl>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h3 className="text-sm font-bold text-[#0f172a]">Algorithms &amp; Operations</h3>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {member.operations.map((op) => (
                  <span key={op} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                    {op}
                  </span>
                ))}
              </div>
              <Link
                to={member.demoRoute}
                className="mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#0284c7] py-2.5 text-xs font-semibold text-white hover:bg-[#0369a1]"
              >
                Open Full Interactive Tool <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>
          </aside>
        </section>

        {/* SECTION B — Live Interactive Demonstration (Real Engine Data, No Raw Source Code) */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#0f172a]">Live Interactive Demonstration</h2>
              <p className="text-xs text-slate-500">
                Powered live by the backend indexing engine using your current property records.
              </p>
            </div>
            {validation?.valid !== undefined && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                <ShieldCheck className="h-3.5 w-3.5" />
                {validation.valid ? 'Invariant Verified' : 'Check Failed'}
              </span>
            )}
          </div>

          {['bst', 'avl', 'rb'].includes(member.treeType) && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="number"
                  value={searchId}
                  onChange={(e) => setSearchId(e.target.value)}
                  placeholder="Property ID"
                  className="w-36 rounded-lg border border-slate-300 px-3 py-1.5 font-mono text-sm"
                />
                <button
                  type="button"
                  disabled={busy}
                  onClick={runTreeSearch}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f172a] px-4 py-1.5 text-sm font-semibold text-white hover:bg-slate-800"
                >
                  <Play className="h-3.5 w-3.5" /> Trace Search Path
                </button>
                {treeData && (
                  <span className="ml-auto font-mono text-xs text-slate-600">
                    nodes={treeData.metrics.size} · height={treeData.metrics.height} · rotations={treeData.metrics.rotations}
                  </span>
                )}
              </div>

              {lastOp && (
                <div className="rounded-lg bg-slate-50 px-4 py-2.5 font-mono text-xs text-slate-800">
                  <strong>{lastOp.event}</strong> · {lastOp.comparisons} comparisons · path: {lastOp.searchPath?.join(' → ') || 'none'}
                </div>
              )}

              <TreeSvg treeData={treeData} treeType={member.treeType} searchPath={lastOp?.searchPath || []} />
            </div>
          )}

          {member.treeType === 'ops' && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {['inorder', 'preorder', 'postorder', 'level'].map((ord) => (
                  <button
                    key={ord}
                    type="button"
                    disabled={busy}
                    onClick={() => runSideBySide(ord)}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold capitalize ${
                      opsResult?.order === ord
                        ? 'bg-[#0284c7] text-white'
                        : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {ord === 'level' ? 'Level-Order (Queue BFS)' : ord}
                  </button>
                ))}
              </div>
              {opsResult && (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {[['BST', opsResult.bst], ['AVL Tree', opsResult.avl], ['Red-Black Tree', opsResult.rb]].map(([label, r]) => (
                    <div key={label} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                      <div className="mb-2 text-xs font-bold text-[#0f172a]">{label}</div>
                      <div className="flex flex-wrap gap-1 font-mono text-xs">
                        {(r.records || []).map((x) => (
                          <span key={x.id} className="rounded border border-slate-200 bg-white px-2 py-0.5">{x.id}</span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {member.treeType === 'bench' && (
            <div className="space-y-4">
              {validation && (
                <div className={`rounded-xl border p-4 text-sm font-semibold ${validation.allValid ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-red-200 bg-red-50 text-red-800'}`}>
                  Live Invariant Check: {validation.allValid ? 'ALL PASSED (BST, AVL, Red-Black & Differential Parity)' : 'Issue Detected'}
                </div>
              )}
              {benchmarks.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left font-mono text-xs tabular-nums">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500">
                        <th className="py-2 pr-4">Workload</th>
                        <th className="py-2 pr-4">Size</th>
                        <th className="py-2 pr-4">BST Height</th>
                        <th className="py-2 pr-4">AVL Height</th>
                        <th className="py-2">RB Height</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {benchmarks.slice(0, 6).map((b) => (
                        <tr key={b.id}>
                          <td className="py-2 pr-4 font-semibold">{b.workload}</td>
                          <td className="py-2 pr-4">{b.size.toLocaleString()}</td>
                          <td className="py-2 pr-4">{b.results.find((r) => r?.tree === 'BST')?.height ?? 'skipped'}</td>
                          <td className="py-2 pr-4">{b.results.find((r) => r?.tree === 'AVL')?.height ?? '—'}</td>
                          <td className="py-2">{b.results.find((r) => r?.tree === 'Red-Black')?.height ?? '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-sm text-slate-500">No saved benchmark runs yet. Run one in the Benchmark Lab.</p>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
