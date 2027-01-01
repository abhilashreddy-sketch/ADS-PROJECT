import React, { useEffect, useState } from 'react';
import { CheckCircle2, Play, ShieldCheck, XCircle } from 'lucide-react';
import { api } from '../services/api';

export function ValidationPage() {
  const [report, setReport] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const run = async () => {
    setBusy(true);
    setError('');
    try {
      const res = await api.runValidation();
      setReport(res);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    run();
  }, []);

  const trees = report ? [report.bst, report.avl, report.rb] : [];

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-800">
            <ShieldCheck className="h-3.5 w-3.5" /> LIVE C++17 INVARIANT CHECK
          </span>
          <h1 className="mt-1.5 text-2xl font-bold text-slate-900">Tree Validation Dashboard</h1>
          <p className="text-sm text-slate-600">
            Executes real C++ validators on BST, AVL, and Red-Black trees plus differential parity against a sorted reference.
          </p>
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={run}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0284c7] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0369a1] disabled:opacity-60"
        >
          <Play className="h-4 w-4" />
          {busy ? 'Validating…' : 'Run Validation Now'}
        </button>
      </div>

      {error && <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}

      {report && (
        <>
          <div className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-5 ${report.allValid ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-red-200 bg-red-50 text-red-900'}`}>
            <div className="flex items-center gap-3">
              {report.allValid ? <CheckCircle2 className="h-8 w-8 text-emerald-600" /> : <XCircle className="h-8 w-8 text-red-600" />}
              <div>
                <div className="text-lg font-bold">
                  {report.allValid ? 'ALL TREE INVARIANTS PASSED' : 'VALIDATION FAILURE DETECTED'}
                </div>
                <div className="text-xs opacity-80">
                  Differential parity vs. sorted reference:{' '}
                  <strong>{report.differentialParity ? 'PASS (identical sorted keys across BST, AVL & RB)' : 'FAIL'}</strong>
                </div>
              </div>
            </div>
            {report.checkedAt && (
              <span className="font-mono text-xs opacity-75">
                {new Date(report.checkedAt).toLocaleString()}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {trees.map((t) => (
              <section key={t.treeType} className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-slate-900">{t.treeType}</h2>
                  <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${t.valid ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                    {t.valid ? 'PASS' : 'FAIL'}
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 rounded-lg bg-slate-50 p-3 font-mono text-xs">
                  <div>Nodes: <strong>{t.nodeCount}</strong></div>
                  <div>Height: <strong>{t.height}</strong></div>
                  {t.blackHeight >= 0 && (
                    <div className="col-span-2">Black-Height: <strong>{t.blackHeight}</strong></div>
                  )}
                </div>
                <ul className="mt-3 space-y-1.5 text-xs text-slate-700">
                  {(t.checks || []).map((c) => (
                    <li key={c} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span>{c}</span>
                    </li>
                  ))}
                  {!t.valid && <li className="text-red-700 font-semibold">{t.message}</li>}
                </ul>
              </section>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
