import { ArrowRight, Cpu } from 'lucide-react';
import { IterativeO1Step } from '../../algorithms/traces';

interface IterativeO1VisualizerProps {
  step: IterativeO1Step;
  allSteps: IterativeO1Step[];
  currentStepIndex: number;
}

export function IterativeO1Visualizer({
  step,
  allSteps,
  currentStepIndex,
}: IterativeO1VisualizerProps) {
  const isComputing = step.phase === 'compute';
  const isShifting = step.phase === 'shift' || step.phase === 'done';

  const visibleSteps = allSteps.slice(0, currentStepIndex + 1);

  return (
    <div className="space-y-5">
      {/* Memory Register Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4">
        <div>
          <div className="font-num text-[11px] font-semibold tracking-wider text-[var(--viz-blue)] uppercase">
            Operasi Register O(1) · Iterasi i = {step.i}
          </div>
          <div className="font-num mt-1 text-base font-bold text-[var(--text-primary)]">
            {step.formulaText}
          </div>
        </div>
        <div className="font-num flex items-center gap-2 rounded-sm border border-[var(--viz-green-border)] bg-[var(--viz-green-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--viz-green)]">
          <Cpu className="h-4 w-4" aria-hidden="true" />
          <span>3 Variabel RAM · Ruang O(1)</span>
        </div>
      </div>

      {/* Active Variable Registers */}
      <div className="grid items-center gap-3 md:grid-cols-5">
        <div
          className={`rounded-sm border p-4 md:col-span-1 ${
            isShifting
              ? 'border-[var(--viz-green)] bg-[var(--viz-green-bg)]'
              : 'border-[var(--border-subtle)] bg-[var(--bg-base)]'
          }`}
        >
          <div className="font-num text-xs font-bold text-[var(--viz-green)]">prev2</div>
          <div className="font-num mt-0.5 text-[10px] text-[var(--text-muted)]">D(i - 2)</div>
          <div className="font-num mt-2 truncate text-2xl font-bold text-[var(--text-primary)] tabular-nums">
            {step.prev2}
          </div>
        </div>

        <div className="hidden justify-center md:flex">
          <ArrowRight
            className={`h-5 w-5 ${isShifting ? 'text-[var(--viz-green)]' : 'text-[var(--text-muted)]'}`}
            aria-hidden="true"
          />
        </div>

        <div
          className={`rounded-sm border p-4 md:col-span-1 ${
            isShifting
              ? 'border-[var(--viz-yellow)] bg-[var(--viz-yellow-bg)]'
              : 'border-[var(--border-subtle)] bg-[var(--bg-base)]'
          }`}
        >
          <div className="font-num text-xs font-bold text-[var(--viz-yellow)]">prev1</div>
          <div className="font-num mt-0.5 text-[10px] text-[var(--text-muted)]">D(i - 1)</div>
          <div className="font-num mt-2 truncate text-2xl font-bold text-[var(--text-primary)] tabular-nums">
            {step.prev1}
          </div>
        </div>

        <div className="hidden justify-center md:flex">
          <ArrowRight
            className={`h-5 w-5 ${isComputing ? 'text-[var(--viz-blue)]' : 'text-[var(--text-muted)]'}`}
            aria-hidden="true"
          />
        </div>

        <div
          className={`rounded-sm border p-4 md:col-span-1 ${
            isComputing
              ? 'border-[var(--viz-blue)] bg-[var(--viz-blue-bg)] ring-1 ring-[var(--viz-blue)]'
              : 'border-[var(--border-subtle)] bg-[var(--bg-base)]'
          }`}
        >
          <div className="font-num text-xs font-bold text-[var(--viz-blue)]">curr</div>
          <div className="font-num mt-0.5 text-[10px] text-[var(--text-muted)]">D(i) Baru</div>
          <div className="font-num mt-2 truncate text-2xl font-bold text-[var(--text-primary)] tabular-nums">
            {step.curr ?? '—'}
          </div>
        </div>
      </div>

      {/* Stacked Sliding-Window History Rows */}
      <div className="space-y-3 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
          <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
            Susunan Kotak Pergeseran Variabel (1 → {visibleSteps.length})
          </h3>
          <span className="font-num text-[11px] text-[var(--text-muted)]">
            prev2 ← prev1, prev1 ← curr
          </span>
        </div>

        <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
          {visibleSteps.map((s) => {
            const isCurrent = s.stepIndex === step.stepIndex;
            const phaseLabel =
              s.phase === 'init'
                ? 'Inisialisasi'
                : s.phase === 'compute'
                  ? 'Hitung curr'
                  : s.phase === 'shift'
                    ? 'Geser Register'
                    : 'Hasil Akhir';

            return (
              <div
                key={s.stepIndex}
                className={`grid items-center gap-2 rounded-sm border px-3.5 py-2.5 sm:grid-cols-12 ${
                  isCurrent
                    ? 'border-[var(--viz-blue)] bg-[var(--viz-blue-bg)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
                }`}
              >
                <div className="font-num flex items-center gap-2 text-xs sm:col-span-3">
                  <span className="rounded-xs border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2 py-0.5 font-bold text-[var(--viz-blue)]">
                    i={s.i}
                  </span>
                  <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                    {phaseLabel}
                  </span>
                </div>

                <div className="font-num grid grid-cols-3 gap-2 text-xs sm:col-span-9">
                  <div className="rounded-xs border border-[var(--viz-green-border)] bg-[var(--viz-green-bg)] px-2.5 py-1.5">
                    <span className="text-[10px] text-[var(--viz-green)]">prev2: </span>
                    <strong className="text-[var(--text-primary)] tabular-nums">{s.prev2}</strong>
                  </div>
                  <div className="rounded-xs border border-[var(--viz-yellow-border)] bg-[var(--viz-yellow-bg)] px-2.5 py-1.5">
                    <span className="text-[10px] text-[var(--viz-yellow)]">prev1: </span>
                    <strong className="text-[var(--text-primary)] tabular-nums">{s.prev1}</strong>
                  </div>
                  <div className="rounded-xs border border-[var(--viz-blue-border)] bg-[var(--viz-blue-bg)] px-2.5 py-1.5">
                    <span className="text-[10px] text-[var(--viz-blue)]">curr: </span>
                    <strong className="text-[var(--text-primary)] tabular-nums">
                      {s.curr ?? '—'}
                    </strong>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
