import { useState } from 'react';
import {
  Activity,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Cpu,
  Gift,
  LayoutDashboard,
  Menu,
  Palette,
  X,
} from 'lucide-react';
import { THEME_OPTIONS, ThemeId, useTheme } from '../context/ThemeContext';

const LOGO_SRC = '/assets/aistudio/Neon_D-Flow_Network_Icon_5355695e.png';

export type PageId =
  | 'dashboard'
  | 'theory'
  | 'visualization'
  | 'comparison'
  | 'simulation'
  | 'complexity'
  | 'conclusion';

export interface NavItem {
  id: PageId;
  index: string;
  label: string;
  subtitle: string;
  icon: typeof LayoutDashboard;
}

export const NAV_ITEMS: NavItem[] = [
  {
    id: 'dashboard',
    index: '01',
    label: 'Dashboard',
    subtitle: 'Ringkasan Lab',
    icon: LayoutDashboard,
  },
  {
    id: 'theory',
    index: '02',
    label: 'Theory & Concept',
    subtitle: 'Teori & Rumus',
    icon: BookOpen,
  },
  {
    id: 'visualization',
    index: '03',
    label: 'Algorithm Visualization',
    subtitle: '6 Algoritma Interaktif',
    icon: Cpu,
  },
  {
    id: 'comparison',
    index: '04',
    label: 'Algorithm Comparison',
    subtitle: 'Benchmark & Grafik',
    icon: BarChart3,
  },
  {
    id: 'simulation',
    index: '05',
    label: 'Secret Santa Simulation',
    subtitle: 'Undian & Monte Carlo',
    icon: Gift,
  },
  {
    id: 'complexity',
    index: '06',
    label: 'Complexity Analysis',
    subtitle: 'Pertumbuhan & Memori',
    icon: Activity,
  },
  {
    id: 'conclusion',
    index: '07',
    label: 'Conclusion',
    subtitle: 'Kesimpulan Penelitian',
    icon: CheckCircle2,
  },
];

interface NavigationProps {
  activePage: PageId;
  onSelectPage: (page: PageId) => void;
}

function ThemeSelector({ compact = false }: { compact?: boolean }) {
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);

  const current = THEME_OPTIONS.find((t) => t.id === theme) ?? THEME_OPTIONS[0];

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between gap-2 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-left text-xs font-medium transition-colors hover:border-[var(--border-strong)]"
        aria-label="Pilih tema tampilan"
        aria-expanded={open}
      >
        <span className="flex items-center gap-2">
          <Palette className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
          {!compact && <span className="text-[var(--text-primary)]">{current.label}</span>}
        </span>
        <span className="flex items-center gap-1" aria-hidden="true">
          {current.swatch.map((color, idx) => (
            <span
              key={idx}
              className="h-2.5 w-2.5 rounded-xs border border-[var(--border-strong)]"
              style={{ backgroundColor: color }}
            />
          ))}
        </span>
      </button>

      {open && (
        <div
          className="absolute right-0 bottom-full z-50 mb-2 w-56 rounded-sm border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-1.5 shadow-lg lg:bottom-full"
          role="menu"
          aria-label="Opsi Tema"
        >
          <p className="font-num px-2.5 py-1.5 text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
            Surface Palette
          </p>
          <div className="space-y-0.5">
            {THEME_OPTIONS.map((opt) => {
              const selected = opt.id === theme;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setTheme(opt.id as ThemeId);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-sm px-2.5 py-2 text-xs font-medium transition-colors ${
                    selected
                      ? 'bg-[var(--bg-subtle)] text-[var(--text-primary)] font-semibold'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  <span>{opt.label}</span>
                  <span className="flex items-center gap-1" aria-hidden="true">
                    {opt.swatch.map((c, idx) => (
                      <span
                        key={idx}
                        className="h-2.5 w-2.5 rounded-xs border border-[var(--border-strong)]"
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export function Navigation({ activePage, onSelectPage }: NavigationProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavigate = (page: PageId) => {
    onSelectPage(page);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  return (
    <>
      {/* Desktop Fixed Swiss Editorial Sidebar */}
      <aside
        className="fixed inset-y-0 left-0 z-30 hidden w-72 flex-col justify-between border-r border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 lg:flex"
        aria-label="Navigasi utama"
      >
        <div>
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => handleNavigate('dashboard')}
            className="mb-6 flex w-full items-center gap-3 border-b border-[var(--border-subtle)] pb-5 text-left transition-opacity hover:opacity-85"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-sm border border-[var(--border-subtle)] bg-[#202522] p-1">
              <img
                src={LOGO_SRC}
                alt="Logo DERANGEMENT LAB"
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <div className="font-display text-sm font-bold tracking-tight text-[var(--text-primary)]">
                DERANGEMENT LAB
              </div>
              <div className="font-num text-[11px] leading-tight text-[var(--text-muted)]">
                Computational Research
              </div>
            </div>
          </button>

          {/* Menu Items */}
          <div className="font-num mb-2 px-2 text-[10px] font-semibold tracking-widest text-[var(--text-muted)] uppercase">
            Index
          </div>
          <nav className="space-y-0.5" aria-label="Menu Bagian">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`group flex w-full items-center gap-3 rounded-sm border px-3 py-2.5 text-left transition-colors ${
                    isActive
                      ? 'border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                      : 'border-transparent text-[var(--text-secondary)] hover:border-[var(--border-subtle)] hover:bg-[var(--bg-base)] hover:text-[var(--text-primary)]'
                  }`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <span
                    className={`font-num text-[11px] font-semibold ${
                      isActive ? 'text-[var(--accent-primary)]' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {item.index}
                  </span>
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-[var(--accent-primary)]' : 'text-[var(--text-muted)]'
                    }`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1">
                    <div
                      className={`truncate text-sm ${
                        isActive ? 'font-semibold text-[var(--text-primary)]' : 'font-medium'
                      }`}
                    >
                      {item.label}
                    </div>
                    <div className="truncate text-[11px] text-[var(--text-muted)]">
                      {item.subtitle}
                    </div>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Surface Switcher */}
        <div className="space-y-3 pt-4">
          <div className="border-t border-[var(--border-subtle)] pt-4">
            <div className="font-num mb-2 text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
              Lab Theme
            </div>
            <ThemeSelector />
          </div>
          <div className="rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3 text-[11px] leading-relaxed text-[var(--text-muted)]">
            Subfaktorial <span className="font-num font-semibold text-[var(--accent-primary)]">!n</span>{' '}
            untuk masalah permutasi tanpa titik tetap pada undian Secret Santa.
          </div>
        </div>
      </aside>

      {/* Mobile / Tablet Compact Top Header */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2.5 lg:hidden">
        <button
          type="button"
          onClick={() => handleNavigate('dashboard')}
          className="flex items-center gap-2.5 text-left"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-sm border border-[var(--border-subtle)] bg-[#202522] p-0.5">
            <img
              src={LOGO_SRC}
              alt="Logo DERANGEMENT LAB"
              className="h-full w-full object-contain"
            />
          </div>
          <div>
            <div className="font-display text-sm font-bold tracking-tight text-[var(--text-primary)]">
              DERANGEMENT LAB
            </div>
            <div className="font-num text-[10px] text-[var(--text-muted)]">
              {NAV_ITEMS.find((i) => i.id === activePage)?.label}
            </div>
          </div>
        </button>

        <div className="flex items-center gap-2">
          <ThemeSelector compact />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="flex h-8 w-8 items-center justify-center rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-primary)]"
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi mobile"
        >
          <div className="flex h-full w-72 max-w-[85vw] flex-col justify-between border-r border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 shadow-xl">
            <div>
              <div className="mb-5 flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-sm border border-[var(--border-subtle)] bg-[#202522] p-0.5">
                    <img
                      src={LOGO_SRC}
                      alt="Logo DERANGEMENT LAB"
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="font-display text-sm font-bold text-[var(--text-primary)]">
                    DERANGEMENT LAB
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-primary)]"
                  aria-label="Tutup menu"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <nav className="space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = activePage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavigate(item.id)}
                      className={`flex w-full items-center gap-3 rounded-sm border px-3 py-2 text-left transition-colors ${
                        isActive
                          ? 'border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                          : 'border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-base)]'
                      }`}
                    >
                      <span className="font-num text-[11px] font-semibold text-[var(--accent-primary)]">
                        {item.index}
                      </span>
                      <Icon
                        className={`h-4 w-4 ${
                          isActive ? 'text-[var(--accent-primary)]' : 'text-[var(--text-muted)]'
                        }`}
                        aria-hidden="true"
                      />
                      <div>
                        <div className="text-sm font-semibold">{item.label}</div>
                        <div className="text-[11px] text-[var(--text-muted)]">{item.subtitle}</div>
                      </div>
                    </button>
                  );
                })}
              </nav>
            </div>
            <div className="border-t border-[var(--border-subtle)] pt-4">
              <div className="font-num mb-2 text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                Lab Theme
              </div>
              <ThemeSelector />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
