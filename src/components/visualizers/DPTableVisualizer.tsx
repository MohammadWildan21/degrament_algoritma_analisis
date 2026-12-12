import { ArrowRight } from 'lucide-react';
import { DPTableStep } from '../../algorithms/traces';

interface DPTableVisualizerProps {
  step: DPTableStep;
  allSteps: DPTableStep[];
  currentStepIndex: number;
}

export function DPTableVisualizer({
  step,
  allSteps,
  currentStepIndex,
}: DPTableVisualizerProps) {
  const stackedRows = allSteps.slice(0, currentStepIndex + 1).filter((s, idx) => {
    if (s.currentIndex === 0 || s.currentIndex === 1) return true;
    if (idx === currentStepIndex) return true;
    return s.currentIndex !== null && s.table[s.currentIndex] !== null;
  });

  return (
    <div className="space-y-5">
      {/* Legend */}
      <div className="font-num flex flex-wrap items-center gap-4 text-[11px] text-[var(--text-muted)]">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-xs border border-[var(--viz-blue)] bg-[var(--viz-blue-bg)]" />
          Sel Target D[i]
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-xs border border-[var(--viz-yellow)] bg-[var(--viz-yellow-bg)]" />
          D[i-1] (Sumber)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-xs border border-[var(--viz-green)] bg-[var(--viz-green-bg)]" />
          D[i-2] (Sumber)
        </span>
      </div>

      {/* Horizontal DP Array Boxes */}
      <div className="space-y-3 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4">
        <div className="font-num text-[11px] font-bold tracking-wider text-[var(--text-muted)] uppercase">
          Array Tabel DP (D[0 .. {step.table.length - 1}])
        </div>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
          {step.table.map((val, idx) => {
            const isCurrent = step.currentIndex === idx;
            const isDep1 = step.depIndex1 === idx;
            const isDep2 = step.depIndex2 === idx;

            let cardClass = 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]';
            let roleLabel = 'Siap';
            let roleTone = 'text-[var(--text-muted)]';

            if (isCurrent) {
              cardClass = 'border-[var(--viz-blue)] bg-[var(--viz-blue-bg)] ring-1 ring-[var(--viz-blue)]';
              roleLabel = val === null ? 'Hitung' : 'Target';
              roleTone = 'text-[var(--viz-blue)]';
            } else if (isDep1) {
              cardClass = 'border-[var(--viz-yellow)] bg-[var(--viz-yellow-bg)]';
              roleLabel = 'D[i-1]';
              roleTone = 'text-[var(--viz-yellow)]';
            } else if (isDep2) {
              cardClass = 'border-[var(--viz-green)] bg-[var(--viz-green-bg)]';
              roleLabel = 'D[i-2]';
              roleTone = 'text-[var(--viz-green)]';
            } else if (val !== null) {
              roleLabel = 'Terisi';
              roleTone = 'text-[var(--viz-green)]';
            } else {
              roleLabel = 'Kosong';
            }

            return (
              <div
                key={idx}
                className={`rounded-sm border p-2.5 transition-colors ${cardClass}`}
              >
                <div className="font-num flex items-center justify-between text-[10px]">
                  <span className="text-[var(--text-muted)]">D[{idx}]</span>
                  <span className={`font-semibold uppercase ${roleTone}`}>{roleLabel}</span>
                </div>
                <div className="font-num mt-1.5 truncate text-base font-bold text-[var(--text-primary)] tabular-nums">
                  {val !== null ? val : '—'}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Stacked Iteration Computation Rows */}
      <div className="space-y-3 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5">
          <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
            Alur Kotak Bersusun Pengisian Tabel DP
          </h3>
          <span className="font-num text-xs text-[var(--text-muted)]">
            {stackedRows.length} tahap
          </span>
        </div>

        <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
          {stackedRows.map((s) => {
            const idx = s.currentIndex ?? 0;
            const isActive = s.stepIndex === step.stepIndex;
            const targetVal = s.table[idx];
            const hasDeps = s.depIndex1 !== null && s.depIndex2 !== null;

            return (
              <div
                key={s.stepIndex}
                className={`flex flex-wrap items-center justify-between gap-3 rounded-sm border px-3.5 py-2.5 ${
                  isActive
                    ? 'border-[var(--viz-blue)] bg-[var(--viz-blue-bg)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
                }`}
              >
                <div className="font-num flex items-center gap-2 text-xs">
                  <span className="rounded-xs border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2 py-0.5 font-bold text-[var(--viz-blue)]">
                    i = {idx}
                  </span>

                  {hasDeps ? (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-xs border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2 py-0.5 text-[var(--text-secondary)]">
                        ({idx} - 1)
                      </span>
                      <span>×</span>
                      <span className="rounded-xs border border-[var(--viz-yellow-border)] bg-[var(--viz-yellow-bg)] px-2 py-0.5 text-[var(--text-primary)]">
                        D[{s.depIndex1}]={s.table[s.depIndex1!]}
                      </span>
                      <span>+</span>
                      <span className="rounded-xs border border-[var(--viz-green-border)] bg-[var(--viz-green-bg)] px-2 py-0.5 text-[var(--text-primary)]">
                        D[{s.depIndex2}]={s.table[s.depIndex2!]}
                      </span>
                    </div>
                  ) : (
                    <span className="text-[var(--text-secondary)]">Kasus Dasar</span>
                  )}
                </div>

                <div className="font-num flex items-center gap-2 text-xs">
                  <ArrowRight className="h-3.5 w-3.5 text-[var(--viz-blue)]" aria-hidden="true" />
                  <span className="rounded-xs border border-[var(--viz-blue-border)] bg-[var(--bg-elevated)] px-2.5 py-1 font-bold text-[var(--text-primary)] tabular-nums">
                    D[{idx}] = {targetVal ?? '...'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
