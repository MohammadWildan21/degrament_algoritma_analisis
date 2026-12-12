import { useState } from 'react';
import { ArrowRight, CheckCircle2, Search, Shuffle, XCircle } from 'lucide-react';
import { SecretSantaTraceStep } from '../../algorithms/traces';

interface SecretSantaVisualizerProps {
  step: SecretSantaTraceStep;
  theoreticalProb: number;
}

function getEdgeSegment(x1: number, y1: number, x2: number, y2: number, r = 20) {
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

export function SecretSantaVisualizer({ step, theoreticalProb }: SecretSantaVisualizerProps) {
  const [selectedParticipantIdx, setSelectedParticipantIdx] = useState<number | null>(null);
  const n = step.participants.length;

  const statusLabel =
    step.phase === 'init'
      ? 'Inisialisasi'
      : step.phase === 'shuffle'
        ? 'Mengocok'
        : step.phase === 'check-element'
          ? `Cek Indeks [${step.checkIndex}]`
          : step.phase === 'reject'
            ? 'Ditolak (Ulang)'
            : 'Valid & Diterima';

  const statusColor =
    step.phase === 'accept'
      ? 'text-[var(--viz-green)]'
      : step.phase === 'reject'
        ? 'text-[var(--viz-red)]'
        : step.phase === 'check-element'
          ? 'text-[var(--viz-blue)]'
          : 'text-[var(--viz-yellow)]';

  // Circular layout coordinates for interactive participant nodes in 380x236 viewBox
  const cx = 190;
  const cy = 118;
  const radius = n <= 4 ? 72 : n <= 7 ? 84 : 92;
  const nodePositions = step.participants.map((_, idx) => {
    const angle = (idx / Math.max(1, n)) * Math.PI * 2 - Math.PI / 2;
    return {
      x: cx + Math.cos(angle) * radius,
      y: cy + Math.sin(angle) * radius,
      angle,
    };
  });

  const inspectedIdx =
    selectedParticipantIdx !== null && selectedParticipantIdx < n
      ? selectedParticipantIdx
      : step.checkIndex !== null && step.checkIndex < n
        ? step.checkIndex
        : null;

  return (
    <div className="space-y-5">
      {/* Ruled Execution Strip */}
      <div className="grid grid-cols-2 divide-y divide-[var(--border-subtle)] rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
        <div className="p-3">
          <div className="font-num text-[10px] font-semibold text-[var(--text-muted)] uppercase">
            Percobaan Aktif
          </div>
          <div className="font-num mt-1 text-xl font-bold text-[var(--viz-blue)] tabular-nums">
            #{step.attemptNumber}
          </div>
        </div>
        <div className="p-3">
          <div className="font-num text-[10px] font-semibold text-[var(--text-muted)] uppercase">
            Fase Eksekusi
          </div>
          <div className={`mt-1 text-sm font-bold ${statusColor}`}>{statusLabel}</div>
        </div>
        <div className="p-3">
          <div className="font-num text-[10px] font-semibold text-[var(--text-muted)] uppercase">
            Lolos / Cek
          </div>
          <div className="font-num mt-1 text-xl font-bold text-[var(--viz-green)] tabular-nums">
            {step.passedIndices.length}/{n}
          </div>
        </div>
        <div className="p-3">
          <div className="font-num text-[10px] font-semibold text-[var(--text-muted)] uppercase">
            Peluang Teoritis
          </div>
          <div className="font-num mt-1 text-xl font-bold text-[var(--text-primary)] tabular-nums">
            {(theoreticalProb * 100).toFixed(2)}%
          </div>
        </div>
      </div>

      {/* Interactive Directed Participant Nodes Graph */}
      <div className="space-y-3 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
          <div>
            <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
              Graf Koneksi Terarah Peserta (Klik Node untuk Inspeksi)
            </h3>
            <p className="text-[11px] text-[var(--text-muted)]">
              {inspectedIdx !== null && step.receivers[inspectedIdx]
                ? `Terpilih: ${step.participants[inspectedIdx]} → ${step.receivers[inspectedIdx]}${
                    step.participants[inspectedIdx] === step.receivers[inspectedIdx]
                      ? ' (Titik Tetap / Bentrok!)'
                      : ' (Koneksi Sah)'
                  }`
                : 'Arah panah menunjukkan siapa memberi kado kepada siapa pada iterasi ini.'}
            </p>
          </div>
          <div className="font-num flex flex-wrap items-center gap-3 text-[10px] text-[var(--text-muted)]">
            <span className="flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-xs bg-[var(--viz-blue)]" /> Cek Aktif
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-xs bg-[var(--viz-green)]" /> Valid (≠)
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-xs bg-[var(--viz-red)]" /> Self-Loop (=)
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-xs bg-[var(--viz-gray)]" /> Menunggu
            </span>
          </div>
        </div>

        <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2">
          <svg
            viewBox="0 0 380 236"
            className="mx-auto h-56 w-full max-w-[440px]"
            role="img"
            aria-label="Graf koneksi peserta Secret Santa"
          >
            <defs>
              <marker
                id="santa-arrow-green"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="5.5"
                markerHeight="5.5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--viz-green)" />
              </marker>
              <marker
                id="santa-arrow-blue"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="5.5"
                markerHeight="5.5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--viz-blue)" />
              </marker>
              <marker
                id="santa-arrow-red"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="5.5"
                markerHeight="5.5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--viz-red)" />
              </marker>
              <marker
                id="santa-arrow-yellow"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="5.5"
                markerHeight="5.5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--viz-yellow)" />
              </marker>
              <marker
                id="santa-arrow-gray"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="5"
                markerHeight="5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--viz-gray)" />
              </marker>
            </defs>

            {/* Directional Edges */}
            {step.participants.map((giver, idx) => {
              const recvName = step.receivers[idx];
              if (!recvName) return null;
              const recvIdx = step.participants.indexOf(recvName);
              if (recvIdx === -1) return null;

              const fromPos = nodePositions[idx];
              const toPos = nodePositions[recvIdx];
              const isFixed = idx === recvIdx;
              const isChecking = step.phase === 'check-element' && step.checkIndex === idx;
              const isPassed = step.passedIndices.includes(idx) || step.phase === 'accept';
              const isShuffling = step.phase === 'shuffle';
              const isDimmed = inspectedIdx !== null && inspectedIdx !== idx;

              let stroke = 'var(--viz-gray)';
              let marker = 'url(#santa-arrow-gray)';
              if (isFixed) {
                stroke = 'var(--viz-red)';
                marker = 'url(#santa-arrow-red)';
              } else if (isChecking) {
                stroke = 'var(--viz-blue)';
                marker = 'url(#santa-arrow-blue)';
              } else if (isPassed) {
                stroke = 'var(--viz-green)';
                marker = 'url(#santa-arrow-green)';
              } else if (isShuffling) {
                stroke = 'var(--viz-yellow)';
                marker = 'url(#santa-arrow-yellow)';
              }

              if (isFixed) {
                // Draw outward self-loop along radial angle
                const ux = Math.cos(fromPos.angle);
                const uy = Math.sin(fromPos.angle);
                const lx = fromPos.x + ux * 24;
                const ly = fromPos.y + uy * 24;
                return (
                  <circle
                    key={`edge-${giver}`}
                    cx={lx}
                    cy={ly}
                    r={12}
                    fill="none"
                    stroke={stroke}
                    strokeWidth={2.2}
                    opacity={isDimmed ? 0.35 : 1}
                  />
                );
              }

              // Slight curve for mutual pairs (A -> B and B -> A)
              const reciprocal = step.receivers[recvIdx] === giver;
              const nodeRadius = n > 8 ? 16 : 19;
              const seg = getEdgeSegment(fromPos.x, fromPos.y, toPos.x, toPos.y, nodeRadius);

              if (reciprocal) {
                const mx = (fromPos.x + toPos.x) / 2;
                const my = (fromPos.y + toPos.y) / 2;
                const dx = toPos.x - fromPos.x;
                const dy = toPos.y - fromPos.y;
                const len = Math.hypot(dx, dy) || 1;
                const nx = (-dy / len) * 18;
                const ny = (dx / len) * 18;
                return (
                  <path
                    key={`edge-${giver}`}
                    d={`M ${seg.sx} ${seg.sy} Q ${mx + nx} ${my + ny} ${seg.ex} ${seg.ey}`}
                    fill="none"
                    stroke={stroke}
                    strokeWidth={isChecking || inspectedIdx === idx ? 2.4 : 1.5}
                    strokeDasharray={isShuffling ? '4 3' : undefined}
                    markerEnd={marker}
                    opacity={isDimmed ? 0.25 : 0.95}
                  />
                );
              }

              return (
                <line
                  key={`edge-${giver}`}
                  x1={seg.sx}
                  y1={seg.sy}
                  x2={seg.ex}
                  y2={seg.ey}
                  stroke={stroke}
                  strokeWidth={isChecking || inspectedIdx === idx ? 2.4 : 1.5}
                  strokeDasharray={isShuffling ? '4 3' : undefined}
                  markerEnd={marker}
                  opacity={isDimmed ? 0.25 : 0.95}
                />
              );
            })}

            {/* Participant Nodes */}
            {step.participants.map((name, idx) => {
              const pos = nodePositions[idx];
              const isFixed = step.fixedPointIndices.includes(idx);
              const isChecking = step.phase === 'check-element' && step.checkIndex === idx;
              const isPassed = step.passedIndices.includes(idx) || step.phase === 'accept';
              const isSelected = selectedParticipantIdx === idx;
              const nodeRadius = n > 8 ? 16 : 19;

              let stroke = 'var(--border-strong)';
              let fill = 'var(--bg-base)';
              if (isFixed) {
                stroke = 'var(--viz-red)';
                fill = 'var(--viz-red-bg)';
              } else if (isChecking) {
                stroke = 'var(--viz-blue)';
                fill = 'var(--viz-blue-bg)';
              } else if (isPassed) {
                stroke = 'var(--viz-green)';
                fill = 'var(--viz-green-bg)';
              }

              return (
                <g
                  key={`node-${name}-${idx}`}
                  transform={`translate(${pos.x}, ${pos.y})`}
                  onClick={() =>
                    setSelectedParticipantIdx((prev) => (prev === idx ? null : idx))
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedParticipantIdx((prev) => (prev === idx ? null : idx));
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`Peserta ${name}`}
                  className="cursor-pointer focus:outline-none"
                >
                  <circle
                    r={nodeRadius}
                    fill="var(--bg-elevated)"
                    stroke={isSelected ? 'var(--accent-primary)' : stroke}
                    strokeWidth={isSelected || isChecking || isFixed ? 2.3 : 1.4}
                  />
                  <circle r={nodeRadius} fill={fill} />
                  <text
                    y={3}
                    textAnchor="middle"
                    fill="var(--text-primary)"
                    fontSize={n > 8 ? '9' : '10'}
                    fontWeight="700"
                    fontFamily="Inter, sans-serif"
                  >
                    {name.length > 6 ? name.slice(0, 5) : name}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Stacked Active Array Comparison Boxes: peserta[i] vs penerima[i] */}
      <div className="space-y-3 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
          <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
            Susunan Kotak Pasangan Aktif — <span className="font-num">peserta[i] ≠ penerima[i]</span>
          </h3>
          <div className="font-num flex flex-wrap items-center gap-3 text-[11px] text-[var(--text-muted)]">
            <span className="flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-xs border border-[var(--viz-blue)] bg-[var(--viz-blue-bg)]" />
              Dicek
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-xs border border-[var(--viz-green)] bg-[var(--viz-green-bg)]" />
              Aman (≠)
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-xs border border-[var(--viz-red)] bg-[var(--viz-red-bg)]" />
              Bentrok (=)
            </span>
          </div>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2">
          {step.participants.map((giver, idx) => {
            const receiver = step.receivers[idx];
            const isCurrentlyChecking = step.phase === 'check-element' && step.checkIndex === idx;
            const isFixed = step.fixedPointIndices.includes(idx);
            const isPassed = step.passedIndices.includes(idx);

            let boxClass = 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]';
            let badgeText = receiver ? 'Menunggu cek' : 'Belum diacak';
            let badgeClass = 'text-[var(--text-muted)]';

            if (isFixed) {
              boxClass = 'border-[var(--viz-red)] bg-[var(--viz-red-bg)] ring-1 ring-[var(--viz-red)]';
              badgeText = `${giver} == ${receiver} (Gagal)`;
              badgeClass = 'text-[var(--viz-red)]';
            } else if (isCurrentlyChecking) {
              boxClass = 'border-[var(--viz-blue)] bg-[var(--viz-blue-bg)] ring-1 ring-[var(--viz-blue)]';
              badgeText = `${giver} ≠ ${receiver} (Cek)`;
              badgeClass = 'text-[var(--viz-blue)]';
            } else if (isPassed || step.phase === 'accept') {
              boxClass = 'border-[var(--viz-green-border)] bg-[var(--viz-green-bg)]';
              badgeText = 'Lolos (≠)';
              badgeClass = 'text-[var(--viz-green)]';
            } else if (step.phase === 'shuffle') {
              boxClass = 'border-[var(--viz-yellow-border)] bg-[var(--viz-yellow-bg)]';
              badgeText = 'Acakan baru';
              badgeClass = 'text-[var(--viz-yellow)]';
            }

            return (
              <div
                key={`slot-${idx}`}
                className={`rounded-sm border px-3.5 py-2.5 transition-colors ${boxClass}`}
              >
                <div className="font-num flex items-center justify-between text-[10px] text-[var(--text-muted)]">
                  <span>i = {idx}</span>
                  <span className={`font-bold ${badgeClass}`}>{badgeText}</span>
                </div>

                <div className="mt-1.5 flex items-center justify-between gap-2 text-xs">
                  <span className="truncate font-semibold text-[var(--text-primary)]">{giver}</span>
                  <ArrowRight
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isFixed
                        ? 'text-[var(--viz-red)]'
                        : isPassed || step.phase === 'accept'
                          ? 'text-[var(--viz-green)]'
                          : 'text-[var(--text-muted)]'
                    }`}
                    aria-hidden="true"
                  />
                  <div className="flex min-w-0 items-center gap-1.5">
                    <span
                      className={`font-num truncate font-bold ${
                        !receiver
                          ? 'text-[var(--text-muted)]'
                          : isFixed
                            ? 'text-[var(--viz-red)]'
                            : isPassed || step.phase === 'accept'
                              ? 'text-[var(--viz-green)]'
                              : 'text-[var(--viz-blue)]'
                      }`}
                    >
                      {receiver ?? '???'}
                    </span>
                    {isFixed ? (
                      <XCircle className="h-3.5 w-3.5 shrink-0 text-[var(--viz-red)]" />
                    ) : isPassed || step.phase === 'accept' ? (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--viz-green)]" />
                    ) : null}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Stacked History Rows: Rejection Sampling Stack */}
      <div className="space-y-3 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
          <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
            Tumpukan Kotak Percobaan (Rejection Sampling Stack)
          </h3>
          <span className="font-num text-xs text-[var(--text-muted)] tabular-nums">
            {step.attemptHistoryRows.length} / {step.totalAttemptsNeeded} percobaan
          </span>
        </div>

        {step.attemptHistoryRows.length === 0 ? (
          <div className="rounded-sm border border-dashed border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 text-center text-xs text-[var(--text-muted)]">
            Belum ada pengacakan. Klik <strong>Next</strong> atau <strong>Play</strong> untuk memulai{' '}
            <span className="font-code">while True</span>.
          </div>
        ) : (
          <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
            {step.attemptHistoryRows.map((row, rowIdx) => {
              const isCurrent = rowIdx === step.attemptHistoryRows.length - 1;
              const borderClass =
                row.status === 'accepted'
                  ? 'border-[var(--viz-green-border)] bg-[var(--viz-green-bg)]'
                  : row.status === 'rejected'
                    ? 'border-[var(--viz-red-border)] bg-[var(--viz-red-bg)]'
                    : row.status === 'checking'
                      ? 'border-[var(--viz-blue-border)] bg-[var(--viz-blue-bg)]'
                      : 'border-[var(--viz-yellow-border)] bg-[var(--viz-yellow-bg)]';

              const RowIcon =
                row.status === 'accepted'
                  ? CheckCircle2
                  : row.status === 'rejected'
                    ? XCircle
                    : row.status === 'checking'
                      ? Search
                      : Shuffle;

              return (
                <div
                  key={`santa-attempt-row-${row.attemptNumber}`}
                  className={`rounded-sm border p-3 ${borderClass} ${
                    isCurrent ? 'ring-1 ring-[var(--viz-blue)]' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex w-32 shrink-0 items-center gap-2">
                      <span className="font-num flex h-6 w-7 items-center justify-center rounded-xs border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[11px] font-bold text-[var(--text-primary)]">
                        #{row.attemptNumber}
                      </span>
                      <div className="font-num flex items-center gap-1 text-xs font-bold">
                        <RowIcon
                          className={`h-3.5 w-3.5 shrink-0 ${
                            row.status === 'accepted'
                              ? 'text-[var(--viz-green)]'
                              : row.status === 'rejected'
                                ? 'text-[var(--viz-red)]'
                                : row.status === 'checking'
                                  ? 'text-[var(--viz-blue)]'
                                  : 'text-[var(--viz-yellow)]'
                          }`}
                        />
                        <span
                          className={
                            row.status === 'accepted'
                              ? 'text-[var(--viz-green)]'
                              : row.status === 'rejected'
                                ? 'text-[var(--viz-red)]'
                                : row.status === 'checking'
                                  ? 'text-[var(--viz-blue)]'
                                  : 'text-[var(--viz-yellow)]'
                          }
                        >
                          {row.status === 'accepted'
                            ? 'Diterima'
                            : row.status === 'rejected'
                              ? 'Ditolak'
                              : row.status === 'checking'
                                ? 'Dicek'
                                : 'Acak'}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-wrap gap-1.5">
                      {step.participants.map((giver, idx) => {
                        const recv = row.receivers[idx];
                        const fixed = row.fixedPointIndices.includes(idx);
                        const checked = idx < row.checkedCount;
                        return (
                          <div
                            key={idx}
                            className={`font-num rounded-xs border px-2 py-1 text-[11px] ${
                              fixed
                                ? 'border-[var(--viz-red)] bg-[var(--bg-elevated)] font-bold text-[var(--viz-red)]'
                                : row.status === 'accepted' || checked
                                  ? 'border-[var(--viz-green-border)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                                  : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                            }`}
                          >
                            {giver}→{recv}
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
      </div>
    </div>
  );
}
