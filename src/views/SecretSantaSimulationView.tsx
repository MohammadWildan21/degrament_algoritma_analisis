import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Code2,
  Cpu,
  Dice5,
  Gauge,
  Gift,
  Pause,
  Percent,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Trash2,
  UserPlus,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  INV_E,
  MonteCarloResult,
  NOTEBOOK_LARGE_BENCHMARKS,
  NOTEBOOK_SMALL_BENCHMARKS,
  SecretSantaResult,
  benchmarkAtN,
  formatBigInt,
  runMonteCarloSimulation,
  runSecretSantaRejectionSampling,
  theoreticalProbability,
} from '../algorithms/derangement';
import { generateSecretSantaTrace } from '../algorithms/traces';
import {
  AlgorithmCodePanel,
  CodeHighlightState,
} from '../components/visualizers/AlgorithmCodePanel';
import { SecretSantaVisualizer } from '../components/visualizers/SecretSantaVisualizer';

const DEFAULT_PARTICIPANTS = ['Alice', 'Budi', 'Citra', 'Dewi', 'Eka', 'Fajar'];
const EXTRA_NAMES = ['Gita', 'Hadi', 'Indah', 'Joko', 'Kiki', 'Lina', 'Maya', 'Naufal'];

const SPEED_OPTIONS = [
  { label: '0.5x', ms: 1200 },
  { label: '1x', ms: 680 },
  { label: '2x', ms: 340 },
  { label: '4x', ms: 150 },
];

export function SecretSantaSimulationView() {
  const [participants, setParticipants] = useState<string[]>(DEFAULT_PARTICIPANTS);
  const [newName, setNewName] = useState('');
  const [result, setResult] = useState<SecretSantaResult>(() =>
    runSecretSantaRejectionSampling(DEFAULT_PARTICIPANTS)
  );

  const [stepIdx, setStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedMs, setSpeedMs] = useState<number>(680);
  const [showCode, setShowCode] = useState<boolean>(true);
  const [showParticipantsEditor, setShowParticipantsEditor] = useState<boolean>(false);

  const [mcN, setMcN] = useState<number>(6);
  const [mcTrials, setMcTrials] = useState<number>(5000);
  const [mcResult, setMcResult] = useState<MonteCarloResult>(() =>
    runMonteCarloSimulation(6, 5000)
  );

  const [cmpN, setCmpN] = useState<number>(15);
  const [cmpMode, setCmpMode] = useState<'live' | 'notebook-small' | 'notebook-large'>('live');

  const santaSteps = useMemo(() => generateSecretSantaTrace(result), [result]);
  const totalSteps = santaSteps.length;
  const clampedStep = Math.max(0, Math.min(stepIdx, Math.max(0, totalSteps - 1)));
  const currentStep = santaSteps[clampedStep];

  const convergenceData = useMemo(() => {
    const rows = [];
    for (let k = 2; k <= 20; k++) {
      rows.push({
        n: k,
        probPercent: Number((theoreticalProbability(k) * 100).toFixed(4)),
        limitPercent: Number((INV_E * 100).toFixed(4)),
      });
    }
    return rows;
  }, []);

  const liveCompareRows = useMemo(() => {
    const points = [5, 8, 10, 12, 15, 18, 20, 22].filter((k) => k <= cmpN);
    if (!points.includes(cmpN)) points.push(cmpN);
    return points.map((k) => {
      const bm = benchmarkAtN(k);
      return {
        n: k,
        secretSantaMs: bm.secretSantaMs,
        recursiveMs: bm.recursiveMs,
        memoizationMs: bm.memoizationMs,
        iterativeTableMs: bm.iterativeTableMs,
        iterativeO1Ms: bm.iterativeO1Ms,
        inclusionExclusionMs: bm.inclusionExclusionMs,
        recursiveCalls: bm.recursiveCalls,
        secretSantaAttempts: bm.secretSantaAttempts,
      };
    });
  }, [cmpN]);

  const currentCompareSnapshot = liveCompareRows[liveCompareRows.length - 1];

  useEffect(() => {
    if (!isPlaying) return;
    if (clampedStep >= totalSteps - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev + 1 >= totalSteps) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, speedMs);
    return () => window.clearInterval(timer);
  }, [isPlaying, clampedStep, totalSteps, speedMs]);

  const codeHighlight = useMemo<CodeHighlightState>(() => {
    if (!currentStep) {
      return {
        activeLinesPython: [3],
        activeLinesTs: [1],
        liveVars: [],
        hint: 'Memulai undian_secret_santa.',
      };
    }

    const nVal = currentStep.participants.length;

    if (currentStep.phase === 'init') {
      return {
        activeLinesPython: [3, 4, 5, 7],
        activeLinesTs: [1, 2, 3, 4],
        liveVars: [
          { name: 'n', value: String(nVal) },
          { name: 'percobaan', value: '0' },
        ],
        hint: `Validasi n = ${nVal} >= 2, lalu set percobaan = 0 sebelum masuk loop while True.`,
      };
    }

    if (currentStep.phase === 'shuffle') {
      return {
        activeLinesPython: [8, 9, 10, 11],
        activeLinesTs: [5, 6, 7],
        liveVars: [
          { name: 'percobaan', value: String(currentStep.attemptNumber) },
          { name: 'penerima', value: `[${currentStep.receivers.slice(0, 3).join(', ')}...]` },
        ],
        hint: `Percobaan #${currentStep.attemptNumber}: menyalin daftar peserta dan mengocok penerima secara acak.`,
      };
    }

    if (currentStep.phase === 'check-element') {
      const idx = currentStep.checkIndex ?? 0;
      const giver = currentStep.participants[idx];
      const recv = currentStep.receivers[idx];
      const same = giver === recv;
      return {
        activeLinesPython: [12, 13, 14],
        activeLinesTs: [8, 9, 10],
        liveVars: [
          { name: 'i', value: String(idx) },
          { name: `peserta[${idx}]`, value: giver },
          { name: `penerima[${idx}]`, value: recv },
          { name: 'cocok', value: same ? 'False' : 'cek...' },
        ],
        hint: same
          ? `Titik tetap! peserta[${idx}] == penerima[${idx}] (${giver}), fungsi all() langsung mengembalikan False.`
          : `Memeriksa indeks i = ${idx}: ${giver} != ${recv} lolos, lanjut memeriksa indeks berikutnya.`,
      };
    }

    if (currentStep.phase === 'reject') {
      return {
        activeLinesPython: [15, 8],
        activeLinesTs: [11, 5],
        liveVars: [
          { name: 'percobaan', value: String(currentStep.attemptNumber) },
          { name: 'cocok', value: 'False' },
        ],
        hint: 'Karena cocok == False, blok if cocok dilewati dan while True mengulang ke pengacakan berikutnya.',
      };
    }

    return {
      activeLinesPython: [15, 16],
      activeLinesTs: [11, 12],
      liveVars: [
        { name: 'cocok', value: 'True' },
        { name: 'percobaan', value: String(currentStep.attemptNumber) },
        { name: 'status', value: 'RETURN' },
      ],
      hint: `cocok == True! Mengembalikan pasangan dict(zip(peserta, penerima)) dan percobaan = ${currentStep.attemptNumber}.`,
    };
  }, [currentStep]);

  const handleRunDraw = (list = participants, autoPlay = true) => {
    if (list.length < 2) return;
    const draw = runSecretSantaRejectionSampling(list);
    setResult(draw);
    setStepIdx(0);
    setIsPlaying(autoPlay);
  };

  const handleAddParticipant = () => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    if (participants.includes(trimmed)) return;
    const next = [...participants, trimmed];
    setParticipants(next);
    setNewName('');
    handleRunDraw(next, false);
  };

  const handleRemoveParticipant = (idx: number) => {
    if (participants.length <= 2) return;
    const next = participants.filter((_, i) => i !== idx);
    setParticipants(next);
    handleRunDraw(next, false);
  };

  const handleEditName = (idx: number, value: string) => {
    const next = [...participants];
    next[idx] = value;
    setParticipants(next);
  };

  const handlePresetCount = (targetCount: number) => {
    const pool = [...DEFAULT_PARTICIPANTS, ...EXTRA_NAMES];
    const next = Array.from(
      { length: targetCount },
      (_, idx) => pool[idx] ?? `Peserta ${idx + 1}`
    );
    setParticipants(next);
    handleRunDraw(next, false);
  };

  return (
    <div className="space-y-8">
      <header className="space-y-2 border-b border-[var(--border-subtle)] pb-5">
        <div className="font-num text-[11px] font-semibold tracking-widest text-[var(--accent-primary)] uppercase">
          05 · Simulasi Nyata · Rejection Sampling &amp; Monte Carlo
        </div>
        <h1 className="font-display text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
          Secret Santa Simulation &amp; Probability Lab
        </h1>
        <p className="max-w-3xl text-sm text-[var(--text-secondary)]">
          Simulasikan pengundian Secret Santa menggunakan metode <strong>Rejection Sampling</strong>,
          inspeksi graf koneksi antar peserta, dan uji konvergensi peluang menuju{' '}
          <span className="font-num font-semibold">1/e ≈ 36.79%</span> melalui Monte Carlo.
        </p>
      </header>

      {/* Part 1: Interactive Visualizer + Code Tracer */}
      <section className="space-y-5 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div className="flex items-center gap-2.5">
            <Gift className="h-5 w-5 text-[var(--accent-primary)]" aria-hidden="true" />
            <div>
              <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
                Visualisasi Algoritma Secret Santa (<span className="font-code text-base">undian_secret_santa</span>)
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Rejection Sampling: kocok ulang <span className="font-code">penerima</span> hingga
                semua <span className="font-code">peserta[i] ≠ penerima[i]</span>.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="font-num text-xs text-[var(--text-muted)]">Preset n:</span>
            {[3, 4, 6, 8, 10].map((cnt) => (
              <button
                key={cnt}
                type="button"
                onClick={() => handlePresetCount(cnt)}
                className={`font-num rounded-sm border px-2.5 py-1 text-xs font-bold transition-colors ${
                  participants.length === cnt
                    ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-elevated)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {cnt}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setShowParticipantsEditor((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)]"
            >
              <UserPlus className="h-3.5 w-3.5 text-[var(--viz-blue)]" aria-hidden="true" />
              <span>{showParticipantsEditor ? 'Tutup Editor Nama' : `Edit Nama (${participants.length})`}</span>
            </button>
            <button
              type="button"
              onClick={() => handleRunDraw(participants, true)}
              className="inline-flex items-center gap-2 rounded-sm bg-[var(--accent-primary)] px-4 py-1.5 text-xs font-semibold text-white hover:opacity-90"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isPlaying ? 'animate-spin' : ''}`} />
              <span>Jalankan Undian Baru</span>
            </button>
          </div>
        </div>

        {/* KPI Strip */}
        <div className="grid grid-cols-2 divide-y divide-[var(--border-subtle)] rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] sm:grid-cols-3 lg:grid-cols-5 lg:divide-x lg:divide-y-0">
          <div className="p-3">
            <div className="font-num text-[10px] font-semibold text-[var(--text-muted)] uppercase">
              Jumlah Peserta
            </div>
            <div className="font-num mt-1 text-xl font-bold text-[var(--text-primary)] tabular-nums">
              {result.participants.length}
            </div>
          </div>
          <div className="p-3">
            <div className="font-num text-[10px] font-semibold text-[var(--text-muted)] uppercase">
              Total Percobaan
            </div>
            <div className="font-num mt-1 text-xl font-bold text-[var(--viz-blue)] tabular-nums">
              {result.attempts}×
            </div>
          </div>
          <div className="p-3">
            <div className="font-num text-[10px] font-semibold text-[var(--text-muted)] uppercase">
              Derangement D(n)
            </div>
            <div className="font-num mt-1 truncate text-lg font-bold text-[var(--text-primary)] tabular-nums">
              {formatBigInt(result.validDerangements)}
            </div>
          </div>
          <div className="p-3">
            <div className="font-num text-[10px] font-semibold text-[var(--text-muted)] uppercase">
              Total Permutasi n!
            </div>
            <div className="font-num mt-1 truncate text-lg font-bold text-[var(--text-primary)] tabular-nums">
              {formatBigInt(result.totalPermutations)}
            </div>
          </div>
          <div className="p-3">
            <div className="font-num text-[10px] font-semibold text-[var(--text-muted)] uppercase">
              Peluang Teoritis
            </div>
            <div className="font-num mt-1 text-xl font-bold text-[var(--accent-primary)] tabular-nums">
              {(result.theoreticalProb * 100).toFixed(2)}%
            </div>
          </div>
        </div>

        {/* Optional Collapsible Participant Editor */}
        {showParticipantsEditor && (
          <div className="space-y-4 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                Editor Daftar Peserta ({participants.length})
              </h3>
              <span className="text-[11px] text-[var(--text-muted)]">
                Minimal 2 peserta · Edit nama lalu klik Jalankan Undian Baru
              </span>
            </div>

            <div className="flex gap-2">
              <label htmlFor="new-participant-input" className="sr-only">
                Nama peserta baru
              </label>
              <input
                id="new-participant-input"
                type="text"
                placeholder="Tambah nama peserta..."
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAddParticipant();
                }}
                className="flex-1 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddParticipant}
                className="inline-flex items-center gap-1 rounded-sm bg-[var(--accent-primary)] px-3 py-2 text-xs font-semibold text-white hover:opacity-90"
                aria-label="Tambah peserta"
              >
                <Plus className="h-4 w-4" />
                <span>Tambah</span>
              </button>
            </div>

            <div className="grid max-h-56 gap-2 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
              {participants.map((name, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="font-num w-5 text-center text-xs text-[var(--text-muted)]">
                    {idx + 1}.
                  </span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => handleEditName(idx, e.target.value)}
                    aria-label={`Ubah nama peserta ${idx + 1}`}
                    className="min-w-0 flex-1 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveParticipant(idx)}
                    disabled={participants.length <= 2}
                    className="rounded-sm p-1.5 text-[var(--text-muted)] hover:bg-[var(--viz-red-bg)] hover:text-[var(--viz-red)] disabled:opacity-35"
                    aria-label={`Hapus ${name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Playback Controls */}
        <div className="space-y-3 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="inline-flex items-center gap-1.5 rounded-sm bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
                aria-label={isPlaying ? 'Pause animasi Secret Santa' : 'Play animasi Secret Santa'}
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-3.5 w-3.5" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" />
                    <span>Play</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setStepIdx((prev) => Math.max(0, prev - 1));
                }}
                disabled={clampedStep <= 0}
                className="inline-flex items-center gap-1 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] disabled:opacity-40"
                aria-label="Langkah sebelumnya Secret Santa"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Prev</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setStepIdx((prev) => Math.min(totalSteps - 1, prev + 1));
                }}
                disabled={clampedStep >= totalSteps - 1}
                className="inline-flex items-center gap-1 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] disabled:opacity-40"
                aria-label="Langkah berikutnya Secret Santa"
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setStepIdx(0);
                }}
                className="inline-flex items-center gap-1 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                aria-label="Reset visualisasi Secret Santa"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1">
                <Gauge className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                <span className="font-num mr-1 text-[11px] text-[var(--text-muted)]">Speed</span>
                {SPEED_OPTIONS.map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => setSpeedMs(opt.ms)}
                    className={`font-num rounded-sm border px-2 py-1 text-[11px] font-semibold transition-colors ${
                      speedMs === opt.ms
                        ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-elevated)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                    aria-label={`Kecepatan Secret Santa ${opt.label}`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setShowCode((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-sm border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
              >
                <Code2 className="h-3.5 w-3.5 text-[var(--viz-blue)]" aria-hidden="true" />
                <span>{showCode ? 'Sembunyikan Kode' : 'Tampilkan Kode'}</span>
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <div className="font-num flex items-center justify-between text-[11px] text-[var(--text-muted)] tabular-nums">
              <span>
                Langkah {clampedStep + 1} dari {totalSteps}
              </span>
              <span>{Math.round(((clampedStep + 1) / Math.max(1, totalSteps)) * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={Math.max(0, totalSteps - 1)}
              value={clampedStep}
              onChange={(e) => {
                setIsPlaying(false);
                setStepIdx(Number(e.target.value));
              }}
              aria-label="Scrubber langkah Secret Santa"
              className="lab-slider w-full"
            />
          </div>
        </div>

        {/* Live Step Narration */}
        <div className="rounded-sm border border-[var(--viz-blue-border)] bg-[var(--viz-blue-bg)] px-4 py-3 text-sm font-medium text-[var(--text-primary)]">
          <span className="font-num mr-2 text-xs font-bold text-[var(--viz-blue)]">
            [STEP {clampedStep + 1}]
          </span>
          {currentStep?.description}
        </div>

        {/* Visualizer + Side-by-side Live Code Tracer */}
        <div className={showCode ? 'grid items-start gap-6 xl:grid-cols-12' : ''}>
          <div className={showCode ? 'min-w-0 xl:col-span-7' : 'min-w-0'}>
            {currentStep && (
              <SecretSantaVisualizer
                step={currentStep}
                theoreticalProb={result.theoreticalProb}
              />
            )}
          </div>

          {showCode && (
            <div className="min-w-0 xl:sticky xl:top-6 xl:col-span-5">
              <AlgorithmCodePanel algoId="secret-santa" highlight={codeHighlight} />
            </div>
          )}
        </div>
      </section>

      {/* Part 2: Probability Visualization & Monte Carlo Simulation */}
      <section className="space-y-6 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 sm:p-6">
        <div className="flex items-center gap-2.5 border-b border-[var(--border-subtle)] pb-4">
          <Percent className="h-5 w-5 text-[var(--accent-primary)]" aria-hidden="true" />
          <div>
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
              Probability Visualization &amp; Monte Carlo Simulator
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Perbandingan peluang teoritis <span className="font-num">D(n)/n!</span> dengan garis
              asimtotik <span className="font-num">1/e ≈ 36.79%</span> untuk n = 2..20.
            </p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Convergence Chart */}
          <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4 lg:col-span-7">
            <div className="font-num mb-2 text-xs font-semibold text-[var(--text-primary)]">
              Konvergensi Peluang Derangement D(n) / n! (%)
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={convergenceData} margin={{ top: 10, right: 16, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                  <XAxis dataKey="n" stroke="var(--text-muted)" tick={{ fontSize: 11 }} />
                  <YAxis domain={[30, 55]} stroke="var(--text-muted)" tick={{ fontSize: 11 }} unit="%" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--bg-elevated)',
                      borderColor: 'var(--border-strong)',
                      borderRadius: '2px',
                      color: 'var(--text-primary)',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <ReferenceLine
                    y={Number((INV_E * 100).toFixed(2))}
                    stroke="#D95D39"
                    strokeDasharray="5 5"
                    label={{
                      value: '1/e ≈ 36.79%',
                      position: 'insideTopRight',
                      fill: '#D95D39',
                      fontSize: 11,
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="probPercent"
                    name="Peluang D(n)/n! (%)"
                    stroke="#2563EB"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Interactive Monte Carlo Runner */}
          <div className="flex flex-col justify-between space-y-4 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] p-5 lg:col-span-5">
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] pb-2.5">
                <Dice5 className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                  Eksperimen Simulasi Monte Carlo
                </h3>
              </div>

              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <label htmlFor="mc-n-slider" className="font-semibold text-[var(--text-primary)]">
                    Jumlah Peserta (n)
                  </label>
                  <span className="font-num font-bold text-[var(--viz-blue)]">n = {mcN}</span>
                </div>
                <input
                  id="mc-n-slider"
                  type="range"
                  min={2}
                  max={20}
                  value={mcN}
                  onChange={(e) => setMcN(Number(e.target.value))}
                  className="lab-slider w-full"
                />
              </div>

              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <label
                    htmlFor="mc-trials-slider"
                    className="font-semibold text-[var(--text-primary)]"
                  >
                    Jumlah Percobaan Acak (Trials)
                  </label>
                  <span className="font-num font-bold text-[var(--viz-blue)] tabular-nums">
                    {mcTrials.toLocaleString('id-ID')}
                  </span>
                </div>
                <input
                  id="mc-trials-slider"
                  type="range"
                  min={500}
                  max={25000}
                  step={500}
                  value={mcTrials}
                  onChange={(e) => setMcTrials(Number(e.target.value))}
                  className="lab-slider w-full"
                />
              </div>

              <button
                type="button"
                onClick={() => setMcResult(runMonteCarloSimulation(mcN, mcTrials))}
                className="w-full rounded-sm bg-[var(--text-primary)] px-4 py-2.5 text-xs font-semibold text-[var(--bg-elevated)] hover:opacity-90"
              >
                Jalankan Simulasi Monte Carlo
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-[var(--border-subtle)] pt-4">
              <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
                <div className="font-num text-[10px] text-[var(--text-muted)] uppercase">
                  Peluang Teoritis
                </div>
                <div className="font-num mt-0.5 text-lg font-bold text-[var(--viz-blue)] tabular-nums">
                  {(mcResult.theoreticalProb * 100).toFixed(3)}%
                </div>
              </div>
              <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
                <div className="font-num text-[10px] text-[var(--text-muted)] uppercase">
                  Peluang Simulasi
                </div>
                <div className="font-num mt-0.5 text-lg font-bold text-[var(--viz-green)] tabular-nums">
                  {(mcResult.simulatedProb * 100).toFixed(3)}%
                </div>
              </div>
              <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
                <div className="font-num text-[10px] text-[var(--text-muted)] uppercase">
                  Selisih (Galat)
                </div>
                <div className="font-num mt-0.5 text-sm font-bold text-[var(--text-primary)] tabular-nums">
                  {(mcResult.difference * 100).toFixed(3)}%
                </div>
              </div>
              <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
                <div className="font-num text-[10px] text-[var(--text-muted)] uppercase">
                  Undian Sukses
                </div>
                <div className="font-num mt-0.5 text-sm font-bold text-[var(--text-primary)] tabular-nums">
                  {mcResult.successes.toLocaleString('id-ID')} /{' '}
                  {mcResult.trials.toLocaleString('id-ID')}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Part 3: Secret Santa vs Recursive & Iterative Comparison */}
      <section className="space-y-6 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div className="flex items-center gap-2.5">
            <Cpu className="h-5 w-5 text-[var(--accent-primary)]" aria-hidden="true" />
            <div>
              <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
                Perbandingan Secret Santa vs Algoritma Rekursif &amp; Iteratif
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Membandingkan <span className="font-code">undian_secret_santa</span> (Rejection
                Sampling) dengan algoritma penghitung <span className="font-num">D(n)</span> sesuai
                hasil notebook.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] p-1">
            {(
              [
                { id: 'live', label: 'Benchmark Browser Langsung' },
                { id: 'notebook-small', label: 'Data Notebook: n Kecil (5–28)' },
                { id: 'notebook-large', label: 'Data Notebook: n Besar (100–900)' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCmpMode(tab.id)}
                className={`rounded-xs px-3 py-1.5 text-xs font-semibold ${
                  cmpMode === tab.id
                    ? 'bg-[var(--text-primary)] text-[var(--bg-elevated)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* 3 Comparison Summary Cells */}
        <div className="grid divide-y divide-[var(--border-subtle)] rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] md:grid-cols-3 md:divide-x md:divide-y-0">
          <div className="space-y-2 p-4">
            <div className="font-num text-xs font-bold text-[var(--accent-primary)] uppercase">
              Undian Secret Santa (Rejection Sampling)
            </div>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              Menghasilkan <strong>1 pasangan acak valid</strong>. Karena peluang lolos konvergen ke{' '}
              <span className="font-num">1/e ≈ 36.8%</span>, rata-rata hanya butuh{' '}
              <span className="font-num font-bold text-[var(--text-primary)]">e ≈ 2.72</span>{' '}
              pengacakan (<span className="font-num">O(n)</span> waktu ekspektasi).
            </p>
          </div>
          <div className="space-y-2 p-4">
            <div className="font-num text-xs font-bold text-[var(--viz-yellow)] uppercase">
              Rekursif Murni vs Memoization
            </div>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              Rekursif Murni meledak <span className="font-num">O(φⁿ)</span> (pada{' '}
              <span className="font-num">n = 28</span> butuh <strong>1.028.457</strong> panggilan).
              Memoization mempercepat ke <span className="font-num">O(n)</span>, tetapi kena{' '}
              <span className="font-code text-[var(--viz-red)]">RecursionError</span> pada{' '}
              <span className="font-num">n = 3000</span> di Python.
            </p>
          </div>
          <div className="space-y-2 p-4">
            <div className="font-num text-xs font-bold text-[var(--viz-green)] uppercase">
              Iteratif O(1) &amp; Tabel DP
            </div>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              Waktu linear <span className="font-num">O(n)</span> tanpa batas stack rekursi. Versi{' '}
              <strong>Iteratif O(1)</strong> tercepat pada benchmark notebook dan sukses menghitung{' '}
              <span className="font-num">D(3000)</span> (9.131 digit) tanpa gagal.
            </p>
          </div>
        </div>

        {cmpMode === 'live' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4">
              <div className="min-w-[220px] flex-1">
                <div className="mb-1 flex justify-between text-xs">
                  <label htmlFor="santa-cmp-n" className="font-bold text-[var(--text-primary)]">
                    Rentang Uji Benchmark Browser (n = 5 sampai {cmpN})
                  </label>
                  <span className="font-num font-bold text-[var(--viz-blue)]">n = {cmpN}</span>
                </div>
                <input
                  id="santa-cmp-n"
                  type="range"
                  min={8}
                  max={22}
                  value={cmpN}
                  onChange={(e) => setCmpN(Number(e.target.value))}
                  className="lab-slider w-full"
                />
              </div>
              {currentCompareSnapshot && (
                <div className="font-num flex flex-wrap gap-2 text-xs">
                  <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5">
                    <span className="text-[var(--text-muted)]">Secret Santa: </span>
                    <strong className="text-[var(--accent-primary)]">
                      {currentCompareSnapshot.secretSantaMs} ms
                    </strong>
                  </div>
                  <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5">
                    <span className="text-[var(--text-muted)]">Iteratif O(1): </span>
                    <strong className="text-[var(--viz-green)]">
                      {currentCompareSnapshot.iterativeO1Ms} ms
                    </strong>
                  </div>
                  <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5">
                    <span className="text-[var(--text-muted)]">Rekursif Murni: </span>
                    <strong className="text-[var(--viz-yellow)]">
                      {currentCompareSnapshot.recursiveMs ?? 'Lambat'} ms (
                      {currentCompareSnapshot.recursiveCalls.toLocaleString('id-ID')} call)
                    </strong>
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4">
              <div className="font-num mb-2 text-xs font-semibold text-[var(--text-primary)]">
                Waktu Eksekusi Nyata (ms, skala log): Secret Santa vs Rekursif &amp; Iteratif
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={liveCompareRows} margin={{ top: 10, right: 16, left: 4, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                    <XAxis dataKey="n" stroke="var(--text-muted)" tick={{ fontSize: 11 }} />
                    <YAxis
                      scale="log"
                      domain={['auto', 'auto']}
                      stroke="var(--text-muted)"
                      tick={{ fontSize: 11 }}
                      width={58}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--bg-elevated)',
                        borderColor: 'var(--border-strong)',
                        borderRadius: '2px',
                        color: 'var(--text-primary)',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Line
                      type="monotone"
                      dataKey="secretSantaMs"
                      name="Secret Santa (Rejection)"
                      stroke="#D95D39"
                      strokeWidth={2.5}
                      dot={{ r: 3 }}
                      isAnimationActive={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="recursiveMs"
                      name="Rekursif Murni"
                      stroke="#B45309"
                      strokeWidth={2.4}
                      dot={{ r: 3 }}
                      isAnimationActive={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="memoizationMs"
                      name="Memoization"
                      stroke="#7C3AED"
                      strokeWidth={2.2}
                      dot={{ r: 3 }}
                      isAnimationActive={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="iterativeTableMs"
                      name="Iteratif Tabel"
                      stroke="#2563EB"
                      strokeWidth={2.2}
                      dot={{ r: 3 }}
                      isAnimationActive={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="iterativeO1Ms"
                      name="Iteratif O(1)"
                      stroke="#2E6F56"
                      strokeWidth={2.5}
                      dot={{ r: 3 }}
                      isAnimationActive={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {cmpMode === 'notebook-small' && (
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4 lg:col-span-6">
              <div className="font-num mb-2 text-xs font-semibold text-[var(--text-primary)]">
                Benchmark Notebook n = 5..28 (detik, skala log)
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={NOTEBOOK_SMALL_BENCHMARKS}
                    margin={{ top: 10, right: 14, left: 4, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                    <XAxis dataKey="n" stroke="var(--text-muted)" tick={{ fontSize: 11 }} />
                    <YAxis
                      scale="log"
                      domain={['auto', 'auto']}
                      stroke="var(--text-muted)"
                      tick={{ fontSize: 11 }}
                      width={64}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--bg-elevated)',
                        borderColor: 'var(--border-strong)',
                        borderRadius: '2px',
                        color: 'var(--text-primary)',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Line
                      type="monotone"
                      dataKey="recursiveSec"
                      name="Rekursif Murni (s)"
                      stroke="#B45309"
                      strokeWidth={2.5}
                      dot={{ r: 3 }}
                      isAnimationActive={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="memoSec"
                      name="Memoization (s)"
                      stroke="#7C3AED"
                      strokeWidth={2.2}
                      dot={{ r: 3 }}
                      isAnimationActive={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="iterativeTableSec"
                      name="Iteratif Tabel (s)"
                      stroke="#2563EB"
                      strokeWidth={2.2}
                      dot={{ r: 3 }}
                      isAnimationActive={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="iterativeO1Sec"
                      name="Iteratif O(1) (s)"
                      stroke="#2E6F56"
                      strokeWidth={2.5}
                      dot={{ r: 3 }}
                      isAnimationActive={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="overflow-x-auto rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4 lg:col-span-6">
              <table className="font-num w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                    <th className="py-2 pr-3">n</th>
                    <th className="py-2 pr-3">Panggilan Rekursif</th>
                    <th className="py-2 pr-3">Rekursif (s)</th>
                    <th className="py-2 pr-3">Memo (s)</th>
                    <th className="py-2">Iteratif O(1) (s)</th>
                  </tr>
                </thead>
                <tbody>
                  {NOTEBOOK_SMALL_BENCHMARKS.map((row) => (
                    <tr
                      key={row.n}
                      className="border-b border-[var(--border-subtle)]/60 tabular-nums"
                    >
                      <td className="py-2 pr-3 font-bold text-[var(--text-primary)]">{row.n}</td>
                      <td className="py-2 pr-3 text-[var(--viz-yellow)]">
                        {row.recursiveCalls.toLocaleString('id-ID')}
                      </td>
                      <td className="py-2 pr-3 text-[var(--viz-red)]">
                        {row.recursiveSec.toFixed(6)}
                      </td>
                      <td className="py-2 pr-3 text-[var(--viz-blue)]">
                        {row.memoSec.toFixed(6)}
                      </td>
                      <td className="py-2 font-bold text-[var(--viz-green)]">
                        {row.iterativeO1Sec.toFixed(6)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {cmpMode === 'notebook-large' && (
          <div className="space-y-4">
            <div className="grid gap-5 lg:grid-cols-12">
              <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4 lg:col-span-6">
                <div className="font-num mb-2 text-xs font-semibold text-[var(--text-primary)]">
                  Benchmark Notebook n = 100..900 (detik, tanpa Rekursif Murni)
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={NOTEBOOK_LARGE_BENCHMARKS}
                      margin={{ top: 10, right: 14, left: 4, bottom: 4 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                      <XAxis dataKey="n" stroke="var(--text-muted)" tick={{ fontSize: 11 }} />
                      <YAxis stroke="var(--text-muted)" tick={{ fontSize: 11 }} width={64} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--bg-elevated)',
                          borderColor: 'var(--border-strong)',
                          borderRadius: '2px',
                          color: 'var(--text-primary)',
                          fontSize: '12px',
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: '11px' }} />
                      <Bar
                        dataKey="iterativeO1Sec"
                        name="Iteratif O(1)"
                        fill="#2E6F56"
                        radius={[2, 2, 0, 0]}
                        isAnimationActive={false}
                      />
                      <Bar
                        dataKey="iterativeTableSec"
                        name="Iteratif Tabel"
                        fill="#2563EB"
                        radius={[2, 2, 0, 0]}
                        isAnimationActive={false}
                      />
                      <Bar
                        dataKey="memoSec"
                        name="Memoization"
                        fill="#7C3AED"
                        radius={[2, 2, 0, 0]}
                        isAnimationActive={false}
                      />
                      <Bar
                        dataKey="inclusionExclusionSec"
                        name="Inklusi-Eksklusi"
                        fill="#D95D39"
                        radius={[2, 2, 0, 0]}
                        isAnimationActive={false}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="overflow-x-auto rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4 lg:col-span-6">
                <table className="font-num w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                      <th className="py-2 pr-3">n</th>
                      <th className="py-2 pr-3">Iter O(1) (s)</th>
                      <th className="py-2 pr-3">Tabel DP (s)</th>
                      <th className="py-2 pr-3">Memo (s)</th>
                      <th className="py-2">Incl-Excl (s)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {NOTEBOOK_LARGE_BENCHMARKS.map((row) => (
                      <tr
                        key={row.n}
                        className="border-b border-[var(--border-subtle)]/60 tabular-nums"
                      >
                        <td className="py-2 pr-3 font-bold text-[var(--text-primary)]">{row.n}</td>
                        <td className="py-2 pr-3 font-bold text-[var(--viz-green)]">
                          {row.iterativeO1Sec.toFixed(6)}
                        </td>
                        <td className="py-2 pr-3 text-[var(--viz-blue)]">
                          {row.iterativeTableSec.toFixed(6)}
                        </td>
                        <td className="py-2 pr-3 text-[var(--text-secondary)]">
                          {row.memoSec.toFixed(6)}
                        </td>
                        <td className="py-2 text-[var(--accent-primary)]">
                          {row.inclusionExclusionSec.toFixed(6)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-sm border border-[var(--viz-yellow-border)] bg-[var(--viz-yellow-bg)] px-4 py-3 text-xs text-[var(--text-primary)]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--viz-yellow)]" aria-hidden="true" />
              <div>
                <strong>Uji Batas Stack Notebook (n = 3000):</strong> dengan{' '}
                <span className="font-code">sys.setrecursionlimit(1000)</span>,{' '}
                <span className="font-code text-[var(--viz-red)]">derangement_memo(3000)</span>{' '}
                memicu <span className="font-code">RecursionError</span>, sedangkan{' '}
                <span className="font-code text-[var(--viz-green)]">derangement_iteratif(3000)</span>{' '}
                berhasil menghasilkan nilai dengan <strong>9.131 digit</strong>.
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
