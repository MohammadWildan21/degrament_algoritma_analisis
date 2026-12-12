import { useMemo, useState } from 'react';
import { Activity, AlertOctagon, Cpu, Layers, Repeat, ShieldAlert } from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PHI, derangementMemo, derangementRecursive } from '../algorithms/derangement';

interface ConceptTab {
  id: string;
  title: string;
  icon: typeof Activity;
  badge: string;
  summary: string;
  detail: string;
}

const CONCEPTS: ConceptTab[] = [
  {
    id: 'time',
    title: 'Time Complexity',
    icon: Activity,
    badge: 'O(n × n!) vs O(φⁿ) vs O(n)',
    summary:
      'Kompleksitas waktu mengukur laju peningkatan jumlah operasi dasar seiring membesarnya n.',
    detail:
      'Brute Force memeriksa seluruh n! permutasi dengan biaya O(n) tiap permutasi sehingga O(n × n!). Rekursif Murni bercabang biner dengan rasio pertumbuhan Fibonacci O(φⁿ), di mana φ ≈ 1.618. Pendekatan Memoization, Tabel DP, Iteratif O(1), dan Inklusi-Eksklusi memangkasnya menjadi linear O(n).',
  },
  {
    id: 'space',
    title: 'Space Complexity',
    icon: Cpu,
    badge: 'O(n) vs O(1)',
    summary:
      'Kompleksitas ruang menghitung memori tambahan selain input yang dipakai selama eksekusi.',
    detail:
      'Rekursif Murni dan Memoization memakan O(n) untuk call stack (ditambah tabel cache O(n) pada memoization). Iteratif Tabel DP juga memakai array berukuran n+1 (O(n)). Iteratif Dua Variabel (prev2, prev1) dan Inklusi-Eksklusi hanya memakai beberapa variabel tetap, sehingga O(1).',
  },
  {
    id: 'depth',
    title: 'Recursion Depth',
    icon: Layers,
    badge: 'Kedalaman Call Stack = n',
    summary:
      'Setiap pemanggilan D(k) menumpuk frame baru di call stack sebelum mencapai base case D(1) atau D(0).',
    detail:
      'Baik Rekursif Murni maupun Memoization menelusuri cabang kiri D(n) → D(n-1) → ... → D(1) hingga kedalaman tepat n frame aktif secara bersamaan.',
  },
  {
    id: 'overflow',
    title: 'Stack Overflow',
    icon: AlertOctagon,
    badge: 'RecursionError pada n = 3000',
    summary:
      'Jika kedalaman rekursi melampaui batas call stack runtime, program akan crash dengan Stack Overflow / RecursionError.',
    detail:
      'Pada pengujian Python untuk n = 3000, Rekursif dengan Memoization gagal karena melampaui batas recursion limit (~1000 frame), sedangkan Iteratif Tabel DP dan Iteratif O(1) berhasil menuntaskannya dalam ~0.002 detik tanpa error.',
  },
  {
    id: 'repeated',
    title: 'Repeated Subproblems',
    icon: Repeat,
    badge: 'Overlapping Subproblems',
    summary:
      'Rekursif Murni menghitung submasalah yang sama ribuan hingga jutaan kali.',
    detail:
      'Untuk menghitung D(5), fungsi D(3) dipanggil 2 kali dan D(2) dipanggil 3 kali. Pada n = 25, total pemanggilan melonjak menjadi 242.785 kali padahal hanya ada 26 nilai unik D(0)..D(25).',
  },
  {
    id: 'dp',
    title: 'Dynamic Programming',
    icon: ShieldAlert,
    badge: 'Top-Down vs Bottom-Up',
    summary:
      'Dynamic Programming menyelesaikan setiap submasalah tepat satu kali dengan menyimpan hasilnya.',
    detail:
      'Top-Down (Memoization) menyimpan hasil ke cache saat rekursi berjalan, sementara Bottom-Up (Iteratif Tabel DP & O(1)) mengisi solusi dari kasus terkecil D(0), D(1) hingga D(n) tanpa rekursi.',
  },
];

export function ComplexityAnalysisView() {
  const [selectedConceptId, setSelectedConceptId] = useState<string>('time');
  const [compareN, setCompareN] = useState<number>(15);

  const selectedConcept = CONCEPTS.find((c) => c.id === selectedConceptId) ?? CONCEPTS[0];

  const growthData = useMemo(() => {
    const rows = [];
    for (let k = 1; k <= 12; k++) {
      let fact = 1;
      for (let j = 2; j <= k; j++) fact *= j;
      rows.push({
        n: k,
        factorial: k <= 9 ? k * fact : null,
        exponential: Math.round(Math.pow(PHI, k)),
        linear: k,
        constant: 1,
      });
    }
    return rows;
  }, []);

  const naiveRes = useMemo(() => derangementRecursive(Math.min(compareN, 25)), [compareN]);
  const memoRes = useMemo(() => derangementMemo(compareN), [compareN]);
  const speedupRatio = Math.round(naiveRes.calls / Math.max(1, memoRes.calls));

  return (
    <div className="space-y-8">
      <header className="space-y-2 border-b border-[var(--border-subtle)] pb-5">
        <div className="font-num text-[11px] font-semibold tracking-widest text-[var(--accent-primary)] uppercase">
          06 · Analisis Asimtotik &amp; Arsitektur Memori
        </div>
        <h1 className="font-display text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
          Complexity Analysis
        </h1>
        <p className="max-w-3xl text-sm text-[var(--text-secondary)]">
          Eksplorasi perbedaan antara kompleksitas faktorial, eksponensial, linear, dan konstan,
          serta bagaimana Dynamic Programming mengeliminasi ledakan submasalah berulang.
        </p>
      </header>

      {/* Growth Curve Comparison Chart */}
      <section className="space-y-4 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Kurva Pertumbuhan Kompleksitas (Skala Logaritmik)
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Membandingkan O(n × n!), O(φⁿ), O(n), dan O(1) untuk n = 1..12.
            </p>
          </div>
          <div className="font-num text-xs font-semibold text-[var(--viz-blue)]">
            φ = (1 + √5) / 2 ≈ 1.618
          </div>
        </div>

        <div className="h-80 w-full rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={growthData} margin={{ top: 14, right: 20, left: 6, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
              <XAxis dataKey="n" stroke="var(--text-muted)" tick={{ fontSize: 11 }} />
              <YAxis
                scale="log"
                domain={[1, 'auto']}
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
              <Line
                type="monotone"
                dataKey="factorial"
                name="O(n × n!) Brute Force"
                stroke="#D95D39"
                strokeWidth={2.5}
                connectNulls={false}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="exponential"
                name="O(φⁿ) Rekursif Murni"
                stroke="#B45309"
                strokeWidth={2.5}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="linear"
                name="O(n) DP / Inklusi-Eksklusi"
                stroke="#2563EB"
                strokeWidth={2.5}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="constant"
                name="O(1) Memori Konstan"
                stroke="#2E6F56"
                strokeWidth={2.5}
                strokeDasharray="5 5"
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Interactive Naive vs Memoization Comparator */}
      <section className="space-y-5 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Perbandingan Langsung: Rekursif Murni vs Memoization
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Geser nilai n (1–25) untuk melihat pengurangan jumlah pemanggilan fungsi secara
              real-time.
            </p>
          </div>
          <div className="w-60">
            <div className="mb-1 flex justify-between text-xs">
              <label
                htmlFor="naive-vs-memo-slider"
                className="font-semibold text-[var(--text-primary)]"
              >
                Nilai n
              </label>
              <span className="font-num font-bold text-[var(--viz-blue)]">n = {compareN}</span>
            </div>
            <input
              id="naive-vs-memo-slider"
              type="range"
              min={1}
              max={25}
              value={compareN}
              onChange={(e) => setCompareN(Number(e.target.value))}
              className="lab-slider w-full"
            />
          </div>
        </div>

        <div className="grid divide-y divide-[var(--border-subtle)] rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] md:grid-cols-3 md:divide-x md:divide-y-0">
          <div className="p-5">
            <div className="font-num text-xs font-bold text-[var(--viz-red)] uppercase">
              Rekursif Murni O(φⁿ)
            </div>
            <div className="font-num mt-2 text-3xl font-bold text-[var(--text-primary)] tabular-nums">
              {naiveRes.calls.toLocaleString('id-ID')}
            </div>
            <div className="mt-1 text-xs text-[var(--text-muted)]">total pemanggilan fungsi</div>
          </div>

          <div className="p-5">
            <div className="font-num text-xs font-bold text-[var(--viz-green)] uppercase">
              Memoization O(n)
            </div>
            <div className="font-num mt-2 text-3xl font-bold text-[var(--text-primary)] tabular-nums">
              {memoRes.calls.toLocaleString('id-ID')}
            </div>
            <div className="mt-1 text-xs text-[var(--text-muted)]">
              total panggilan ({memoRes.cacheHits} cache hit · {memoRes.cacheMisses} miss)
            </div>
          </div>

          <div className="p-5">
            <div className="font-num text-xs font-bold text-[var(--viz-blue)] uppercase">
              Penghematan Komputasi
            </div>
            <div className="font-num mt-2 text-3xl font-bold text-[var(--viz-blue)] tabular-nums">
              {speedupRatio.toLocaleString('id-ID')}×
            </div>
            <div className="mt-1 text-xs text-[var(--text-muted)]">
              lebih sedikit panggilan fungsi dengan Memoization
            </div>
          </div>
        </div>
      </section>

      {/* Interactive 6-Concept Deep Dive */}
      <section className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 sm:p-6">
        <h2 className="mb-4 border-b border-[var(--border-subtle)] pb-3 font-display text-lg font-bold text-[var(--text-primary)]">
          Konsep Fundamental Analisis Algoritma
        </h2>

        <div className="grid gap-4 lg:grid-cols-12">
          <div className="grid gap-1.5 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
            {CONCEPTS.map((c) => {
              const Icon = c.icon;
              const active = c.id === selectedConceptId;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedConceptId(c.id)}
                  className={`flex items-center justify-between rounded-sm border p-3.5 text-left transition-colors ${
                    active
                      ? 'border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon
                      className={`h-4 w-4 ${
                        active ? 'text-[var(--accent-primary)]' : 'text-[var(--text-muted)]'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="font-display text-sm font-bold">{c.title}</span>
                  </div>
                  <span className="font-num text-[11px] text-[var(--text-muted)]">{c.badge}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col justify-center rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] p-6 lg:col-span-7">
            <div className="font-num text-xs font-bold text-[var(--accent-primary)] uppercase">
              {selectedConcept.badge}
            </div>
            <h3 className="mt-1 font-display text-2xl font-bold text-[var(--text-primary)]">
              {selectedConcept.title}
            </h3>
            <p className="mt-3 text-sm font-semibold text-[var(--text-primary)]">
              {selectedConcept.summary}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              {selectedConcept.detail}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
