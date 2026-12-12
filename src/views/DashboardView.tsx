import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Gift,
  Pause,
  Play,
  XCircle,
} from 'lucide-react';
import { ALGORITHMS_META, derangementIterativeO1, formatBigInt } from '../algorithms/derangement';
import { MathFormula } from '../components/MathFormula';
import { PageId } from '../components/Navigation';

interface DashboardViewProps {
  onNavigate: (page: PageId) => void;
  onSelectAlgorithmAndGo: (algoId: string) => void;
}

interface DemoCycle {
  id: string;
  label: string;
  tuple: [number, number, number];
  perm: [string, string, string];
  isValid: boolean;
  note: string;
}

const PARTICIPANTS = ['Alice', 'Budi', 'Citra'] as const;

// Equilateral triangle positions inside 280x200 SVG
const TRI_NODES = [
  { name: 'Alice', idx: 0, x: 140, y: 38 },
  { name: 'Budi', idx: 1, x: 56, y: 158 },
  { name: 'Citra', idx: 2, x: 224, y: 158 },
] as const;

const DEMO_CYCLES: DemoCycle[] = [
  {
    id: 'cycle-1',
    label: 'Derangement Valid (2, 3, 1)',
    tuple: [2, 3, 1],
    perm: ['Budi', 'Citra', 'Alice'],
    isValid: true,
    note: 'Semua peserta menerima kado dari orang lain (0 titik tetap).',
  },
  {
    id: 'cycle-2',
    label: 'Derangement Valid (3, 1, 2)',
    tuple: [3, 1, 2],
    perm: ['Citra', 'Alice', 'Budi'],
    isValid: true,
    note: 'Siklus kedua yang valid untuk n = 3 tanpa self-assignment.',
  },
  {
    id: 'invalid-sample',
    label: 'Invalid Permutation (1, 3, 2)',
    tuple: [1, 3, 2],
    perm: ['Alice', 'Citra', 'Budi'],
    isValid: false,
    note: 'Alice mendapat namanya sendiri (π(1) = 1) sehingga gagal syarat Secret Santa.',
  },
];

function offsetLine(x1: number, y1: number, x2: number, y2: number, r = 24) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy) || 1;
  const ux = dx / dist;
  const uy = dy / dist;
  return {
    sx: x1 + ux * r,
    sy: y1 + uy * r,
    ex: x2 - ux * (r + 5),
    ey: y2 - uy * (r + 5),
  };
}

export function DashboardView({ onNavigate, onSelectAlgorithmAndGo }: DashboardViewProps) {
  const [cycleIndex, setCycleIndex] = useState(0);
  const [activeEdge, setActiveEdge] = useState(0);
  const [autoCycle, setAutoCycle] = useState(true);

  const activeDemo = DEMO_CYCLES[cycleIndex];

  useEffect(() => {
    if (!autoCycle) return;
    const timer = window.setInterval(() => {
      setActiveEdge((prev) => {
        if (prev < 2) return prev + 1;
        setCycleIndex((c) => (c + 1) % 2);
        return 0;
      });
    }, 1500);
    return () => window.clearInterval(timer);
  }, [autoCycle]);

  return (
    <div className="space-y-10">
      {/* Swiss Editorial Masthead Rule */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
        <div className="font-num text-[11px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">
          DERANGEMENT LAB · COMPUTATIONAL COMBINATORICS
        </div>
        <div className="font-num text-[11px] text-[var(--text-muted)]">
          SUBFAKTORIAL !n · SECRET SANTA PROBLEM
        </div>
      </div>

      {/* Editorial Hero Split */}
      <section className="grid items-start gap-8 xl:grid-cols-12">
        {/* Left: Editorial Copy & Actions */}
        <div className="space-y-6 xl:col-span-7">
          <h1 className="font-display text-4xl leading-[1.03] font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-[3.35rem]">
            DERANGEMENT{' '}
            <span className="block text-[var(--accent-primary)]">ALGORITHM VISUALIZER</span>
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
            Explore how recursive, dynamic programming, iterative, and brute force algorithms solve
            the Derangement problem.
          </p>

          <p className="max-w-2xl border-t border-[var(--border-subtle)] pt-4 text-sm leading-relaxed text-[var(--text-muted)]">
            Platform laboratorium ini membedah permasalahan kombinatorial{' '}
            <strong className="font-semibold text-[var(--text-primary)]">Secret Santa</strong>
            —menghitung jumlah susunan permutasi <span className="font-num">D(n)</span> ketika
            tidak ada peserta yang memperoleh namanya sendiri (<span className="font-num">π(i) ≠ i</span>).
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('visualization')}
              className="inline-flex items-center gap-2.5 rounded-sm bg-[var(--accent-primary)] px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-92"
            >
              <Cpu className="h-4 w-4" aria-hidden="true" />
              <span>Explore Algorithms</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('simulation')}
              className="inline-flex items-center gap-2.5 rounded-sm border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-6 py-3 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
            >
              <Gift className="h-4 w-4 text-[var(--accent-secondary)]" aria-hidden="true" />
              <span>Start Simulation</span>
            </button>
          </div>
        </div>

        {/* Right: Minimalist Scientific Permutation Diagram (n = 3) */}
        <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 xl:col-span-5">
          <div className="mb-4 flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
            <div>
              <div className="font-num text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                Figure 01 · Directed Cycle (n = 3)
              </div>
              <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
                {activeDemo.label}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setAutoCycle((prev) => !prev)}
              className="font-num inline-flex items-center gap-1.5 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
              aria-label={autoCycle ? 'Jeda siklus otomatis' : 'Jalankan siklus otomatis'}
            >
              {autoCycle ? (
                <>
                  <Pause className="h-3 w-3 text-[var(--accent-primary)]" />
                  <span>Auto</span>
                </>
              ) : (
                <>
                  <Play className="h-3 w-3 text-[var(--viz-blue)]" />
                  <span>Paused</span>
                </>
              )}
            </button>
          </div>

          {/* Scientific SVG Graph */}
          <div className="mb-4 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] p-2">
            <svg
              viewBox="0 0 280 194"
              className="mx-auto h-44 w-full max-w-[290px]"
              role="img"
              aria-label={`Grafik permutasi ${activeDemo.label}`}
            >
              <defs>
                <marker
                  id="dash-arrow-green"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--viz-green)" />
                </marker>
                <marker
                  id="dash-arrow-blue"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--viz-blue)" />
                </marker>
                <marker
                  id="dash-arrow-red"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--viz-red)" />
                </marker>
              </defs>

              {/* Edges */}
              {TRI_NODES.map((fromNode, idx) => {
                const targetIdx = activeDemo.tuple[idx] - 1;
                const toNode = TRI_NODES[targetIdx];
                const isFixed = idx === targetIdx;
                const isHighlighted = activeEdge === idx;

                if (isFixed) {
                  // Self-loop above Alice (idx 0)
                  return (
                    <g key={`edge-${idx}`}>
                      <path
                        d={`M ${fromNode.x - 14} ${fromNode.y - 18} C ${fromNode.x - 36} ${fromNode.y - 44}, ${fromNode.x + 36} ${fromNode.y - 44}, ${fromNode.x + 15} ${fromNode.y - 20}`}
                        fill="none"
                        stroke="var(--viz-red)"
                        strokeWidth={isHighlighted ? 2.6 : 2}
                        markerEnd="url(#dash-arrow-red)"
                      />
                    </g>
                  );
                }

                // Slight curve if reciprocal swap exists (e.g. Budi <-> Citra)
                const reverseMatches = activeDemo.tuple[targetIdx] - 1 === idx;
                if (reverseMatches) {
                  const mx = (fromNode.x + toNode.x) / 2;
                  const my = (fromNode.y + toNode.y) / 2;
                  const dx = toNode.x - fromNode.x;
                  const dy = toNode.y - fromNode.y;
                  const len = Math.hypot(dx, dy) || 1;
                  const nx = (-dy / len) * 20;
                  const ny = (dx / len) * 20;
                  const seg = offsetLine(fromNode.x, fromNode.y, toNode.x, toNode.y, 23);
                  return (
                    <path
                      key={`edge-${idx}`}
                      d={`M ${seg.sx} ${seg.sy} Q ${mx + nx} ${my + ny} ${seg.ex} ${seg.ey}`}
                      fill="none"
                      stroke={isHighlighted ? 'var(--viz-blue)' : 'var(--viz-green)'}
                      strokeWidth={isHighlighted ? 2.5 : 1.75}
                      markerEnd={
                        isHighlighted ? 'url(#dash-arrow-blue)' : 'url(#dash-arrow-green)'
                      }
                    />
                  );
                }

                const seg = offsetLine(fromNode.x, fromNode.y, toNode.x, toNode.y, 23);
                return (
                  <line
                    key={`edge-${idx}`}
                    x1={seg.sx}
                    y1={seg.sy}
                    x2={seg.ex}
                    y2={seg.ey}
                    stroke={isHighlighted ? 'var(--viz-blue)' : 'var(--viz-green)'}
                    strokeWidth={isHighlighted ? 2.5 : 1.75}
                    markerEnd={isHighlighted ? 'url(#dash-arrow-blue)' : 'url(#dash-arrow-green)'}
                  />
                );
              })}

              {/* Participant Nodes */}
              {TRI_NODES.map((node, idx) => {
                const isFixed = activeDemo.tuple[idx] - 1 === idx;
                const isHighlighted = activeEdge === idx;
                return (
                  <g key={node.name}>
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={22}
                      fill="var(--bg-elevated)"
                      stroke={
                        isFixed
                          ? 'var(--viz-red)'
                          : isHighlighted
                            ? 'var(--viz-blue)'
                            : 'var(--border-strong)'
                      }
                      strokeWidth={isFixed || isHighlighted ? 2.2 : 1.4}
                    />
                    <text
                      x={node.x}
                      y={node.y - 2}
                      textAnchor="middle"
                      className="font-num text-[10px] font-bold"
                      fill="var(--text-muted)"
                    >
                      #{idx + 1}
                    </text>
                    <text
                      x={node.x}
                      y={node.y + 11}
                      textAnchor="middle"
                      className="font-display text-[11px] font-bold"
                      fill="var(--text-primary)"
                    >
                      {node.name}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Crisp Tabular Assignment List */}
          <div className="divide-y divide-[var(--border-subtle)] rounded-sm border border-[var(--border-subtle)]">
            {PARTICIPANTS.map((giver, idx) => {
              const receiver = activeDemo.perm[idx];
              const isFixedPoint = giver === receiver;
              const isHighlighted = activeEdge === idx;
              return (
                <div
                  key={`${activeDemo.id}-${giver}`}
                  className={`flex items-center justify-between px-3 py-2 text-xs transition-colors ${
                    isFixedPoint
                      ? 'bg-[var(--viz-red-bg)]'
                      : isHighlighted
                        ? 'bg-[var(--viz-blue-bg)]'
                        : 'bg-[var(--bg-elevated)]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="font-num text-[11px] font-semibold text-[var(--text-muted)]">
                      {idx + 1}.
                    </span>
                    <span className="font-semibold text-[var(--text-primary)]">{giver}</span>
                  </div>
                  <span className="font-num text-[11px] text-[var(--text-muted)]">
                    π({idx + 1}) = {activeDemo.tuple[idx]}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`font-semibold ${
                        isFixedPoint ? 'text-[var(--viz-red)]' : 'text-[var(--viz-green)]'
                      }`}
                    >
                      {receiver}
                    </span>
                    {isFixedPoint ? (
                      <XCircle className="h-3.5 w-3.5 text-[var(--viz-red)]" aria-label="Titik tetap" />
                    ) : (
                      <CheckCircle2
                        className="h-3.5 w-3.5 text-[var(--viz-green)]"
                        aria-label="Valid"
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Status Summary */}
          <div
            className={`mt-3 flex items-start gap-2 rounded-sm border px-3 py-2 text-xs leading-relaxed ${
              activeDemo.isValid
                ? 'border-[var(--viz-green-border)] bg-[var(--viz-green-bg)] text-[var(--text-primary)]'
                : 'border-[var(--viz-red-border)] bg-[var(--viz-red-bg)] text-[var(--text-primary)]'
            }`}
          >
            {activeDemo.isValid ? (
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--viz-green)]" />
            ) : (
              <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--viz-red)]" />
            )}
            <span>{activeDemo.note}</span>
          </div>

          {/* Segmented Case Switcher */}
          <div className="mt-3 grid grid-cols-3 gap-1.5">
            {DEMO_CYCLES.map((demo, idx) => (
              <button
                key={demo.id}
                type="button"
                onClick={() => {
                  setAutoCycle(false);
                  setCycleIndex(idx);
                  setActiveEdge(0);
                }}
                className={`font-num rounded-sm border px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                  cycleIndex === idx
                    ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-elevated)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {idx === 0 ? '(2, 3, 1)' : idx === 1 ? '(3, 1, 2)' : 'Invalid (1,3,2)'}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Ruled 4-Column KPI Strip */}
      <section aria-label="Statistik Utama Derangement">
        <div className="grid divide-y divide-[var(--border-subtle)] rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)] sm:grid-cols-2 sm:divide-x sm:divide-y-0 xl:grid-cols-4">
          <div className="p-5">
            <div className="font-num text-[11px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
              01 · Total Algorithms
            </div>
            <div className="font-num mt-2 text-4xl font-bold text-[var(--text-primary)] tabular-nums">
              06
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">
              Brute Force, Rekursif, Memoization, DP Tabel, Iteratif O(1), Inklusi-Eksklusi.
            </p>
          </div>

          <div className="p-5">
            <div className="font-num text-[11px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
              02 · Mathematical Recurrence
            </div>
            <div className="mt-3 text-xs font-semibold text-[var(--text-primary)] [&_.katex]:text-[1.02em]">
              <MathFormula latex="D(n) = (n-1)[D(n-1)+D(n-2)]" className="whitespace-nowrap" />
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[var(--text-muted)]">
              Relasi rekurensi inti untuk menghitung jumlah derangement.
            </p>
          </div>

          <div className="p-5">
            <div className="font-num text-[11px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
              03 · Base Cases
            </div>
            <div className="font-num mt-2.5 text-lg font-bold whitespace-nowrap text-[var(--text-primary)] xl:text-xl">
              D(0) = 1, D(1) = 0
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-[var(--text-muted)]">
              Himpunan kosong memiliki 1 susunan; 1 peserta mustahil menghindari dirinya sendiri.
            </p>
          </div>

          <div className="p-5">
            <div className="font-num text-[11px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
              04 · Probability Limit
            </div>
            <div className="font-num mt-2 text-3xl font-bold text-[var(--accent-primary)] tabular-nums">
              36.79% <span className="text-base font-medium text-[var(--text-muted)]">(1/e)</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">
              Peluang undian acak valid konvergen cepat ke 0.367879.
            </p>
          </div>
        </div>
      </section>

      {/* Catalog Index Matrix of 6 Algorithms */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
          <div>
            <div className="font-num text-[11px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
              Algorithm Index
            </div>
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
              Katalog 6 Algoritma Derangement
            </h2>
          </div>
          <div className="font-num text-xs text-[var(--text-muted)] tabular-nums">
            D(10) = {formatBigInt(derangementIterativeO1(10))} · D(20) ={' '}
            {formatBigInt(derangementIterativeO1(20))}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {ALGORITHMS_META.map((algo) => (
            <button
              key={algo.id}
              type="button"
              onClick={() => onSelectAlgorithmAndGo(algo.id)}
              className="group flex flex-col justify-between rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 text-left transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)]/45"
            >
              <div>
                <div className="mb-3 flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2">
                  <span className="font-num text-xs font-bold tracking-wider text-[var(--accent-primary)] uppercase">
                    Algoritma {algo.code}
                  </span>
                  <span className="font-num text-[11px] text-[var(--text-muted)]">
                    {algo.timeComplexity} · {algo.spaceComplexity}
                  </span>
                </div>
                <h3 className="font-display text-base font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                  {algo.name}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {algo.summary}
                </p>
              </div>
              <div className="font-num mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-xs font-semibold text-[var(--text-primary)]">
                <span>Buka Visualisasi</span>
                <ArrowRight className="h-3.5 w-3.5 text-[var(--accent-primary)] transition-transform group-hover:translate-x-1" />
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
