import { useState } from 'react';
import { Award, BookMarked, CheckCircle2, Compass, Cpu, Gift } from 'lucide-react';
import { AlgorithmId } from '../algorithms/derangement';
import { PageId } from '../components/Navigation';

interface ConclusionViewProps {
  onNavigate: (page: PageId) => void;
  onSelectAlgorithmAndGo: (algoId: AlgorithmId) => void;
}

const SCENARIOS = [
  {
    id: 'prod-dn',
    question: 'Menghitung nilai eksak D(n) untuk n besar (ratusan hingga ribuan)',
    winner: 'Iteratif Dua Variabel O(1)',
    algoId: 'iterative-o1' as AlgorithmId,
    reason:
      'Waktu linear O(n), ruang konstan O(1), dan sepenuhnya aman dari RecursionError / Stack Overflow.',
  },
  {
    id: 'history-dn',
    question: 'Membutuhkan seluruh tabel D(0) sampai D(n) sekaligus',
    winner: 'Iteratif dengan Tabel DP',
    algoId: 'iterative-table' as AlgorithmId,
    reason:
      'Menyimpan seluruh deret D[0..n] dengan waktu O(n) dan tanpa batas kedalaman rekursi.',
  },
  {
    id: 'secret-santa-draw',
    question: 'Menghasilkan satu susunan undian Secret Santa secara acak untuk acara',
    winner: 'Rejection Sampling (Fisher-Yates)',
    algoId: 'iterative-o1' as AlgorithmId,
    reason:
      'Karena peluang derangement konvergen ke 1/e ≈ 36.79%, metode acak ulang rata-rata hanya butuh ~2.72 percobaan.',
  },
  {
    id: 'edu-proof',
    question: 'Pembelajaran ruang permutasi kecil & verifikasi brute force (n ≤ 5)',
    winner: 'Brute Force',
    algoId: 'brute-force' as AlgorithmId,
    reason:
      'Memperlihatkan secara konkret setiap permutasi n! dan titik tetap π(i) = i yang ditolak.',
  },
];

export function ConclusionView({ onNavigate, onSelectAlgorithmAndGo }: ConclusionViewProps) {
  const [selectedScenario, setSelectedScenario] = useState(SCENARIOS[0].id);
  const currentScenario = SCENARIOS.find((s) => s.id === selectedScenario) ?? SCENARIOS[0];

  return (
    <div className="space-y-8">
      <header className="space-y-2 border-b border-[var(--border-subtle)] pb-5">
        <div className="font-num text-[11px] font-semibold tracking-widest text-[var(--accent-primary)] uppercase">
          07 · Kesimpulan &amp; Sintesis Penelitian
        </div>
        <h1 className="font-display text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
          Conclusion &amp; Key Takeaways
        </h1>
        <p className="max-w-3xl text-sm text-[var(--text-secondary)]">
          Ringkasan temuan utama dari analisis teoritis, pengujian empiris keenam algoritma, dan
          simulasi probabilitas Secret Santa.
        </p>
      </header>

      {/* Main Findings Grid */}
      <div className="grid divide-y divide-[var(--border-subtle)] rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)] md:grid-cols-2 md:divide-x">
        <article className="space-y-3 p-6">
          <div className="flex items-center gap-2 text-[var(--viz-green)]">
            <CheckCircle2 className="h-4.5 w-4.5" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
              1. Konsistensi &amp; Kebenaran Matematis
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Seluruh enam algoritma—mulai dari Brute Force hingga Inklusi-Eksklusi—menghasilkan nilai
            derangement yang identik dan eksak (misalnya <span className="font-num">D(5) = 44</span>,{' '}
            <span className="font-num">D(10) = 1.334.961</span>, dan{' '}
            <span className="font-num">D(20) = 895.014.631.192.902.121</span>).
          </p>
        </article>

        <article className="space-y-3 p-6">
          <div className="flex items-center gap-2 text-[var(--viz-yellow)]">
            <Cpu className="h-4.5 w-4.5" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
              2. Ledakan Kompleksitas &amp; Optimasi DP
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Brute Force (<span className="font-num">O(n × n!)</span>) tidak praktis di atas{' '}
            <span className="font-num">n = 9</span>, sementara Rekursif Murni (
            <span className="font-num">O(φⁿ)</span>) melonjak hingga 1 juta+ pemanggilan pada{' '}
            <span className="font-num">n = 28</span>. Dynamic Programming memangkas waktu menjadi
            linear <span className="font-num">O(n)</span>.
          </p>
        </article>

        <article className="space-y-3 p-6">
          <div className="flex items-center gap-2 text-[var(--viz-blue)]">
            <Award className="h-4.5 w-4.5" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
              3. Pemenang Terbaik: Iteratif Dua Variabel O(1)
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Untuk menghitung <span className="font-num">D(n)</span>, pendekatan{' '}
            <strong>Iteratif Dua Variabel</strong> adalah yang paling optimal: waktu linear{' '}
            <span className="font-num">O(n)</span>, ruang konstan{' '}
            <span className="font-num">O(1)</span>, dan bebas dari risiko{' '}
            <span className="font-num">Stack Overflow</span> bahkan untuk{' '}
            <span className="font-num">n ≥ 3000</span>.
          </p>
        </article>

        <article className="space-y-3 p-6">
          <div className="flex items-center gap-2 text-[var(--accent-primary)]">
            <Gift className="h-4.5 w-4.5" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
              4. Efektivitas Simulasi Secret Santa
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Peluang sebuah permutasi acak menjadi derangement valid cepat konvergen ke{' '}
            <span className="font-num">1/e ≈ 36.79%</span> untuk semua{' '}
            <span className="font-num">n ≥ 5</span>. Artinya, metode Rejection Sampling rata-rata
            hanya membutuhkan sekitar <span className="font-num">e ≈ 2.72</span> kali pengocokan.
          </p>
        </article>
      </div>

      {/* Interactive Decision Helper */}
      <section className="space-y-5 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6">
        <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] pb-3">
          <Compass className="h-5 w-5 text-[var(--accent-primary)]" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Panduan Pemilihan Algoritma Berdasarkan Skenario
          </h2>
        </div>

        <div className="grid gap-4 lg:grid-cols-12">
          <div className="space-y-1.5 lg:col-span-6">
            {SCENARIOS.map((sc) => {
              const active = sc.id === selectedScenario;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => setSelectedScenario(sc.id)}
                  className={`w-full rounded-sm border p-3.5 text-left text-xs font-semibold transition-colors sm:text-sm ${
                    active
                      ? 'border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {sc.question}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col justify-between rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] p-5 lg:col-span-6">
            <div>
              <div className="font-num text-xs font-bold tracking-wider text-[var(--accent-primary)] uppercase">
                Algoritma Direkomendasikan
              </div>
              <h3 className="mt-1 font-display text-2xl font-bold text-[var(--text-primary)]">
                {currentScenario.winner}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                {currentScenario.reason}
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onSelectAlgorithmAndGo(currentScenario.algoId)}
                className="rounded-sm bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
              >
                Lihat Visualisasi Algoritma
              </button>
              <button
                type="button"
                onClick={() => onNavigate('simulation')}
                className="rounded-sm border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
              >
                Buka Simulasi Secret Santa
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Bibliography */}
      <section className="space-y-3 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6">
        <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] pb-2.5 text-[var(--text-muted)]">
          <BookMarked className="h-4 w-4" aria-hidden="true" />
          <h2 className="font-num text-xs font-bold tracking-wider uppercase">Referensi Ilmiah</h2>
        </div>
        <ul className="space-y-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
          <li>
            1. Rosen, K. H. (2019). <em>Discrete Mathematics and Its Applications</em> (8th ed.).
            McGraw-Hill Education.
          </li>
          <li>
            2. Cormen, T. H., Leiserson, C. E., Rivest, R. L., &amp; Stein, C. (2022).{' '}
            <em>Introduction to Algorithms</em> (4th ed.). MIT Press.
          </li>
          <li>
            3. Graham, R. L., Knuth, D. E., &amp; Patashnik, O. (1994).{' '}
            <em>Concrete Mathematics: A Foundation for Computer Science</em> (2nd ed.).
            Addison-Wesley.
          </li>
        </ul>
      </section>
    </div>
  );
}
