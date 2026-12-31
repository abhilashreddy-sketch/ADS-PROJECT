import React from 'react';

export function DocsPage() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-5 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Documentation</h1>
        <p className="text-sm text-slate-600">
          Clear technical reference for PropertyIndex Pro — designed for easy demonstration and viva explanation.
        </p>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="text-base font-bold text-slate-900">1. Project Overview</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
          PropertyIndex Pro indexes unique property records by <strong>Property ID</strong> using three
          custom C++17 search tree implementations — <strong>BST</strong>, <strong>AVL Tree</strong>, and{' '}
          <strong>Red-Black Tree</strong> — without substituting library ordered containers like{' '}
          <code>std::map</code> or <code>std::set</code>.
        </p>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="text-base font-bold text-slate-900">2. System Architecture</h2>
        <pre className="mt-2 overflow-x-auto rounded-lg bg-[#0f172a] p-4 font-mono text-xs text-sky-200">
{`React + Vite + Tailwind + Recharts (localhost:5173)
        |  REST JSON (Axios)
Node.js + Express API (localhost:5000)
        |  Safe stdin/stdout child process (JSON out)
C++17 Custom Engine (property_index_cli.exe)
  ├── BST (Iterative, stack-safe for 200k+ sorted keys)
  ├── AVLTree (LL / RR / LR / RL rotations)
  └── RBTree (CLRS black NIL sentinel + insert/delete fix-ups)`}
        </pre>
      </section>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900">3. BST</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            Simple ordering: left subtree keys &lt; node &lt; right subtree keys. No rebalancing, so sorted
            input creates a skewed chain of height <code>n</code>. Implemented iteratively to stay stack-safe.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900">4. AVL Tree</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            Tracks height at every node and keeps <code>balanceFactor = h(left) − h(right)</code> in{' '}
            <code>{'{-1, 0, +1}'}</code> after every insert and delete using LL, RR, LR, and RL rotations.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900">5. Red-Black Tree</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            Uses color rules (root &amp; NIL sentinel BLACK, no red-red parent-child, equal black-height) to
            guarantee <code>O(log n)</code> height with fewer rotations during frequent writes.
          </p>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="text-base font-bold text-slate-900">6. Algorithms &amp; Rotations</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed text-slate-600">
          <li><strong>AVL LL / RR:</strong> Single right or left rotation fixes outer straight-line imbalance.</li>
          <li><strong>AVL LR / RL:</strong> Double rotation straightens a zig-zag path (child first, then parent).</li>
          <li><strong>RB Insert Fix-Up:</strong> Red uncle → recolor; black uncle → rotate + recolor; root forced BLACK.</li>
          <li><strong>RB Delete Fix-Up:</strong> Runs when a BLACK node is spliced out, resolving double-black via 4 CLRS cases.</li>
          <li><strong>Traversals:</strong> Inorder (sorted), preorder, postorder, and queue-based level-order BFS.</li>
        </ul>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="text-base font-bold text-slate-900">7. Time Complexity</h2>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-1.5 pr-4">Operation</th>
                <th className="py-1.5 pr-4">BST (Avg / Worst)</th>
                <th className="py-1.5 pr-4">AVL</th>
                <th className="py-1.5">Red-Black</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr><td className="py-1.5 pr-4 font-sans">Search / Insert / Delete</td><td className="py-1.5 pr-4">O(log n) / O(n)</td><td className="py-1.5 pr-4">O(log n)</td><td className="py-1.5">O(log n)</td></tr>
              <tr><td className="py-1.5 pr-4 font-sans">Height Bound</td><td className="py-1.5 pr-4">~1.39 log₂n / n</td><td className="py-1.5 pr-4">≤ 1.44 log₂(n+2)</td><td className="py-1.5">≤ 2 log₂(n+1)</td></tr>
              <tr><td className="py-1.5 pr-4 font-sans">Inorder / Level-Order</td><td className="py-1.5 pr-4">O(n)</td><td className="py-1.5 pr-4">O(n)</td><td className="py-1.5">O(n)</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="text-base font-bold text-slate-900">8. Benchmark Methodology</h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            All workloads (<code>random</code>, <code>sorted</code>, <code>reverse</code>, <code>duplicates</code>)
            run inside C++17 using <code>std::chrono::steady_clock</code> and a fixed <code>std::mt19937</code> seed
            so all three trees process identical datasets reproducibly.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="text-base font-bold text-slate-900">9. Testing, Validation &amp; Viva</h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            Automated C++ tests verify edge cases, LL/RR/LR/RL rotations, differential parity against a sorted
            reference, and <strong>200,000 unique keys</strong> (938 assertions passed). Standalone viva files and
            32 Q&amp;As live in <code>viva-cpp/</code>.
          </p>
        </div>
      </section>
    </div>
  );
}
