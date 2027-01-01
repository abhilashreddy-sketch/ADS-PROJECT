import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Code2, Copy, ExternalLink, FileCode } from 'lucide-react';
import { api } from '../services/api';

export function CodeExplorerPage() {
  const [files, setFiles] = useState([]);
  const [selectedId, setSelectedId] = useState('hpp');
  const [doc, setDoc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getSourceFiles()
      .then((res) => {
        setFiles(res.files || []);
        const first = (res.files || []).find((f) => f.available);
        if (first) setSelectedId(first.id);
      })
      .catch((err) => setError(err.response?.data?.error || err.message));
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    setLoading(true);
    setError('');
    api
      .getSourceFile(selectedId)
      .then((res) => setDoc(res))
      .catch((err) => setError(err.response?.data?.error || err.message))
      .finally(() => setLoading(false));
  }, [selectedId]);

  const handleCopy = () => {
    if (!doc?.content) return;
    navigator.clipboard.writeText(doc.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const groups = ['cpp-engine', 'cpp-contributions'];

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-sky-800">
            <Code2 className="h-3.5 w-3.5" /> LIVE REPOSITORY SOURCE
          </span>
          <h1 className="mt-1.5 text-2xl font-bold text-slate-900">C++17 Code Explorer</h1>
          <p className="text-sm text-slate-600">
            Reads the actual custom C++17 source files directly from the server — zero duplicated or fake snippets.
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/visualizer?tree=avl" className="inline-flex items-center gap-1.5 rounded-lg bg-[#0284c7] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0369a1]">
            Open Visualizer <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[300px_minmax(0,1fr)]">
        {/* File Tree */}
        <aside className="flex h-fit flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          {groups.map((grp) => (
            <div key={grp}>
              <div className="mb-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {grp}/
              </div>
              <div className="flex flex-col gap-1">
                {files
                  .filter((f) => f.group === grp)
                  .map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setSelectedId(f.id)}
                      className={`flex items-start gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition ${
                        selectedId === f.id
                          ? 'border-[#0284c7] bg-sky-50 text-slate-900 font-semibold'
                          : 'border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <FileCode className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0284c7]" />
                      <div className="min-w-0">
                        <div className="truncate">{f.title}</div>
                        <div className="truncate font-mono text-[10px] font-normal text-slate-400">
                          {f.path.split('/').pop()}
                        </div>
                      </div>
                    </button>
                  ))}
              </div>
            </div>
          ))}
        </aside>

        {/* Code Viewer */}
        <div className="flex min-w-0 flex-col gap-4">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
          )}

          {doc && (
            <>
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">{doc.title}</h2>
                    <p className="font-mono text-xs text-[#0284c7]">{doc.path} · {doc.lines} lines</p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-3 py-1 font-mono text-[11px] font-medium text-slate-700">
                    {doc.complexity}
                  </span>
                </div>
                <p className="mt-2 text-sm text-slate-600">{doc.summary}</p>
                {doc.functions?.length > 0 && (
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-semibold text-slate-500">Key functions:</span>
                    {doc.functions.map((fn) => (
                      <code key={fn} className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px] text-slate-800">
                        {fn}
                      </code>
                    ))}
                  </div>
                )}
              </div>

              <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#0b1220] shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-800 bg-[#0f172a] px-4 py-2 font-mono text-xs text-slate-400">
                  <span>{doc.path}</span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2 py-0.5 text-[11px] text-slate-200 hover:border-[#38bdf8]"
                  >
                    {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>
                {loading ? (
                  <div className="p-8 text-center font-mono text-xs text-slate-400">Loading source…</div>
                ) : (
                  <pre className="max-h-[620px] overflow-auto p-4 font-mono text-[12px] leading-relaxed text-slate-100">
                    <code>{doc.content}</code>
                  </pre>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
