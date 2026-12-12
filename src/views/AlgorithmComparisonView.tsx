import { useMemo, useState } from 'react';
import { BarChart3, CheckSquare, Cpu, LineChart as LineIcon, Sparkles, TrendingUp } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ALGORITHMS_META,
  AlgorithmId,
  benchmarkAtN,
  derangementIterativeO1,
  formatBigInt,
  getRecommendedAlgorithm,
} from '../algorithms/derangement';

type ChartKind = 'line' | 'bar' | 'area';
type MetricKind = 'operations' | 'time' | 'memory';
type ComparisonAlgoId = AlgorithmId | 'secret-santa';

interface ComparisonAlgoEntry {
  id: ComparisonAlgoId;
  code: string;
  name: string;
  shortName: string;
  timeComplexity: string;
  spaceComplexity: string;
  pros: string[];
  cons: string[];
}

const COMPARE_ALGOS: ComparisonAlgoEntry[] = [
  ...ALGORITHMS_META.map((a) => ({
    id: a.id as ComparisonAlgoId,
    code: a.code,
    name: a.name,
    shortName: a.shortName,
    timeComplexity: a.timeComplexity,
    spaceComplexity: a.spaceComplexity,
    pros: a.pros,
    cons: a.cons,
  })),
  {
    id: 'secret-santa',
    code: 'G',
    name: 'Secret Santa (Rejection Sampling)',
    shortName: 'Secret Santa',
    timeComplexity: 'O(n) ekspektasi',
    spaceComplexity: 'O(n)',
    pros: ['Menghasilkan 1 undian acak nyata rata-rata dalam ~2.72 kali kocok (peluang 1/e)'],
    cons: ['Bersifat probabilistik (bukan penghitung jumlah D(n))'],
  },
];

const ALGO_COLORS: Record<ComparisonAlgoId, string> = {
  'brute-force': '#C2410C',
  recursive: '#B45309',
  memoization: '#7C3AED',
  'iterative-table': '#2563EB',
  'iterative-o1': '#2E6F56',
  'inclusion-exclusion': '#0F766E',
  'secret-santa': '#D95D39',
};

export function AlgorithmComparisonView() {
  const [maxN, setMaxN] = useState<number>(12);
  const [chartType, setChartType] = useState<ChartKind>('line');
  const [metric, setMetric] = useState<MetricKind>('operations');
  const [logScale, setLogScale] = useState<boolean>(true);
  const [enabledAlgos, setEnabledAlgos] = useState<Record<ComparisonAlgoId, boolean>>({
    'brute-force': true,
    recursive: true,
    memoization: true,
    'iterative-table': true,
    'iterative-o1': true,
    'inclusion-exclusion': true,
    'secret-santa': true,
  });

  const seriesData = useMemo(() => {
    const rows = [];
    for (let k = 2; k <= maxN; k++) {
      const bm = benchmarkAtN(k);
      rows.push({
        n: k,
        'brute-force':
          metric === 'time'
            ? bm.bruteForceMs
            : metric === 'memory'
              ? k <= 7
                ? k
                : null
              : bm.bruteForceOps,
        recursive:
          metric === 'time'
            ? bm.recursiveMs
            : metric === 'memory'
              ? k <= 20
                ? k
                : null
              : bm.recursiveCalls,
        memoization:
          metric === 'time'
            ? bm.memoizationMs
            : metric === 'memory'
              ? bm.memoryMemoUnits
              : bm.memoCalls,
        'iterative-table':
          metric === 'time'
            ? bm.iterativeTableMs
            : metric === 'memory'
              ? bm.memoryTableUnits
              : bm.iterativeOps,
        'iterative-o1':
          metric === 'time'
            ? bm.iterativeO1Ms
            : metric === 'memory'
              ? bm.memoryO1Units
              : bm.iterativeOps,
        'inclusion-exclusion':
          metric === 'time'
            ? bm.inclusionExclusionMs
            : metric === 'memory'
              ? bm.memoryInclusionUnits
              : bm.iterativeOps,
        'secret-santa':
          metric === 'time'
            ? bm.secretSantaMs
            : metric === 'memory'
              ? bm.memorySecretSantaUnits
              : bm.secretSantaExpectedOps,
      });
    }
    return rows;
  }, [maxN, metric]);

  const currentBenchmark = useMemo(() => benchmarkAtN(maxN), [maxN]);
  const recommendation = useMemo(() => getRecommendedAlgorithm(maxN), [maxN]);

  const toggleAlgo = (id: ComparisonAlgoId) => {
    setEnabledAlgos((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const activeAlgos = COMPARE_ALGOS.filter((a) => enabledAlgos[a.id]);
  const yAxisScale = logScale && metric !== 'memory' ? 'log' : 'auto';

  const renderChart = () => {
    const commonProps = {
      data: seriesData,
      margin: { top: 12, right: 18, left: 6, bottom: 4 },
    };

    const axesAndGrid = (
      <>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
        <XAxis
          dataKey="n"
          stroke="var(--text-muted)"
          tick={{ fontSize: 12 }}
          label={{
            value: 'n (Peserta)',
            position: 'insideBottomRight',
            offset: -2,
            fill: 'var(--text-muted)',
            fontSize: 11,
          }}
        />
        <YAxis
          scale={yAxisScale}
          domain={yAxisScale === 'log' ? ['auto', 'auto'] : [0, 'auto']}
          allowDataOverflow={yAxisScale === 'log'}
          padding={{ top: 14, bottom: 4 }}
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
        <Legend wrapperStyle={{ fontSize: '12px' }} />
      </>
    );

    if (chartType === 'bar') {
      return (
        <BarChart {...commonProps}>
          {axesAndGrid}
          {activeAlgos.map((algo) => (
            <Bar
              key={algo.id}
              dataKey={algo.id}
              name={algo.shortName}
              fill={ALGO_COLORS[algo.id]}
              radius={[2, 2, 0, 0]}
              isAnimationActive={false}
            />
          ))}
        </BarChart>
      );
    }

    if (chartType === 'area') {
      return (
        <AreaChart {...commonProps}>
          {axesAndGrid}
          {activeAlgos.map((algo) => (
            <Area
              key={algo.id}
              type="monotone"
              dataKey={algo.id}
              name={algo.shortName}
              stroke={ALGO_COLORS[algo.id]}
              fill={ALGO_COLORS[algo.id]}
              fillOpacity={0.12}
              strokeWidth={2.2}
              connectNulls={false}
              isAnimationActive={false}
            />
          ))}
        </AreaChart>
      );
    }

    return (
      <LineChart {...commonProps}>
        {axesAndGrid}
        {activeAlgos.map((algo) => (
          <Line
            key={algo.id}
            type="monotone"
            dataKey={algo.id}
            name={algo.shortName}
            stroke={ALGO_COLORS[algo.id]}
            strokeWidth={2.4}
            dot={{ r: 3 }}
            activeDot={{ r: 5 }}
            connectNulls={false}
            isAnimationActive={false}
          />
        ))}
      </LineChart>
    );
  };

  return (
    <div className="space-y-8">
      <header className="space-y-2 border-b border-[var(--border-subtle)] pb-5">
        <div className="font-num text-[11px] font-semibold tracking-widest text-[var(--accent-primary)] uppercase">
          04 · Benchmark &amp; Perbandingan Empiris
        </div>
        <h1 className="font-display text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
          Algorithm Comparison &amp; Benchmark
        </h1>
        <p className="max-w-3xl text-sm text-[var(--text-secondary)]">
          Bandingkan waktu eksekusi nyata di browser, pertumbuhan jumlah operasi, pemanggilan fungsi,
          serta kebutuhan memori untuk seluruh 6 algoritma <span className="font-num">D(n)</span> dan{' '}
          <strong>Secret Santa (Rejection Sampling)</strong>.
        </p>
      </header>

      {/* Controls & Recommendation */}
      <section className="space-y-5 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 sm:p-6">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div>
              <div className="mb-2 flex items-center justify-between text-xs">
                <label htmlFor="cmp-n-slider" className="font-bold text-[var(--text-primary)]">
                  Rentang Uji Nilai n (2 sampai {maxN})
                </label>
                <span className="font-num font-bold text-[var(--viz-blue)] tabular-nums">
                  D({maxN}) = {formatBigInt(derangementIterativeO1(maxN))}
                </span>
              </div>
              <input
                id="cmp-n-slider"
                type="range"
                min={3}
                max={25}
                value={maxN}
                onChange={(e) => setMaxN(Number(e.target.value))}
                className="lab-slider w-full"
              />
              <div className="font-num mt-1 flex justify-between text-[11px] text-[var(--text-muted)]">
                <span>n = 3</span>
                <span>n = 10</span>
                <span>n = 18</span>
                <span>n = 25</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-0.5 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] p-0.5">
                <button
                  type="button"
                  onClick={() => setChartType('line')}
                  className={`inline-flex items-center gap-1.5 rounded-xs px-3 py-1.5 text-xs font-semibold transition-colors ${
                    chartType === 'line'
                      ? 'bg-[var(--text-primary)] text-[var(--bg-elevated)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <LineIcon className="h-3.5 w-3.5" /> Line
                </button>
                <button
                  type="button"
                  onClick={() => setChartType('bar')}
                  className={`inline-flex items-center gap-1.5 rounded-xs px-3 py-1.5 text-xs font-semibold transition-colors ${
                    chartType === 'bar'
                      ? 'bg-[var(--text-primary)] text-[var(--bg-elevated)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <BarChart3 className="h-3.5 w-3.5" /> Bar
                </button>
                <button
                  type="button"
                  onClick={() => setChartType('area')}
                  className={`inline-flex items-center gap-1.5 rounded-xs px-3 py-1.5 text-xs font-semibold transition-colors ${
                    chartType === 'area'
                      ? 'bg-[var(--text-primary)] text-[var(--bg-elevated)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <TrendingUp className="h-3.5 w-3.5" /> Area
                </button>
              </div>

              <div className="flex items-center gap-0.5 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] p-0.5">
                {(
                  [
                    { id: 'operations', label: 'Operasi / Panggilan' },
                    { id: 'time', label: 'Waktu Nyata (ms)' },
                    { id: 'memory', label: 'Unit Memori' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMetric(m.id)}
                    className={`rounded-xs px-3 py-1.5 text-xs font-semibold transition-colors ${
                      metric === m.id
                        ? 'bg-[var(--accent-primary)] text-white'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {metric !== 'memory' && (
                <label className="flex cursor-pointer items-center gap-2 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)]">
                  <input
                    type="checkbox"
                    checked={logScale}
                    onChange={(e) => setLogScale(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[var(--accent-primary)]"
                  />
                  <span>Skala Logaritmik</span>
                </label>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="font-num flex items-center gap-1.5 text-[11px] font-semibold text-[var(--text-muted)] uppercase">
                <CheckSquare className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Filter Seri Algoritma</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {COMPARE_ALGOS.map((algo) => (
                  <label
                    key={algo.id}
                    className="flex cursor-pointer items-center gap-2 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)]"
                  >
                    <input
                      type="checkbox"
                      checked={enabledAlgos[algo.id]}
                      onChange={() => toggleAlgo(algo.id)}
                      className="h-3.5 w-3.5"
                      style={{ accentColor: ALGO_COLORS[algo.id] }}
                    />
                    <span>{algo.shortName}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Automatic Recommendation */}
          <div className="flex flex-col justify-between rounded-sm border border-[var(--border-strong)] bg-[var(--bg-base)] p-5 lg:col-span-5">
            <div className="space-y-2.5">
              <div className="font-num flex items-center gap-2 text-xs font-bold text-[var(--accent-primary)] uppercase">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Rekomendasi Otomatis (n = {maxN})</span>
              </div>
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                {recommendation.headline}
              </h2>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                {recommendation.explanation}
              </p>
            </div>

            <div className="font-num mt-4 grid grid-cols-3 gap-2 border-t border-[var(--border-subtle)] pt-3 text-xs">
              <div>
                <div className="text-[10px] text-[var(--text-muted)]">Rekursif</div>
                <div className="font-bold text-[var(--viz-yellow)] tabular-nums">
                  {currentBenchmark.recursiveCalls.toLocaleString('id-ID')}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-[var(--text-muted)]">Memo</div>
                <div className="font-bold text-[var(--viz-blue)] tabular-nums">
                  {currentBenchmark.memoCalls.toLocaleString('id-ID')}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-[var(--text-muted)]">Iteratif O(1)</div>
                <div className="font-bold text-[var(--viz-green)] tabular-nums">
                  {currentBenchmark.iterativeOps}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Chart */}
        <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
            <span className="font-semibold text-[var(--text-primary)]">
              Grafik{' '}
              {metric === 'operations'
                ? 'Jumlah Operasi / Pemanggilan Fungsi'
                : metric === 'time'
                  ? 'Waktu Eksekusi Benchmark Nyata (ms)'
                  : 'Penggunaan Memori Tambahan (Unit)'}
            </span>
            <span className="font-num text-[11px]">
              Brute Force dibatasi n ≤ 7 &amp; Rekursif Murni n ≤ 20 demi stabilitas browser.
            </span>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {renderChart()}
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Analytical Complexity Table */}
      <section className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6">
        <div className="mb-4 flex items-center gap-2 border-b border-[var(--border-subtle)] pb-3">
          <Cpu className="h-5 w-5 text-[var(--accent-primary)]" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Tabel Perbandingan Kompleksitas &amp; Karakteristik (6 Algoritma D(n) + Secret Santa)
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="font-num border-b border-[var(--border-strong)] text-[11px] text-[var(--text-muted)] uppercase">
                <th className="py-3 pr-4">Algoritma</th>
                <th className="py-3 pr-4">Kompleksitas Waktu</th>
                <th className="py-3 pr-4">Kompleksitas Ruang</th>
                <th className="py-3 pr-4">Benchmark n = {maxN}</th>
                <th className="py-3">Kelebihan &amp; Keterbatasan</th>
              </tr>
            </thead>
            <tbody>
              {COMPARE_ALGOS.map((algo) => {
                const liveVal =
                  algo.id === 'brute-force'
                    ? currentBenchmark.bruteForceMs !== null
                      ? `${currentBenchmark.bruteForceMs} ms`
                      : 'Tidak layak (n > 7)'
                    : algo.id === 'recursive'
                      ? currentBenchmark.recursiveMs !== null
                        ? `${currentBenchmark.recursiveMs} ms (${currentBenchmark.recursiveCalls.toLocaleString('id-ID')} call)`
                        : `Terlalu besar (${currentBenchmark.recursiveCalls.toLocaleString('id-ID')} call)`
                      : algo.id === 'memoization'
                        ? `${currentBenchmark.memoizationMs} ms (${currentBenchmark.memoCalls} call)`
                        : algo.id === 'iterative-table'
                          ? `${currentBenchmark.iterativeTableMs} ms`
                          : algo.id === 'iterative-o1'
                            ? `${currentBenchmark.iterativeO1Ms} ms`
                            : algo.id === 'inclusion-exclusion'
                              ? `${currentBenchmark.inclusionExclusionMs} ms`
                              : `${currentBenchmark.secretSantaMs} ms (${currentBenchmark.secretSantaAttempts}× acak)`;

                return (
                  <tr
                    key={algo.id}
                    className="border-b border-[var(--border-subtle)] align-top hover:bg-[var(--bg-base)]"
                  >
                    <td className="py-3.5 pr-4">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-xs"
                          style={{ backgroundColor: ALGO_COLORS[algo.id] }}
                        />
                        <span className="font-display font-bold text-[var(--text-primary)]">
                          {algo.code}. {algo.name}
                        </span>
                      </div>
                    </td>
                    <td className="font-num py-3.5 pr-4 font-semibold text-[var(--viz-blue)]">
                      {algo.timeComplexity}
                    </td>
                    <td className="font-num py-3.5 pr-4 text-[var(--text-primary)]">
                      {algo.spaceComplexity}
                    </td>
                    <td className="font-num py-3.5 pr-4 text-xs text-[var(--text-secondary)] tabular-nums">
                      {liveVal}
                    </td>
                    <td className="py-3.5 text-xs leading-relaxed">
                      <div className="text-[var(--viz-green)]">+ {algo.pros[0]}</div>
                      <div className="text-[var(--viz-red)]">- {algo.cons[0]}</div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
