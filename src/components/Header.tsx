import type { AppTab, SiteConfig, ThemeMode } from '../types';
import { BookOpen, Moon, Sun, Sparkles } from 'lucide-react';

interface HeaderProps {
  config: SiteConfig;
  activeTab: AppTab;
  highlightKeywords: boolean;
  theme: ThemeMode;
  wrongCount: number;
  onTab: (tab: AppTab) => void;
  onToggleKeywords: () => void;
  onTheme: () => void;
  onOpenQr: () => void;
}

export function Header({
  config,
  activeTab,
  highlightKeywords,
  theme,
  wrongCount,
  onTab,
  onToggleKeywords,
  onTheme,
  onOpenQr,
}: HeaderProps) {
  const target = new Date('2027-04-03T18:00:00+07:00').getTime();
  const daysLeft = Math.max(0, Math.ceil((target - Date.now()) / 86400000));

  const tabs: { id: AppTab; label: string; badge?: number }[] = [
    { id: 'home', label: 'Trang chủ' },
    { id: 'exams', label: 'Các Kỳ Thi' },
    { id: 'courses', label: 'Khóa học' },
    { id: 'exam', label: 'Thi thử & Luyện đề' },
    { id: 'paper', label: 'Đề giấy A4' },
    { id: 'glossary', label: 'Sổ từ vựng' },
    { id: 'labs', label: '8 Lab tương tác' },
    { id: 'calendar', label: 'Lịch thi 2027' },
    { id: 'parent', label: 'Góc Ba Mẹ · A4', badge: wrongCount },
  ];

  return (
    <header className="no-print sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--card)]/95 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-4 py-1.5 sm:py-2.5 space-y-1.5 sm:space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {/* Brand Logo: Bee + Atom Hybrid */}
          <button
            type="button"
            onClick={() => onTab('home')}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 via-blue-500 to-amber-500 text-white shadow-sm">
              <svg viewBox="0 0 36 36" width="24" height="24" aria-hidden="true">
                <ellipse cx="18" cy="18" rx="14" ry="5.5" fill="none" stroke="currentColor" strokeWidth="2.1" transform="rotate(-32 18 18)" />
                <ellipse cx="18" cy="18" rx="14" ry="5.5" fill="none" stroke="currentColor" strokeWidth="2.1" transform="rotate(32 18 18)" />
                <polygon points="18,9 25,13.5 25,22.5 18,27 11,22.5 11,13.5" fill="currentColor" opacity="0.22" stroke="currentColor" strokeWidth="1.6" />
                <circle cx="18" cy="18" r="3.4" fill="#fde047" />
              </svg>
            </div>
            <div className="leading-tight">
              <div className="text-base font-extrabold tracking-tight text-[var(--ink)]">{config.brandName}</div>
              <div className="hidden sm:block text-[11px] font-semibold text-[var(--muted)]">{config.tagline}</div>
            </div>
          </button>

          {/* Right controls */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[var(--amber)] bg-[var(--amber-soft)] px-2.5 py-1 text-xs font-bold text-[var(--amber)]">
              ⏳ Thi VANDA VN còn {daysLeft} ngày
            </span>

            <button
              type="button"
              onClick={onToggleKeywords}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold cursor-pointer transition ${
                highlightKeywords
                  ? 'border-[var(--amber)] bg-[var(--amber-soft)] text-[var(--amber)]'
                  : 'border-[var(--border)] bg-[var(--bg-soft)] text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
              title="Bật hoặc tắt tô sáng từ chuyên ngành tiếng Anh (đề giữ nguyên gốc tiếng Anh)"
            >
              <BookOpen size={13} />
              <span>Từ chuyên ngành: {highlightKeywords ? 'BẬT' : 'TẮT'}</span>
            </button>

            <button
              type="button"
              onClick={onTheme}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2.5 py-1.5 text-xs font-bold text-[var(--ink)] hover:border-[var(--primary)] cursor-pointer"
              title="Đổi giao diện Sáng / Tối"
            >
              {theme === 'light' ? <Moon size={14} /> : <Sun size={14} />}
              <span className="hidden md:inline">{theme === 'light' ? 'Tối' : 'Sáng'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenQr}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-1.5 text-xs font-extrabold text-white shadow-sm hover:opacity-95 cursor-pointer"
            >
              <Sparkles size={13} />
              Giữ suất 249K
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="no-scrollbar flex gap-1 overflow-x-auto pb-0.5" role="tablist" aria-label="Menu chính">
          {tabs.map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onTab(t.id)}
                className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                  active
                    ? 'bg-[var(--primary)] text-white shadow-xs'
                    : 'text-[var(--muted)] hover:bg-[var(--bg-soft)] hover:text-[var(--ink)]'
                }`}
              >
                {t.label}
                {typeof t.badge === 'number' && t.badge > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                      active ? 'bg-white/25 text-white' : 'bg-[var(--bad-soft)] text-[var(--bad)]'
                    }`}
                  >
                    {t.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
