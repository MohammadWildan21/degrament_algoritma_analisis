import { useState } from 'react';
import { ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import { derangementIterativeO1, factorial, theoreticalProbability } from '../algorithms/derangement';
import { MathFormula } from '../components/MathFormula';

interface PermCase {
  id: string;
  tuple: [number, number, number];
  receivers: [string, string, string];
  isDerangement: boolean;
  fixedPoints: number[];
}

const NAMES = ['Alice', 'Budi', 'Citra'] as const;

const THEORY_NODES = [
  { name: 'Alice', x: 140, y: 36 },
  { name: 'Budi', x: 56, y: 156 },
  { name: 'Citra', x: 224, y: 156 },
] as const;

const N3_CASES: PermCase[] = [
  {
    id: '2-3-1',
    tuple: [2, 3, 1],
    receivers: ['Budi', 'Citra', 'Alice'],
    isDerangement: true,
    fixedPoints: [],
  },
  {
    id: '3-1-2',
    tuple: [3, 1, 2],
    receivers: ['Citra', 'Alice', 'Budi'],
    isDerangement: true,
    fixedPoints: [],
  },
  {
    id: '1-2-3',
    tuple: [1, 2, 3],
    receivers: ['Alice', 'Budi', 'Citra'],
    isDerangement: false,
    fixedPoints: [0, 1, 2],
  },
  {
    id: '1-3-2',
    tuple: [1, 3, 2],
    receivers: ['Alice', 'Citra', 'Budi'],
    isDerangement: false,
    fixedPoints: [0],
  },
  {
    id: '2-1-3',
    tuple: [2, 1, 3],
    receivers: ['Budi', 'Alice', 'Citra'],
    isDerangement: false,
    fixedPoints: [2],
  },
  {
    id: '3-2-1',
    tuple: [3, 2, 1],
    receivers: ['Citra', 'Budi', 'Alice'],
    isDerangement: false,
    fixedPoints: [1],
  },
];

function trimArrow(x1: number, y1: number, x2: number, y2: number, r = 22) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy) || 1;
  return {
    sx: x1 + (dx / dist) * r,
    sy: y1 + (dy / dist) * r,
    ex: x2 - (dx / dist) * (r + 5),
    ey: y2 - (dy / dist) * (r + 5),
  };
}

export function TheoryView() {
  const [selectedPermId, setSelectedPermId] = useState<string>('2-3-1');
  const selectedCase = N3_CASES.find((c) => c.id === selectedPermId) ?? N3_CASES[0];

  return (
    <div className="space-y-10">
      {/* Header */}
      <header className="space-y-2 border-b border-[var(--border-subtle)] pb-5">
        <div className="font-num text-[11px] font-semibold tracking-widest text-[var(--accent-primary)] uppercase">
          02 · Teori Kombinatorika &amp; Landasan Matematis
        </div>
        <h1 className="font-display text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
          Theory &amp; Concept of Derangement
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-[var(--text-secondary)]">
          Memahami landasan matematis di balik pertukaran kado Secret Santa: definisi permutasi,
          relasi rekurensi subfaktorial <span className="font-num">D(n)</span>, prinsip
          inklusi-eksklusi, hingga limit peluangnya menuju konstanta Euler{' '}
          <span className="font-num">1/e</span>.
        </p>
      </header>

      {/* Core Concept Broadsheet Grid */}
      <div className="grid divide-y divide-[var(--border-subtle)] rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)] lg:grid-cols-3 lg:divide-x lg:divide-y-0">
        <article className="flex flex-col justify-between p-6">
          <div>
            <div className="font-num mb-2 text-[11px] font-semibold text-[var(--accent-primary)] uppercase">
              § 01 · Definisi
            </div>
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Pengertian Derangement
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
              Dalam kombinatorika, <strong>derangement</strong> (dilambangkan{' '}
              <MathFormula latex="D(n)" /> atau <MathFormula latex="!n" />) adalah permutasi dari{' '}
              <MathFormula latex="n" /> elemen sedemikian hingga tidak ada satu pun elemen yang
              berada pada posisi aslinya.
            </p>
          </div>
          <div className="mt-5 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 text-center">
            <MathFormula latex="\forall i \in \{1, 2, \dots, n\},\quad \pi(i) \neq i" displayMode />
          </div>
        </article>

        <article className="flex flex-col justify-between p-6">
          <div>
            <div className="font-num mb-2 text-[11px] font-semibold text-[var(--accent-secondary)] uppercase">
              § 02 · Ruang Sampel
            </div>
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Konsep Permutasi
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
              Permutasi adalah penyusunan ulang urutan elemen dalam himpunan. Untuk{' '}
              <MathFormula latex="n" /> peserta berbeda, total seluruh permutasi yang mungkin adalah{' '}
              <MathFormula latex="n!" />. Sebagian besar permutasi memiliki minimal satu{' '}
              <em>fixed point</em>.
            </p>
          </div>
          <div className="mt-5 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 text-center">
            <MathFormula latex="|S_n| = n! = n \times (n-1) \times \dots \times 1" displayMode />
          </div>
        </article>

        <article className="flex flex-col justify-between p-6">
          <div>
            <div className="font-num mb-2 text-[11px] font-semibold text-[var(--viz-blue)] uppercase">
              § 03 · Studi Kasus
            </div>
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Masalah Secret Santa
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
              Dalam acara tukar kado Secret Santa dengan <MathFormula latex="n" /> orang, setiap
              peserta menjadi pemberi sekaligus penerima tepat satu hadiah. Undian dinyatakan sah
              hanya jika membentuk <strong>derangement</strong> tanpa ada yang mengundi namanya
              sendiri.
            </p>
          </div>
          <div className="mt-5 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 text-xs text-[var(--text-secondary)]">
            Untuk <MathFormula latex="n = 3" />, dari <MathFormula latex="3! = 6" /> permutasi,
            hanya <strong className="font-num text-[var(--accent-primary)]">2 susunan</strong>{' '}
            yang valid.
          </div>
        </article>
      </div>

      {/* Mathematical Formulas: Recurrence, Inclusion-Exclusion & Probability */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="space-y-4 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6">
          <div className="border-b border-[var(--border-subtle)] pb-3">
            <div className="font-num text-[11px] font-semibold text-[var(--text-muted)] uppercase">
              § 04 · Induksi Kombinatorial
            </div>
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Relasi Rekurensi &amp; Kasus Dasar
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Misalkan orang pertama memberi kado kepada orang ke-<MathFormula latex="k" /> (ada{' '}
            <MathFormula latex="n-1" /> pilihan). Jika orang ke-<MathFormula latex="k" /> membalas
            ke orang pertama, tersisa <MathFormula latex="D(n-2)" /> cara; jika tidak, persoalannya
            setara menyusun <MathFormula latex="D(n-1)" /> cara.
          </p>
          <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4">
            <MathFormula latex="D(n) = (n - 1) \times \big[D(n - 1) + D(n - 2)\big]" displayMode />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3 text-center">
              <div className="font-num text-[11px] text-[var(--text-muted)] uppercase">
                Base Case 0
              </div>
              <MathFormula latex="D(0) = 1" displayMode />
            </div>
            <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3 text-center">
              <div className="font-num text-[11px] text-[var(--text-muted)] uppercase">
                Base Case 1
              </div>
              <MathFormula latex="D(1) = 0" displayMode />
            </div>
          </div>
        </section>

        <section className="space-y-4 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6">
          <div className="border-b border-[var(--border-subtle)] pb-3">
            <div className="font-num text-[11px] font-semibold text-[var(--text-muted)] uppercase">
              § 05 · Bentuk Tertutup &amp; Asimtotik
            </div>
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Rumus Inklusi-Eksklusi &amp; Peluang Derangement
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Dengan mengurangkan himpunan permutasi yang memiliki minimal <MathFormula latex="k" />{' '}
            titik tetap secara bergantian tanda, diperoleh rumus eksak berikut:
          </p>
          <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4">
            <MathFormula latex="D(n) = n! \times \sum_{k=0}^{n} \frac{(-1)^k}{k!}" displayMode />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4">
            <div className="max-w-xs">
              <div className="font-num text-[11px] font-semibold text-[var(--accent-primary)] uppercase">
                Limit Peluang Derangement
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                Saat <MathFormula latex="n \ge 5" />, rasio peluang valid konvergen ke{' '}
                <MathFormula latex="1/e \approx 36.79\%" />.
              </p>
            </div>
            <div className="shrink-0">
              <MathFormula latex="\lim_{n \to \infty} \frac{D(n)}{n!} = \frac{1}{e}" displayMode />
            </div>
          </div>
        </section>
      </div>

      {/* Interactive n = 3 Explorer */}
      <section className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-8">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <div className="font-num text-[11px] font-semibold text-[var(--text-muted)] uppercase">
              Interactive Diagram · Ruang Permutasi S₃
            </div>
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
              Ilustrasi Interaktif untuk n = 3
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Bandingkan dua derangement valid{' '}
              <span className="font-num font-bold text-[var(--viz-green)]">(2, 3, 1)</span> dan{' '}
              <span className="font-num font-bold text-[var(--viz-green)]">(3, 1, 2)</span> dengan
              empat permutasi yang mengandung titik tetap.
            </p>
          </div>
          <div className="font-num rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] px-4 py-2 text-xs text-[var(--text-secondary)] tabular-nums">
            D(3) = {derangementIterativeO1(3).toString()} / 3! = {factorial(3).toString()} (
            {(theoreticalProbability(3) * 100).toFixed(2)}%)
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Permutations Picker */}
          <div className="space-y-4 lg:col-span-5">
            <div>
              <div className="font-num mb-2 text-[11px] font-semibold tracking-wider text-[var(--viz-green)] uppercase">
                2 Derangement Valid
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {N3_CASES.filter((c) => c.isDerangement).map((item) => {
                  const active = selectedPermId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedPermId(item.id)}
                      className={`rounded-sm border p-3.5 text-left transition-colors ${
                        active
                          ? 'border-[var(--viz-green)] bg-[var(--viz-green-bg)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-base)] hover:border-[var(--viz-green-border)]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-num text-base font-bold text-[var(--text-primary)]">
                          ({item.tuple.join(', ')})
                        </span>
                        <CheckCircle2
                          className="h-4 w-4 text-[var(--viz-green)]"
                          aria-hidden="true"
                        />
                      </div>
                      <div className="font-num mt-1 text-[11px] font-medium text-[var(--viz-green)]">
                        VALID · 0 fixed
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="font-num mb-2 text-[11px] font-semibold tracking-wider text-[var(--viz-red)] uppercase">
                4 Permutasi Tidak Valid
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {N3_CASES.filter((c) => !c.isDerangement).map((item) => {
                  const active = selectedPermId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedPermId(item.id)}
                      className={`rounded-sm border px-3.5 py-2.5 text-left transition-colors ${
                        active
                          ? 'border-[var(--viz-red)] bg-[var(--viz-red-bg)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-base)] hover:border-[var(--viz-red-border)]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-num text-sm font-bold text-[var(--text-primary)]">
                          ({item.tuple.join(', ')})
                        </span>
                        <XCircle className="h-3.5 w-3.5 text-[var(--viz-red)]" aria-hidden="true" />
                      </div>
                      <div className="font-num mt-0.5 text-[11px] text-[var(--text-muted)]">
                        {item.fixedPoints.length} titik tetap
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Diagram + Mapping Table */}
          <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] p-5 lg:col-span-7">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
              <div className="font-display text-base font-bold text-[var(--text-primary)]">
                Permutasi ({selectedCase.tuple.join(', ')})
              </div>
              <span
                className={`font-num inline-flex items-center gap-1.5 text-xs font-bold uppercase ${
                  selectedCase.isDerangement ? 'text-[var(--viz-green)]' : 'text-[var(--viz-red)]'
                }`}
              >
                {selectedCase.isDerangement ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" /> Derangement Valid
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4" /> Ada Titik Tetap
                  </>
                )}
              </span>
            </div>

            <div className="grid items-center gap-5 md:grid-cols-12">
              {/* SVG Directed Graph */}
              <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 md:col-span-5">
                <svg viewBox="0 0 280 194" className="mx-auto h-44 w-full" aria-hidden="true">
                  <defs>
                    <marker
                      id="theory-arrow-green"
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
                      id="theory-arrow-red"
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

                  {THEORY_NODES.map((fromNode, idx) => {
                    const targetIdx = selectedCase.tuple[idx] - 1;
                    const toNode = THEORY_NODES[targetIdx];
                    if (idx === targetIdx) {
                      const loopDir = idx === 0 ? -1 : 1;
                      const cx = fromNode.x;
                      const cy = fromNode.y + loopDir * 22;
                      return (
                        <circle
                          key={`loop-${idx}`}
                          cx={cx}
                          cy={cy}
                          r={14}
                          fill="none"
                          stroke="var(--viz-red)"
                          strokeWidth="2"
                        />
                      );
                    }
                    const reverseMatches = selectedCase.tuple[targetIdx] - 1 === idx;
                    const seg = trimArrow(fromNode.x, fromNode.y, toNode.x, toNode.y, 22);
                    if (reverseMatches) {
                      const mx = (fromNode.x + toNode.x) / 2;
                      const my = (fromNode.y + toNode.y) / 2;
                      const dx = toNode.x - fromNode.x;
                      const dy = toNode.y - fromNode.y;
                      const len = Math.hypot(dx, dy) || 1;
                      const nx = (-dy / len) * 20;
                      const ny = (dx / len) * 20;
                      return (
                        <path
                          key={`edge-${idx}`}
                          d={`M ${seg.sx} ${seg.sy} Q ${mx + nx} ${my + ny} ${seg.ex} ${seg.ey}`}
                          fill="none"
                          stroke="var(--viz-green)"
                          strokeWidth="1.9"
                          markerEnd="url(#theory-arrow-green)"
                        />
                      );
                    }
                    return (
                      <line
                        key={`edge-${idx}`}
                        x1={seg.sx}
                        y1={seg.sy}
                        x2={seg.ex}
                        y2={seg.ey}
                        stroke="var(--viz-green)"
                        strokeWidth="1.9"
                        markerEnd="url(#theory-arrow-green)"
                      />
                    );
                  })}

                  {THEORY_NODES.map((node, idx) => {
                    const isFixed = selectedCase.tuple[idx] - 1 === idx;
                    return (
                      <g key={node.name}>
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r={21}
                          fill="var(--bg-base)"
                          stroke={isFixed ? 'var(--viz-red)' : 'var(--border-strong)'}
                          strokeWidth={isFixed ? 2.2 : 1.4}
                        />
                        <text
                          x={node.x}
                          y={node.y + 4}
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

              {/* Assignment Breakdown */}
              <div className="space-y-2 md:col-span-7">
                {NAMES.map((giver, idx) => {
                  const targetNumber = selectedCase.tuple[idx];
                  const receiver = selectedCase.receivers[idx];
                  const isFixed = targetNumber === idx + 1;
                  return (
                    <div
                      key={`${selectedCase.id}-${idx}`}
                      className={`grid grid-cols-11 items-center gap-2 rounded-sm border p-3 ${
                        isFixed
                          ? 'border-[var(--viz-red-border)] bg-[var(--viz-red-bg)]'
                          : 'border-[var(--viz-green-border)] bg-[var(--viz-green-bg)]'
                      }`}
                    >
                      <div className="col-span-4 flex items-center gap-2">
                        <span className="font-num text-xs font-bold text-[var(--text-muted)]">
                          {idx + 1}.
                        </span>
                        <span className="text-sm font-semibold text-[var(--text-primary)]">
                          {giver}
                        </span>
                      </div>

                      <div className="col-span-3 flex flex-col items-center">
                        <ArrowRight
                          className={`h-4 w-4 ${
                            isFixed ? 'text-[var(--viz-red)]' : 'text-[var(--viz-green)]'
                          }`}
                          aria-hidden="true"
                        />
                        <span className="font-num text-[10px] text-[var(--text-muted)]">
                          π({idx + 1})={targetNumber}
                        </span>
                      </div>

                      <div className="col-span-4 flex items-center justify-end gap-2">
                        <span className="text-sm font-bold text-[var(--text-primary)]">
                          {receiver}
                        </span>
                        <span className="font-num rounded-xs border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-1.5 py-0.5 text-xs font-bold text-[var(--text-primary)]">
                          {targetNumber}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <p className="mt-4 border-t border-[var(--border-subtle)] pt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
              {selectedCase.isDerangement
                ? `Seluruh peserta (${NAMES.join(', ')}) menerima kado dari orang lain. Tidak ada kondisi π(i) = i.`
                : `Permutasi ini gagal menjadi derangement karena ${selectedCase.fixedPoints
                    .map((idx) => `${NAMES[idx]} (posisi ${idx + 1})`)
                    .join(', ')} mendapatkan namanya sendiri.`}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
