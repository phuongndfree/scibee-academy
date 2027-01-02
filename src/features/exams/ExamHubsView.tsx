import { useMemo, useState } from 'react';
import { ArrowRight, Compass, Search, ShieldCheck } from 'lucide-react';
import type { AppTab } from '../../types';
import { EXAM_HUBS, EXAM_HUBS_BY_SLUG } from '../../data/exams/examHubs';
import {
  filterExamHubs,
  getNextUpcomingRound,
  GRADE_BAND_OPTIONS,
} from '../../domain/exams/catalog';
import type { ExamHub, ExamSlug, GradeBand, MockScoringMode } from '../../domain/exams/types';
import { ExamHubDetail } from './ExamHubDetail';

interface ExamHubsViewProps {
  selectedSlug: ExamSlug | null;
  onSelectSlug: (slug: ExamSlug | null) => void;
  onStartFreeMock: (scoringMode: MockScoringMode) => void;
  onOpenQr: () => void;
  onNavigate: (tab: AppTab) => void;
}

const BADGE_STYLE: Record<ExamHub['availability'], { label: string; className: string }> = {
  early_bird: {
    label: 'Mở Early-bird 249K',
    className: 'border-[var(--ok)] bg-[var(--ok-soft)] text-[var(--ok)]',
  },
  upcoming: {
    label: 'Chuẩn bị mở gói',
    className: 'border-[var(--amber)] bg-[var(--amber-soft)] text-[var(--amber)]',
  },
  waitlist: {
    label: 'Danh sách chờ',
    className: 'border-[var(--border)] bg-[var(--bg-soft)] text-[var(--muted)]',
  },
};

export function ExamHubsView({
  selectedSlug,
  onSelectSlug,
  onStartFreeMock,
  onOpenQr,
  onNavigate,
}: ExamHubsViewProps) {
  const [gradeBand, setGradeBand] = useState<GradeBand>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(
    () => filterExamHubs(EXAM_HUBS, gradeBand, query),
    [gradeBand, query]
  );

  if (selectedSlug) {
    const hub = EXAM_HUBS_BY_SLUG[selectedSlug];
    return (
      <ExamHubDetail
        hub={hub}
        onBack={() => onSelectSlug(null)}
        onStartFreeMock={onStartFreeMock}
        onOpenQr={onOpenQr}
        onNavigate={onNavigate}
      />
    );
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6 space-y-4">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[var(--primary)]">
            <Compass size={14} /> Bản đồ các kỳ thi Khoa học Quốc tế
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-[var(--ink)]">
            Các Kỳ Thi &amp; Lộ Trình Theo Cấp Độ
          </h1>
          <p className="text-xs sm:text-sm text-[var(--muted)] max-w-3xl">
            Mỗi trang kỳ thi gồm đủ <strong>5 mục chuẩn hóa</strong>: Tổng quan thể lệ, Lịch thi đếm ngược, Đề thi thử miễn phí, Các gói luyện thi (lẻ/combo) và Sách/App gợi ý đi kèm từ APP ANBEE.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Lọc theo khối lớp">
            {GRADE_BAND_OPTIONS.map((opt) => {
              const active = gradeBand === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setGradeBand(opt.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold border transition cursor-pointer ${
                    active
                      ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                      : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--primary)]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <label className="relative flex items-center sm:w-64">
            <Search size={14} className="pointer-events-none absolute left-3 text-[var(--muted)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm HKISO, IKSC, VANDA..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] py-2 pl-9 pr-3 text-xs text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--primary)] focus:outline-none"
            />
          </label>
        </div>

        <div className="flex items-start gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-soft)] p-3 text-xs text-[var(--muted)]">
          <ShieldCheck size={15} className="mt-0.5 shrink-0 text-[var(--ok)]" />
          <span>
            Toàn bộ ngân hàng đề luyện và từ điển của ANBEE Science được <strong>biên soạn độc lập</strong> theo khung 5 trụ cột khoa học quốc tế, dùng chung cho nhiều kỳ thi — không sao chép nguyên bản tài liệu có bản quyền của đơn vị thứ ba.
          </span>
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-10 text-center space-y-2">
          <div className="text-sm font-extrabold text-[var(--ink)]">Chưa tìm thấy kỳ thi phù hợp</div>
          <p className="text-xs text-[var(--muted)]">Thử đổi bộ lọc khối lớp về &ldquo;Tất cả lớp&rdquo; hoặc xóa từ khóa tìm kiếm.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((hub) => {
            const badge = BADGE_STYLE[hub.availability];
            const next = getNextUpcomingRound(hub);
            return (
              <article
                key={hub.slug}
                className={`rounded-2xl border bg-[var(--card)] p-5 flex flex-col justify-between gap-4 shadow-2xs transition hover:border-[var(--primary)] ${
                  hub.availability === 'early_bird' ? 'border-[var(--primary)]/60' : 'border-[var(--border)]'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-lg font-black tracking-tight text-[var(--ink)]">{hub.shortName}</span>
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${badge.className}`}>
                      {badge.label}
                    </span>
                  </div>

                  <p className="text-xs text-[var(--muted)] line-clamp-3">{hub.heroSummary}</p>

                  <div className="space-y-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-[11px]">
                    <div><strong className="text-[var(--ink)]">Cấp độ:</strong> <span className="text-[var(--muted)]">{hub.gradesSummary}</span></div>
                    <div><strong className="text-[var(--ink)]">Ngôn ngữ:</strong> <span className="text-[var(--muted)]">{hub.languages}</span></div>
                    <div>
                      <strong className="text-[var(--ink)]">{next.round.round}:</strong>{' '}
                      <span className="font-bold text-[var(--amber)]">
                        {next.daysLeft !== null && !next.isPast ? `Còn ${next.daysLeft} ngày` : next.round.dateLabel}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectSlug(hub.slug)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--primary)] px-3.5 py-2 text-xs font-extrabold text-white hover:opacity-95 cursor-pointer"
                  >
                    Xem trang {hub.shortName} <ArrowRight size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartFreeMock(hub.mockScoringMode)}
                    className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-bold text-[var(--ink)] hover:border-[var(--primary)] cursor-pointer shrink-0"
                  >
                    Thi thử
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
