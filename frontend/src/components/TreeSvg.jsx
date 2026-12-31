import React from 'react';

function layoutTree(root) {
  if (!root) return { nodes: [], edges: [], width: 640, height: 220 };
  const nodes = [];
  const edges = [];
  let leafX = 0;

  function assign(node, depth) {
    if (!node) return null;
    const left = assign(node.left, depth + 1);
    const right = assign(node.right, depth + 1);
    let x;
    if (!left && !right) {
      x = leafX++;
    } else if (left && right) {
      x = (left.x + right.x) / 2;
    } else {
      x = left ? left.x + 0.5 : right.x - 0.5;
    }
    const entry = { ...node, x, depth };
    nodes.push(entry);
    if (left) edges.push({ from: entry, to: left });
    if (right) edges.push({ from: entry, to: right });
    return entry;
  }

  assign(root, 0);
  const maxDepth = Math.max(...nodes.map((n) => n.depth), 0);
  const spacingX = 76;
  const spacingY = 78;
  const padX = 52;
  const padY = 46;
  const width = Math.max(600, (leafX + 1) * spacingX + padX * 2);
  const height = Math.max(240, (maxDepth + 1) * spacingY + padY * 2);

  const mapped = nodes.map((n) => ({
    ...n,
    px: padX + n.x * spacingX,
    py: padY + n.depth * spacingY,
  }));
  const byId = new Map(mapped.map((n) => [n.id, n]));
  const mappedEdges = edges.map((e) => ({
    x1: byId.get(e.from.id).px,
    y1: byId.get(e.from.id).py,
    x2: byId.get(e.to.id).px,
    y2: byId.get(e.to.id).py,
    fromId: e.from.id,
    toId: e.to.id,
  }));

  return { nodes: mapped, edges: mappedEdges, width, height };
}

export function TreeSvg({
  treeData,
  treeType,
  searchPath = [],
  changedKeys = [],
  activeStepIndex = null,
}) {
  if (!treeData || !treeData.root) {
    return (
      <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-sm text-slate-500">
        Tree is empty. Insert a property ID to visualize the structure.
      </div>
    );
  }

  const { nodes, edges, width, height } = layoutTree(treeData.root);
  const visiblePath =
    activeStepIndex !== null ? searchPath.slice(0, activeStepIndex + 1) : searchPath;
  const pathSet = new Set(visiblePath);
  const changedSet = new Set(changedKeys);
  const lastInPath = visiblePath.length ? visiblePath[visiblePath.length - 1] : null;

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-50/70 p-2">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="mx-auto block h-auto min-w-[480px]"
        style={{ maxHeight: 430 }}
        role="img"
        aria-label={`${treeType.toUpperCase()} structure with ${nodes.length} rendered nodes`}
      >
        {/* Edges */}
        {edges.map((e, i) => {
          const onPath = pathSet.has(e.fromId) && pathSet.has(e.toId);
          return (
            <line
              key={i}
              x1={e.x1}
              y1={e.y1}
              x2={e.x2}
              y2={e.y2}
              stroke={onPath ? '#0284c7' : '#cbd5e1'}
              strokeWidth={onPath ? 3 : 2}
            />
          );
        })}

        {/* Nodes */}
        {nodes.map((n) => {
          const onPath = pathSet.has(n.id);
          const isTarget = n.id === lastInPath && visiblePath.length > 0;
          const isChanged = changedSet.has(n.id);

          let fill = '#0f172a';
          let stroke = '#334155';
          let textFill = '#ffffff';

          if (treeType === 'rb') {
            if (n.color === 'RED') {
              fill = '#dc2626';
              stroke = '#991b1b';
            } else {
              fill = '#0f172a';
              stroke = '#475569';
            }
          } else if (treeType === 'avl') {
            fill = '#0284c7';
            stroke = '#0369a1';
          } else {
            fill = '#1e293b';
            stroke = '#475569';
          }

          if (isChanged) {
            stroke = '#f59e0b';
          }
          if (onPath) {
            stroke = '#38bdf8';
          }
          if (isTarget) {
            stroke = '#22c55e';
          }

          return (
            <g key={n.id} transform={`translate(${n.px}, ${n.py})`}>
              {(isTarget || isChanged || onPath) && (
                <circle r={27} fill="none" stroke={stroke} strokeWidth={2.5} strokeDasharray={isChanged && !isTarget ? '4 2' : undefined} />
              )}
              <circle r={22} fill={fill} stroke={stroke} strokeWidth={2} />
              <text
                y={4}
                textAnchor="middle"
                fill={textFill}
                fontSize={12}
                fontWeight={600}
                fontFamily="JetBrains Mono, monospace"
              >
                {n.id}
              </text>

              {/* Tree-specific annotation badge */}
              {treeType === 'avl' && (
                <g transform="translate(20, -20)">
                  <rect x={-14} y={-8} width={28} height={15} rx={4} fill="#ffffff" stroke="#cbd5e1" />
                  <text
                    y={3}
                    textAnchor="middle"
                    fontSize={9}
                    fontWeight={600}
                    fill={Math.abs(n.balanceFactor) > 1 ? '#dc2626' : '#0f172a'}
                    fontFamily="JetBrains Mono, monospace"
                  >
                    bf:{n.balanceFactor >= 0 ? `+${n.balanceFactor}` : n.balanceFactor}
                  </text>
                </g>
              )}
              {treeType === 'rb' && (
                <text
                  y={33}
                  textAnchor="middle"
                  fontSize={9}
                  fontWeight={600}
                  fill={n.color === 'RED' ? '#dc2626' : '#334155'}
                  fontFamily="JetBrains Mono, monospace"
                >
                  {n.color}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      {treeData.truncated && (
        <p className="mt-2 text-center text-xs text-amber-700">
          Showing first 80 nodes for readability; total C++ tree size is {treeData.metrics.size}.
        </p>
      )}
    </div>
  );
}
