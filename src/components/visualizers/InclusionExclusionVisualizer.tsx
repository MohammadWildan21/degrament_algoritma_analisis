import { ArrowRight } from 'lucide-react';
import { InclusionExclusionStep } from '../../algorithms/traces';

interface InclusionExclusionVisualizerProps {
  step: InclusionExclusionStep;
}

export function InclusionExclusionVisualizer({ step }: InclusionExclusionVisualizerProps) {
  const isPlus = step.sign === 1;

  return (
    <div className="space-y-5">
      {/* Ruled Live Summation Strip */}
      <div className="grid divide-y divide-[var(--border-subtle)] rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] sm:grid-cols-2 sm:divide-x lg:grid-cols-4 lg:divide-y-0">
        <div className="p-4">
          <div className="font-num text-[10px] font-semibold text-[var(--text-muted)] uppercase">
            Indeks Suku k
          </div>
          <div className="font-num mt-1 text-2xl font-bold text-[var(--text-primary)] tabular-nums">
            {step.k} / {step.n}
          </div>
        </div>

        <div className={`p-4 ${isPlus ? 'bg-[var(--viz-green-bg)]' : 'bg-[var(--viz-red-bg)]'}`}>
          <div className="font-num text-[10px] font-semibold text-[var(--text-muted)] uppercase">
            Tanda (-1)^k
          </div>
          <div
            className={`font-num mt-1 text-xl font-bold ${
              isPlus ? 'text-[var(--viz-green)]' : 'text-[var(--viz-red)]'
            }`}
          >
            {isPlus ? '+1 (Inklusi)' : '-1 (Eksklusi)'}
          </div>
        </div>

        <div className="p-4">
          <div className="font-num text-[10px] font-semibold text-[var(--text-muted)] uppercase">
            Nilai Suku {step.n}!/{step.k}!
          </div>
          <div className="font-num mt-1 truncate text-xl font-bold text-[var(--viz-blue)] tabular-nums">
            {step.signedTerm}
          </div>
        </div>

        <div className="p-4">
          <div className="font-num text-[10px] font-semibold text-[var(--accent-primary)] uppercase">
            Akumulasi Total
          </div>
          <div className="font-num mt-1 truncate text-2xl font-bold text-[var(--text-primary)] tabular-nums">
            {step.runningTotal}
          </div>
        </div>
      </div>

      {/* Stacked Boxes per Term */}
      <div className="space-y-3 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
          <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
            Susunan Kotak Akumulasi Deret Inklusi-Eksklusi (k = 0 → {step.k})
          </h3>
          <span className="font-num text-xs text-[var(--text-muted)]">
            {step.n}! = {step.nFactorial}
          </span>
        </div>

        <div className="space-y-2">
          {step.history.map((row) => {
            const active = row.k === step.k;
            const plus = row.sign === 1;
            return (
              <div
                key={row.k}
                className={`font-num flex flex-wrap items-center justify-between gap-3 rounded-sm border px-3.5 py-2.5 text-xs ${
                  active
                    ? 'border-[var(--viz-blue)] bg-[var(--viz-blue-bg)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
                }`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-xs border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2 py-0.5 font-bold text-[var(--viz-blue)]">
                    k = {row.k}
                  </span>
                  <span
                    className={`rounded-xs border px-2 py-0.5 font-bold ${
                      plus
                        ? 'border-[var(--viz-green-border)] bg-[var(--viz-green-bg)] text-[var(--viz-green)]'
                        : 'border-[var(--viz-red-border)] bg-[var(--viz-red-bg)] text-[var(--viz-red)]'
                    }`}
                  >
                    {plus ? '+ Inklusi (+1)' : '- Eksklusi (-1)'}
                  </span>
                  <span className="rounded-xs border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2.5 py-0.5 text-[var(--text-primary)] tabular-nums">
                    {step.n}!/{row.k}! = {plus ? '+' : '-'}
                    {row.term}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <ArrowRight className="h-3.5 w-3.5 text-[var(--viz-blue)]" aria-hidden="true" />
                  <span className="rounded-xs border border-[var(--viz-blue-border)] bg-[var(--bg-elevated)] px-2.5 py-0.5 font-bold text-[var(--text-primary)] tabular-nums">
                    Total = {row.runningTotal}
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
