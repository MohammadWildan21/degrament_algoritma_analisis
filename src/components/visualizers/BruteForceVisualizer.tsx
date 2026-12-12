import { AlertTriangle, CheckCircle2, Search, XCircle } from 'lucide-react';
import { BruteForceStep } from '../../algorithms/traces';

interface BruteForceVisualizerProps {
  step: BruteForceStep;
  allSteps: BruteForceStep[];
  currentStepIndex: number;
  n: number;
  totalPermutations: number;
  truncated: boolean;
}

const SAMPLE_PARTICIPANTS = ['Alice', 'Budi', 'Citra', 'Dina', 'Eko'];

export function BruteForceVisualizer({
  step,
  allSteps,
  currentStepIndex,
  n,
  totalPermutations,
  truncated,
}: BruteForceVisualizerProps) {
  const stackedRows: Array<{
    permNumber: number;
    permutation: number[];
    status: 'checking' | 'valid' | 'invalid';
    fixedIndices: number[];
    isCurrent: boolean;
  }> = [];

  for (let i = 0; i <= currentStepIndex; i++) {
    const s = allSteps[i];
    if (!s) continue;
    const isLast = i === currentStepIndex;
    if (s.status === 'checking') {
      const nextStep = i + 1 <= currentStepIndex ? allSteps[i + 1] : null;
      if (!nextStep || nextStep.status === 'checking') {
        stackedRows.push({
          permNumber: stackedRows.length + 1,
          permutation: s.permutation,
          status: 'checking',
          fixedIndices: [],
          isCurrent: isLast,
        });
      }
    } else {
      stackedRows.push({
        permNumber: stackedRows.length + 1,
        permutation: s.permutation,
        status: s.status,
        fixedIndices: s.fixedIndices,
        isCurrent: isLast,
      });
    }
  }

  return (
    <div className="space-y-5">
      {/* Ruled Live Counters */}
      <div className="grid grid-cols-2 divide-y divide-[var(--border-subtle)] rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
        <div className="p-3.5">
          <div className="font-num text-[10px] font-semibold text-[var(--text-muted)] uppercase">
            Total Permutasi
          </div>
          <div className="font-num mt-1 text-2xl font-bold text-[var(--text-primary)] tabular-nums">
            {totalPermutations}
          </div>
        </div>
        <div className="p-3.5">
          <div className="font-num text-[10px] font-semibold text-[var(--viz-yellow)] uppercase">
            Diperiksa
          </div>
          <div className="font-num mt-1 text-2xl font-bold text-[var(--text-primary)] tabular-nums">
            {step.checkedCount}
          </div>
        </div>
        <div className="p-3.5">
          <div className="font-num text-[10px] font-semibold text-[var(--viz-green)] uppercase">
            Valid
          </div>
          <div className="font-num mt-1 text-2xl font-bold text-[var(--viz-green)] tabular-nums">
            {step.validCount}
          </div>
        </div>
        <div className="p-3.5">
          <div className="font-num text-[10px] font-semibold text-[var(--viz-red)] uppercase">
            Tidak Valid
          </div>
          <div className="font-num mt-1 text-2xl font-bold text-[var(--viz-red)] tabular-nums">
            {step.invalidCount}
          </div>
        </div>
      </div>

      {/* Semantic Color Legend */}
      <div className="font-num flex flex-wrap items-center gap-4 text-[11px] text-[var(--text-muted)]">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-xs border border-[var(--viz-yellow-border)] bg-[var(--viz-yellow-bg)]" />
          Sedang Diperiksa
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-xs border border-[var(--viz-green-border)] bg-[var(--viz-green-bg)]" />
          Derangement Valid (π(i) ≠ i)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-xs border border-[var(--viz-red-border)] bg-[var(--viz-red-bg)]" />
          Titik Tetap (π(i) = i, Gagal)
        </span>
      </div>

      {/* Stacked Permutation Boxes */}
      <div className="space-y-3 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
          <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
            Susunan Kotak Permutasi (Langkah demi Langkah)
          </h3>
          <span className="font-num text-xs text-[var(--text-muted)] tabular-nums">
            {stackedRows.length} / {totalPermutations} permutasi
          </span>
        </div>

        {n === 0 ? (
          <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 text-center text-sm text-[var(--text-secondary)]">
            Himpunan kosong tidak memiliki elemen titik tetap, sehingga D(0) = 1.
          </div>
        ) : (
          <div className="max-h-[460px] space-y-2 overflow-y-auto pr-1">
            {stackedRows.map((row) => {
              const rowBorder =
                row.status === 'checking'
                  ? 'border-[var(--viz-yellow-border)] bg-[var(--viz-yellow-bg)]'
                  : row.status === 'valid'
                    ? 'border-[var(--viz-green-border)] bg-[var(--viz-green-bg)]'
                    : 'border-[var(--viz-red-border)] bg-[var(--viz-red-bg)]';

              const StatusIcon =
                row.status === 'checking'
                  ? Search
                  : row.status === 'valid'
                    ? CheckCircle2
                    : XCircle;

              return (
                <div
                  key={`perm-row-${row.permNumber}`}
                  className={`rounded-sm border p-3 transition-colors ${rowBorder} ${
                    row.isCurrent ? 'ring-1 ring-[var(--viz-blue)]' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex w-32 shrink-0 items-center gap-2">
                      <span className="font-num flex h-6 w-7 items-center justify-center rounded-xs border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[11px] font-bold text-[var(--text-primary)]">
                        #{row.permNumber}
                      </span>
                      <div className="font-num flex items-center gap-1.5 text-xs font-bold">
                        <StatusIcon
                          className={`h-3.5 w-3.5 shrink-0 ${
                            row.status === 'checking'
                              ? 'text-[var(--viz-yellow)]'
                              : row.status === 'valid'
                                ? 'text-[var(--viz-green)]'
                                : 'text-[var(--viz-red)]'
                          }`}
                          aria-hidden="true"
                        />
                        <span
                          className={
                            row.status === 'checking'
                              ? 'text-[var(--viz-yellow)]'
                              : row.status === 'valid'
                                ? 'text-[var(--viz-green)]'
                                : 'text-[var(--viz-red)]'
                          }
                        >
                          {row.status === 'checking'
                            ? 'CEK'
                            : row.status === 'valid'
                              ? 'VALID'
                              : 'GAGAL'}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-wrap items-center gap-2">
                      {row.permutation.map((assignedNum, slotIdx) => {
                        const giverName = SAMPLE_PARTICIPANTS[slotIdx] ?? `P${slotIdx + 1}`;
                        const receiverName =
                          SAMPLE_PARTICIPANTS[assignedNum - 1] ?? `P${assignedNum}`;
                        const isFixed = assignedNum === slotIdx + 1;

                        let boxStyle = 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]';
                        if (row.status === 'checking') {
                          boxStyle = isFixed
                            ? 'border-[var(--viz-yellow)] bg-[var(--bg-elevated)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]';
                        } else if (row.status === 'valid') {
                          boxStyle = 'border-[var(--viz-green-border)] bg-[var(--bg-elevated)]';
                        } else if (isFixed) {
                          boxStyle = 'border-[var(--viz-red)] bg-[var(--bg-elevated)] ring-1 ring-[var(--viz-red)]';
                        }

                        return (
                          <div
                            key={slotIdx}
                            className={`min-w-[92px] flex-1 rounded-sm border px-2.5 py-2 ${boxStyle}`}
                          >
                            <div className="font-num flex items-center justify-between text-[10px] text-[var(--text-muted)]">
                              <span>Pos {slotIdx + 1}</span>
                              <span
                                className={`font-bold ${
                                  isFixed ? 'text-[var(--viz-red)]' : 'text-[var(--viz-green)]'
                                }`}
                              >
                                {isFixed ? `${slotIdx + 1}=${assignedNum}` : `→${assignedNum}`}
                              </span>
                            </div>
                            <div className="mt-1 truncate text-xs font-semibold text-[var(--text-primary)]">
                              {giverName}{' '}
                              <span className="text-[var(--text-muted)]">→</span>{' '}
                              <span
                                className={
                                  isFixed && row.status !== 'valid'
                                    ? 'font-bold text-[var(--viz-red)]'
                                    : 'font-bold text-[var(--viz-blue)]'
                                }
                              >
                                {receiverName}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {truncated && (
          <div className="flex items-center gap-2 pt-1 text-xs text-[var(--viz-yellow)]">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>Trace dibatasi hingga 120 permutasi pertama agar animasi tetap lancar.</span>
          </div>
        )}
      </div>
    </div>
  );
}
