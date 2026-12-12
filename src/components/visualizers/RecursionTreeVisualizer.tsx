import { useMemo, useState } from 'react';
import { Database, GitBranch, Layers, Sparkles } from 'lucide-react';
import { RecursionTraceStep, TreeNode } from '../../algorithms/traces';

interface RecursionTreeVisualizerProps {
  step: RecursionTraceStep;
  useMemoization: boolean;
}

interface PositionedNode {
  node: TreeNode;
  x: number;
  y: number;
}

function layoutTree(nodes: TreeNode[]): {
  positioned: PositionedNode[];
  width: number;
  height: number;
} {
  if (nodes.length === 0) {
    return { positioned: [], width: 640, height: 220 };
  }

  const childrenMap = new Map<string | null, TreeNode[]>();
  for (const nd of nodes) {
    const arr = childrenMap.get(nd.parentId) ?? [];
    arr.push(nd);
    childrenMap.set(nd.parentId, arr);
  }

  const roots = childrenMap.get(null) ?? [];
  if (roots.length === 0) {
    return { positioned: [], width: 640, height: 220 };
  }

  let leafIndex = 0;
  const xMap = new Map<string, number>();
  let maxDepth = 0;

  function assignPositions(node: TreeNode) {
    maxDepth = Math.max(maxDepth, node.depth);
    const children = childrenMap.get(node.id) ?? [];
    if (children.length === 0) {
      xMap.set(node.id, leafIndex * 74 + 48);
      leafIndex++;
      return;
    }
    for (const child of children) {
      assignPositions(child);
    }
    const firstX = xMap.get(children[0].id)!;
    const lastX = xMap.get(children[children.length - 1].id)!;
    xMap.set(node.id, (firstX + lastX) / 2);
  }

  assignPositions(roots[0]);

  const width = Math.max(660, leafIndex * 74 + 48);
  const levelHeight = 76;
  const height = Math.max(240, (maxDepth + 1) * levelHeight + 48);

  const positioned: PositionedNode[] = nodes.map((nd) => ({
    node: nd,
    x: xMap.get(nd.id) ?? 60,
    y: nd.depth * levelHeight + 44,
  }));

  return { positioned, width, height };
}

function getNodeColors(node: TreeNode, isActive: boolean, useMemoization: boolean) {
  if (isActive) {
    return {
      fill: 'var(--viz-blue-bg)',
      stroke: 'var(--viz-blue)',
      boxClass: 'border-[var(--viz-blue)] bg-[var(--viz-blue-bg)] ring-1 ring-[var(--viz-blue)]',
      badge: 'Aktif',
      badgeColor: 'text-[var(--viz-blue)]',
    };
  }
  if (node.status === 'cache-hit') {
    return {
      fill: 'var(--viz-green-bg)',
      stroke: 'var(--viz-green)',
      boxClass: 'border-[var(--viz-green-border)] bg-[var(--viz-green-bg)]',
      badge: 'Cache Hit',
      badgeColor: 'text-[var(--viz-green)]',
    };
  }
  if (node.status === 'cache-miss') {
    return {
      fill: 'var(--viz-yellow-bg)',
      stroke: 'var(--viz-yellow)',
      boxClass: 'border-[var(--viz-yellow-border)] bg-[var(--viz-yellow-bg)]',
      badge: 'Cache Miss',
      badgeColor: 'text-[var(--viz-yellow)]',
    };
  }
  if (!useMemoization && node.isDuplicate) {
    return {
      fill: 'var(--viz-red-bg)',
      stroke: 'var(--viz-red)',
      boxClass: 'border-[var(--viz-red-border)] bg-[var(--viz-red-bg)]',
      badge: 'Submasalah Berulang',
      badgeColor: 'text-[var(--viz-red)]',
    };
  }
  if (node.status === 'computed') {
    return {
      fill: 'var(--viz-green-bg)',
      stroke: 'var(--viz-green)',
      boxClass: 'border-[var(--viz-green-border)] bg-[var(--bg-elevated)]',
      badge: 'Selesai',
      badgeColor: 'text-[var(--viz-green)]',
    };
  }
  return {
    fill: 'var(--viz-gray-bg)',
    stroke: 'var(--viz-gray)',
    boxClass: 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]',
    badge: 'Menunggu Anak',
    badgeColor: 'text-[var(--text-muted)]',
  };
}

export function RecursionTreeVisualizer({
  step,
  useMemoization,
}: RecursionTreeVisualizerProps) {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'both' | 'boxes' | 'tree'>('both');

  const { positioned, width, height } = useMemo(() => layoutTree(step.nodes), [step.nodes]);

  const posById = useMemo(() => {
    const map = new Map<string, PositionedNode>();
    for (const p of positioned) map.set(p.node.id, p);
    return map;
  }, [positioned]);

  const nodeById = useMemo(() => {
    const map = new Map<string, TreeNode>();
    for (const nd of step.nodes) map.set(nd.id, nd);
    return map;
  }, [step.nodes]);

  const activeCallStack = useMemo(() => {
    const stack: TreeNode[] = [];
    let curId = step.activeNodeId;
    while (curId) {
      const nd = nodeById.get(curId);
      if (!nd) break;
      stack.unshift(nd);
      curId = nd.parentId;
    }
    return stack;
  }, [step.activeNodeId, nodeById]);

  const inspectedNode =
    step.nodes.find((n) => n.id === selectedNodeId) ??
    step.nodes.find((n) => n.id === step.activeNodeId) ??
    step.nodes[0] ??
    null;

  const duplicateCount = step.nodes.filter((nd) => nd.isDuplicate).length;

  return (
    <div className="space-y-5">
      {/* Ruled Metrics */}
      <div className="grid grid-cols-2 divide-y divide-[var(--border-subtle)] rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
        <div className="p-3.5">
          <div className="font-num text-[10px] font-semibold text-[var(--text-muted)] uppercase">
            Pemanggilan Fungsi
          </div>
          <div className="font-num mt-1 text-2xl font-bold text-[var(--viz-blue)] tabular-nums">
            {step.callCount}
          </div>
        </div>
        <div className="p-3.5">
          <div className="font-num text-[10px] font-semibold text-[var(--text-muted)] uppercase">
            Kotak Panggilan
          </div>
          <div className="font-num mt-1 text-2xl font-bold text-[var(--text-primary)] tabular-nums">
            {step.nodes.length}
          </div>
        </div>

        {useMemoization ? (
          <>
            <div className="p-3.5">
              <div className="font-num text-[10px] font-semibold text-[var(--viz-green)] uppercase">
                Cache Hit
              </div>
              <div className="font-num mt-1 text-2xl font-bold text-[var(--viz-green)] tabular-nums">
                {step.cacheHits}
              </div>
            </div>
            <div className="p-3.5">
              <div className="font-num text-[10px] font-semibold text-[var(--viz-yellow)] uppercase">
                Cache Miss
              </div>
              <div className="font-num mt-1 text-2xl font-bold text-[var(--viz-yellow)] tabular-nums">
                {step.cacheMisses}
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="p-3.5">
              <div className="font-num text-[10px] font-semibold text-[var(--viz-red)] uppercase">
                Submasalah Berulang
              </div>
              <div className="font-num mt-1 text-2xl font-bold text-[var(--viz-red)] tabular-nums">
                {duplicateCount}
              </div>
            </div>
            <div className="p-3.5">
              <div className="font-num text-[10px] font-semibold text-[var(--text-muted)] uppercase">
                Kedalaman Maks
              </div>
              <div className="font-num mt-1 text-2xl font-bold text-[var(--text-primary)] tabular-nums">
                {step.nodes.reduce((acc, nd) => Math.max(acc, nd.depth), 0)}
              </div>
            </div>
          </>
        )}
      </div>

      {/* View Mode Switcher & Semantic Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-0.5 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] p-0.5">
          {(
            [
              { id: 'both', label: 'Kotak Bersusun + Pohon' },
              { id: 'boxes', label: 'Fokus Kotak Bersusun' },
              { id: 'tree', label: 'Fokus Pohon Rekursi' },
            ] as const
          ).map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => setViewMode(mode.id)}
              className={`rounded-xs px-3 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === mode.id
                  ? 'bg-[var(--text-primary)] text-[var(--bg-elevated)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>

        <div className="font-num flex flex-wrap items-center gap-3 text-[11px] text-[var(--text-muted)]">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-[var(--viz-blue)]" /> Aktif
          </span>
          {useMemoization ? (
            <>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[var(--viz-green)]" /> Cache Hit
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[var(--viz-yellow)]" /> Cache Miss
              </span>
            </>
          ) : (
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-[var(--viz-red)]" /> Dihitung Berulang
            </span>
          )}
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-[var(--viz-green)]" /> Selesai
          </span>
        </div>
      </div>

      {/* Stacked Recursion Boxes + Call Stack */}
      {viewMode !== 'tree' && (
        <div className="grid gap-5 xl:grid-cols-12">
          <div className="space-y-3 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4 xl:col-span-8">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-[var(--viz-blue)]" aria-hidden="true" />
                <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                  Susunan Kotak Eksekusi Rekursif
                </h3>
              </div>
              <span className="font-num text-[11px] text-[var(--text-muted)]">
                Klik kotak untuk detail
              </span>
            </div>

            <div className="max-h-96 space-y-1.5 overflow-y-auto pr-1">
              {step.nodes.map((nd, idx) => {
                const isActive = nd.id === step.activeNodeId;
                const isSelected = nd.id === inspectedNode?.id;
                const colors = getNodeColors(nd, isActive, useMemoization);
                const indentPx = Math.min(nd.depth * 18, 90);

                return (
                  <div key={nd.id} style={{ marginLeft: `${indentPx}px` }}>
                    <button
                      type="button"
                      onClick={() => setSelectedNodeId(nd.id)}
                      className={`flex w-full items-center justify-between gap-3 rounded-sm border px-3 py-2 text-left transition-colors ${
                        colors.boxClass
                      } ${isSelected ? 'ring-1 ring-[var(--accent-primary)]' : ''}`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="font-num flex h-6 w-6 shrink-0 items-center justify-center rounded-xs border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[11px] font-bold text-[var(--text-muted)]">
                          {idx + 1}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-num text-sm font-bold text-[var(--text-primary)]">
                              D({nd.n})
                            </span>
                            <span className={`font-num text-[10px] font-bold uppercase ${colors.badgeColor}`}>
                              {colors.badge}
                            </span>
                            {nd.depth > 0 && (
                              <span className="font-num text-[10px] text-[var(--text-muted)]">
                                · Lv {nd.depth}
                              </span>
                            )}
                          </div>
                          <div className="font-num truncate text-[11px] text-[var(--text-secondary)]">
                            {nd.formulaText}
                          </div>
                        </div>
                      </div>

                      <div className="font-num shrink-0 rounded-xs border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-bold text-[var(--viz-blue)] tabular-nums">
                        {nd.value !== null ? `= ${nd.value}` : '...'}
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Active Call Stack Tower */}
          <div className="space-y-3 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4 xl:col-span-4">
            <div className="font-num border-b border-[var(--border-subtle)] pb-2 text-xs font-bold tracking-wider text-[var(--viz-blue)] uppercase">
              Tumpukan Call Stack Aktif
            </div>
            <p className="text-[11px] text-[var(--text-muted)]">
              Jalur fungsi yang sedang aktif menunggu nilai kembalian anak rekursinya:
            </p>
            <div className="space-y-2">
              {activeCallStack.map((frame, i) => {
                const isTop = i === activeCallStack.length - 1;
                return (
                  <div
                    key={frame.id}
                    className={`font-num rounded-sm border px-3 py-2 text-xs ${
                      isTop
                        ? 'border-[var(--viz-blue)] bg-[var(--viz-blue-bg)] text-[var(--text-primary)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold">
                        Stack #{i + 1}: D({frame.n})
                      </span>
                      <span className="text-[10px] font-semibold text-[var(--viz-blue)] uppercase">
                        {isTop ? 'Eksekusi' : 'Menunggu'}
                      </span>
                    </div>
                    <div className="mt-1 truncate text-[11px] text-[var(--text-muted)]">
                      {frame.formulaText}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Split: Tree SVG + Inspector & Live Cache Memory Table */}
      <div className="grid gap-5 xl:grid-cols-12">
        {viewMode !== 'boxes' && (
          <div className="flex flex-col rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4 xl:col-span-8">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
              <div className="flex items-center gap-2">
                <GitBranch className="h-4 w-4 text-[var(--viz-blue)]" aria-hidden="true" />
                <span className="font-display text-sm font-bold text-[var(--text-primary)]">
                  Pohon Rekursi (Klik node untuk detail)
                </span>
              </div>
            </div>

            <div className="overflow-x-auto rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2">
              <svg
                width={width}
                height={height}
                viewBox={`0 0 ${width} ${height}`}
                className="mx-auto block"
                role="img"
                aria-label="Diagram pohon rekursi algoritma derangement"
              >
                {positioned.map(({ node, x, y }) => {
                  if (!node.parentId) return null;
                  const parent = posById.get(node.parentId);
                  if (!parent) return null;
                  const isActiveEdge =
                    node.id === step.activeNodeId || parent.node.id === step.activeNodeId;
                  return (
                    <line
                      key={`edge-${node.id}`}
                      x1={parent.x}
                      y1={parent.y + 20}
                      x2={x}
                      y2={y - 20}
                      stroke={isActiveEdge ? 'var(--viz-blue)' : 'var(--border-strong)'}
                      strokeWidth={isActiveEdge ? 2.2 : 1.2}
                      strokeDasharray={node.status === 'cache-hit' ? '4 3' : undefined}
                    />
                  );
                })}

                {positioned.map(({ node, x, y }) => {
                  const isActive = node.id === step.activeNodeId;
                  const isSelected = node.id === inspectedNode?.id;
                  const colors = getNodeColors(node, isActive, useMemoization);

                  return (
                    <g
                      key={node.id}
                      transform={`translate(${x}, ${y})`}
                      onClick={() => setSelectedNodeId(node.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedNodeId(node.id);
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      aria-label={`Node D(${node.n})${node.value !== null ? ` bernilai ${node.value}` : ''}`}
                      className="cursor-pointer focus:outline-none"
                    >
                      <rect
                        x={-28}
                        y={-21}
                        width={56}
                        height={42}
                        rx={3}
                        fill="var(--bg-elevated)"
                        stroke={isSelected ? 'var(--accent-primary)' : colors.stroke}
                        strokeWidth={isSelected || isActive ? 2.2 : 1.4}
                      />
                      <rect
                        x={-28}
                        y={-21}
                        width={56}
                        height={42}
                        rx={3}
                        fill={colors.fill}
                      />
                      <text
                        x={0}
                        y={-3}
                        textAnchor="middle"
                        fill="var(--text-primary)"
                        fontSize="11"
                        fontWeight="700"
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        D({node.n})
                      </text>
                      <text
                        x={0}
                        y={12}
                        textAnchor="middle"
                        fill={node.value !== null ? 'var(--viz-blue)' : 'var(--text-muted)'}
                        fontSize="10"
                        fontWeight="700"
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        {node.value !== null ? `= ${node.value}` : '...'}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>
        )}

        {/* Inspector + Live Cache Memory */}
        <div
          className={`space-y-4 ${viewMode === 'boxes' ? 'xl:col-span-12' : 'xl:col-span-4'}`}
        >
          {inspectedNode && (
            <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4">
              <div className="mb-2 flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
                <div className="font-num flex items-center gap-1.5 text-xs font-bold text-[var(--viz-blue)] uppercase">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Inspektor Node</span>
                </div>
                <span className="font-num text-[11px] text-[var(--text-muted)]">
                  Depth {inspectedNode.depth}
                </span>
              </div>
              <div className="font-num text-lg font-bold text-[var(--text-primary)]">
                D({inspectedNode.n}){' '}
                {inspectedNode.value !== null ? `= ${inspectedNode.value}` : '(sedang dihitung)'}
              </div>
              <div className="font-num mt-2 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 text-xs text-[var(--text-secondary)]">
                {inspectedNode.formulaText}
              </div>
              <div className="mt-2 text-xs text-[var(--text-muted)]">
                Status:{' '}
                <strong className="text-[var(--text-primary)]">
                  {
                    getNodeColors(
                      inspectedNode,
                      inspectedNode.id === step.activeNodeId,
                      useMemoization
                    ).badge
                  }
                </strong>
              </div>
            </div>
          )}

          {useMemoization && (
            <div className="space-y-3 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4">
              <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] pb-2">
                <Database className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                  Kotak Memori Cache (memo[0..n])
                </h3>
              </div>

              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {step.cacheTable.map((entry) => {
                  const boxClass =
                    entry.status === 'hit'
                      ? 'border-[var(--viz-green)] bg-[var(--viz-green-bg)]'
                      : entry.status === 'miss'
                        ? 'border-[var(--viz-yellow)] bg-[var(--viz-yellow-bg)]'
                        : entry.status === 'stored'
                          ? 'border-[var(--viz-blue-border)] bg-[var(--viz-blue-bg)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] opacity-75';

                  return (
                    <div key={entry.n} className={`font-num rounded-sm border p-2 ${boxClass}`}>
                      <div className="flex items-center justify-between text-[10px] text-[var(--text-muted)]">
                        <span className="font-bold">memo[{entry.n}]</span>
                        {entry.hits > 0 && (
                          <span className="font-bold text-[var(--viz-green)]">{entry.hits}×</span>
                        )}
                      </div>
                      <div className="mt-1 truncate text-sm font-bold text-[var(--text-primary)] tabular-nums">
                        {entry.value !== null ? entry.value : '—'}
                      </div>
                      <div className="mt-0.5 text-[10px] text-[var(--text-muted)] uppercase">
                        {entry.status === 'empty'
                          ? 'kosong'
                          : entry.status === 'hit'
                            ? 'hit'
                            : entry.status === 'miss'
                              ? 'miss'
                              : 'tersimpan'}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
