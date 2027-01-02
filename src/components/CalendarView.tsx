import { CalendarClock, CheckCircle2, Info } from 'lucide-react';
import { EXAM_DATES_VN } from '../config/site';
import type { AppTab } from '../types';
import type { ExamSlug } from '../domain/exams/types';

interface CalendarViewProps {
  onNavigate: (tab: AppTab) => void;
  onOpenExamHub?: (slug: ExamSlug) => void;
  onOpenQr: () => void;
}

const DATE_ID_TO_SLUG: Record<string, ExamSlug> = {
  'hkiso-qual': 'hkiso',
  'hkiso-nat': 'hkiso',
  iksc: 'iksc',
  vanda: 'vanda',
  pimso: 'pimso',
  simso: 'simso',
};

export function CalendarView({ onNavigate, onOpenExamHub, onOpenQr }: CalendarViewProps) {
  function daysUntil(iso: string): string {
    const diff = Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000);
    if (diff < 0) return 'Đã diễn ra';
    return `Còn ${diff} ngày`;
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 space-y-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[var(--primary)]">
          <CalendarClock size={14} /> Lịch thi thực tế tại Việt Nam
        </span>
        <h1 className="text-xl sm:text-2xl font-black text-[var(--ink)]">
          Lịch thi Khoa học Quốc tế 2027 (Cập nhật ngày VN)
        </h1>
        <p className="text-xs sm:text-sm text-[var(--muted)]">
          Toàn bộ mốc ngày được theo dõi theo thông báo của đơn vị tổ chức tại Việt Nam. ANBEE Science hỗ trợ <strong>nhắc lịch &amp; hướng dẫn đăng ký miễn phí</strong> (không thu hộ lệ phí khi chưa có thỏa thuận đối tác BTC).
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {EXAM_DATES_VN.map((exam) => (
          <article
            key={exam.id}
            className={`rounded-2xl border bg-[var(--card)] p-5 space-y-3 shadow-2xs ${
              exam.isIncludedEarlyBird ? 'border-[var(--primary)]' : 'border-[var(--border)]'
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-[var(--ink)]">{exam.name}</h2>
                <p className="text-xs font-semibold text-[var(--muted)]">
                  Đơn vị VN: {exam.organizer} · {exam.grades}
                </p>
              </div>
              <span className="rounded-full border border-[var(--amber)] bg-[var(--amber-soft)] px-2.5 py-1 text-xs font-extrabold text-[var(--amber)] shrink-0">
                {daysUntil(exam.targetIso)}
              </span>
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-xs space-y-1">
              <div>
                <strong>Mốc thời gian:</strong> {exam.dateLabel}
              </div>
              <div>
                <strong>Cấu trúc thi:</strong> {exam.format}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <span
                className={`inline-flex items-center gap-1 text-xs font-bold ${
                  exam.isIncludedEarlyBird ? 'text-[var(--ok)]' : 'text-[var(--muted)]'
                }`}
              >
                {exam.isIncludedEarlyBird ? <CheckCircle2 size={14} /> : <Info size={14} />}
                {exam.status}
              </span>
              <div className="flex flex-wrap gap-2">
                {onOpenExamHub && DATE_ID_TO_SLUG[exam.id] && (
                  <button
                    type="button"
                    onClick={() => onOpenExamHub(DATE_ID_TO_SLUG[exam.id])}
                    className="rounded-lg border border-[var(--primary)]/40 bg-[var(--primary-soft)] px-3 py-1.5 text-xs font-bold text-[var(--primary)] hover:opacity-90 cursor-pointer"
                  >
                    Xem trang kỳ thi
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onNavigate('exam')}
                  className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-bold text-[var(--ink)] hover:border-[var(--primary)] cursor-pointer"
                >
                  Thi thử
                </button>
                {exam.isIncludedEarlyBird && (
                  <button
                    type="button"
                    onClick={onOpenQr}
                    className="rounded-lg bg-[var(--primary)] px-3 py-1.5 text-xs font-extrabold text-white hover:opacity-95 cursor-pointer"
                  >
                    Giữ suất 249K
                  </button>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
