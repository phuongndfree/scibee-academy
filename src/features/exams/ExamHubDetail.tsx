import {
  ArrowLeft,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  Layers,
  Package,
  Play,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { AppTab } from '../../types';
import { formatVnd } from '../../config/site';
import { getNextUpcomingRound } from '../../domain/exams/catalog';
import type { ExamHub, MockScoringMode } from '../../domain/exams/types';

interface ExamHubDetailProps {
  hub: ExamHub;
  onBack: () => void;
  onStartFreeMock: (scoringMode: MockScoringMode) => void;
  onOpenQr: () => void;
  onNavigate: (tab: AppTab) => void;
}

const AVAILABILITY_BADGE: Record<ExamHub['availability'], { label: string; className: string }> = {
  early_bird: {
    label: 'Đang mở Early-bird 249K',
    className: 'border-[var(--ok)] bg-[var(--ok-soft)] text-[var(--ok)]',
  },
  upcoming: {
    label: 'Chuẩn bị mở gói',
    className: 'border-[var(--amber)] bg-[var(--amber-soft)] text-[var(--amber)]',
  },
  waitlist: {
    label: 'Mở danh sách chờ',
    className: 'border-[var(--border)] bg-[var(--bg-soft)] text-[var(--muted)]',
  },
};

function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export function ExamHubDetail({
  hub,
  onBack,
  onStartFreeMock,
  onOpenQr,
  onNavigate,
}: ExamHubDetailProps) {
  const badge = AVAILABILITY_BADGE[hub.availability];
  const next = getNextUpcomingRound(hub);

  const sectionLinks = [
    { id: 'hub-overview', label: '1. Tổng quan thể lệ' },
    { id: 'hub-schedule', label: '2. Lịch thi' },
    { id: 'hub-mock', label: '3. Đề thi thử miễn phí' },
    { id: 'hub-packages', label: '4. Các gói luyện thi' },
    { id: 'hub-resources', label: '5. Sách & App gợi ý' },
  ];

  return (
    <div className="min-w-0 space-y-5 animate-fade-in">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-1.5 text-xs font-bold text-[var(--ink)] hover:border-[var(--primary)] cursor-pointer"
      >
        <ArrowLeft size={14} /> Quay lại danh sách Các Kỳ Thi
      </button>

      {/* Hero Banner */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6 space-y-4 shadow-2xs">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold ${badge.className}`}>
                {badge.label}
              </span>
              <span className="rounded-full border border-[var(--primary)]/30 bg-[var(--primary-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--primary)]">
                {hub.waveLabel}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-[var(--ink)]">{hub.fullName}</h1>
            <p className="text-xs sm:text-sm text-[var(--muted)]">{hub.heroSummary}</p>
          </div>

          <div className="rounded-xl border border-[var(--amber)] bg-[var(--amber-soft)] px-3.5 py-2.5 text-right shrink-0">
            <div className="text-[11px] font-bold text-[var(--amber)]">Mốc sắp tới</div>
            <div className="text-base font-black text-[var(--ink)]">
              {next.daysLeft !== null && !next.isPast ? `Còn ${next.daysLeft} ngày` : 'Đang cập nhật'}
            </div>
            <div className="text-[11px] font-semibold text-[var(--muted)]">{next.round.round}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2">
            <div className="text-[var(--muted)] font-semibold">Đơn vị / Hệ thi</div>
            <div className="font-bold text-[var(--ink)]">{hub.organizerVn}</div>
          </div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2">
            <div className="text-[var(--muted)] font-semibold">Cấp độ / Khối lớp</div>
            <div className="font-bold text-[var(--ink)]">{hub.gradesSummary}</div>
          </div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2">
            <div className="text-[var(--muted)] font-semibold">Ngôn ngữ đề thi</div>
            <div className="font-bold text-[var(--ink)]">{hub.languages}</div>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 pt-1">
          {sectionLinks.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => scrollToSection(s.id)}
              className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1 text-[11px] font-bold text-[var(--ink)] hover:border-[var(--primary)] hover:text-[var(--primary)] cursor-pointer"
            >
              {s.label}
            </button>
          ))}
        </div>
      </section>

      {/* Block 1: Tổng quan thể lệ & Cấp độ */}
      <section id="hub-overview" className="scroll-mt-32 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Layers size={18} className="text-[var(--primary)]" />
          <h2 className="text-lg font-extrabold text-[var(--ink)]">1. Tổng quan thể lệ &amp; Cấp độ/Lớp</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-1">
            <div className="font-extrabold text-[var(--ink)]">Hình thức bài thi</div>
            <p className="text-[var(--muted)]">{hub.overview.formatSummary}</p>
          </div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-1">
            <div className="font-extrabold text-[var(--ink)]">Quy tắc chấm điểm</div>
            <p className="text-[var(--muted)]">{hub.overview.scoringRule}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {hub.overview.strands.map((st) => (
            <span
              key={st}
              className="rounded-full border border-[var(--border)] bg-[var(--bg-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--ink)]"
            >
              {st}
            </span>
          ))}
        </div>

        <div className="w-full max-w-full overflow-x-auto rounded-xl border border-[var(--border)]">
          <table className="w-full min-w-[560px] text-left text-xs">
            <thead className="bg-[var(--bg-soft)] text-[var(--muted)]">
              <tr>
                <th className="px-3 py-2.5 font-extrabold">Cấp độ</th>
                <th className="px-3 py-2.5 font-extrabold">Khối lớp</th>
                <th className="px-3 py-2.5 font-extrabold">Số câu</th>
                <th className="px-3 py-2.5 font-extrabold">Thời lượng</th>
                <th className="px-3 py-2.5 font-extrabold">Trọng tâm kiến thức</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {hub.overview.levels.map((lv) => (
                <tr key={lv.code} className="bg-[var(--card)]">
                  <td className="px-3 py-2.5 font-extrabold text-[var(--primary)] whitespace-nowrap">{lv.code}</td>
                  <td className="px-3 py-2.5 font-semibold text-[var(--ink)] whitespace-nowrap">{lv.grades}</td>
                  <td className="px-3 py-2.5 text-[var(--ink)] whitespace-nowrap">{lv.questionCount}</td>
                  <td className="px-3 py-2.5 text-[var(--ink)] whitespace-nowrap">{lv.durationMin} phút</td>
                  <td className="px-3 py-2.5 text-[var(--muted)]">{lv.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Block 2: Lịch thi */}
      <section id="hub-schedule" className="scroll-mt-32 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6 space-y-3">
        <div className="flex items-center gap-2">
          <CalendarClock size={18} className="text-[var(--amber)]" />
          <h2 className="text-lg font-extrabold text-[var(--ink)]">2. Lịch thi &amp; Đếm ngược</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {hub.schedule.rounds.map((r) => {
            const diff = Math.ceil((Date.parse(r.targetIso) - Date.now()) / 86400000);
            return (
              <div key={r.round} className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-sm font-extrabold text-[var(--ink)]">{r.round}</div>
                  <div className="text-xs text-[var(--muted)]">{r.dateLabel}</div>
                  <div className="text-[11px] font-bold text-[var(--ok)]">{r.status}</div>
                </div>
                <span className="shrink-0 rounded-full border border-[var(--amber)] bg-[var(--amber-soft)] px-2.5 py-1 text-[11px] font-extrabold text-[var(--amber)]">
                  {Number.isNaN(diff) ? 'Cập nhật' : diff < 0 ? 'Đã qua' : `Còn ${diff} ngày`}
                </span>
              </div>
            );
          })}
        </div>

        <p className="flex items-start gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-soft)] p-3 text-xs text-[var(--muted)]">
          <ShieldCheck size={15} className="mt-0.5 shrink-0 text-[var(--ok)]" />
          <span>{hub.schedule.registrationPolicyNote}</span>
        </p>
      </section>

      {/* Block 3: Đề thi thử miễn phí */}
      <section id="hub-mock" className="scroll-mt-32 rounded-2xl border-2 border-[var(--primary)]/40 bg-gradient-to-br from-[var(--primary-soft)] to-[var(--card)] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1 max-w-2xl">
            <span className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider text-[var(--primary)]">
              <ClipboardCheck size={14} /> 3. Đề thi thử miễn phí · Làm ngay không cần đăng nhập
            </span>
            <h2 className="text-lg font-black text-[var(--ink)]">{hub.freeMock.title}</h2>
            <p className="text-xs sm:text-sm text-[var(--muted)]">{hub.freeMock.description}</p>
          </div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] px-3.5 py-2 text-xs font-bold text-[var(--ink)] shrink-0">
            {hub.freeMock.questionCount} câu · {hub.freeMock.durationMin} phút
          </div>
        </div>

        <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-[var(--ink)]">
          {hub.freeMock.features.map((f) => (
            <li key={f} className="flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 font-semibold">
              <CheckCircle2 size={14} className="shrink-0 text-[var(--ok)]" />
              <span>{f}</span>
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={() => onStartFreeMock(hub.freeMock.scoringMode)}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--primary)] px-5 py-2.5 text-sm font-extrabold text-white shadow-sm hover:opacity-95 cursor-pointer"
        >
          <Play size={15} /> Làm đề thi thử miễn phí ngay →
        </button>
      </section>

      {/* Block 4: Các gói luyện thi */}
      <section id="hub-packages" className="scroll-mt-32 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Package size={18} className="text-[var(--primary)]" />
          <h2 className="text-lg font-extrabold text-[var(--ink)]">4. Các gói luyện thi (Mua lẻ &amp; Combo)</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {hub.packages.map((pkg) => (
            <div
              key={pkg.id}
              className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 ${
                pkg.ctaMode === 'vietqr'
                  ? 'border-[var(--primary)] bg-[var(--bg)]'
                  : 'border-[var(--border)] bg-[var(--bg)]'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-[var(--card)] border border-[var(--border)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--muted)]">
                    {pkg.kind === 'combo' ? 'Combo tiết kiệm' : pkg.kind === 'waitlist' ? 'Danh sách chờ' : 'Gói luyện lẻ'} · {pkg.grades}
                  </span>
                  <span className="text-[11px] font-extrabold text-[var(--amber)]">{pkg.statusLabel}</span>
                </div>

                <h3 className="text-base font-extrabold text-[var(--ink)]">{pkg.title}</h3>

                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-black text-[var(--primary)]">
                    {pkg.priceVnd ? formatVnd(pkg.priceVnd) : 'Chưa mở bán'}
                  </span>
                  {pkg.listPriceVnd && (
                    <span className="text-xs font-bold text-[var(--muted)] line-through">
                      {formatVnd(pkg.listPriceVnd)}
                    </span>
                  )}
                </div>

                <ul className="space-y-1.5 text-xs text-[var(--ink)]">
                  {pkg.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-1.5">
                      <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-[var(--ok)]" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {pkg.ctaMode === 'vietqr' ? (
                <button
                  type="button"
                  onClick={onOpenQr}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-sm hover:opacity-95 cursor-pointer"
                >
                  <Sparkles size={14} /> Giữ suất 249.000đ qua VietQR
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-2.5 text-xs font-bold text-[var(--ink)] hover:border-[var(--primary)] cursor-pointer"
                >
                  Đăng ký nhận tin mở gói tại Trang chủ
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Block 5: Sách & App gợi ý đi kèm */}
      <section id="hub-resources" className="scroll-mt-32 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <BookOpen size={18} className="text-[var(--ok)]" />
          <h2 className="text-lg font-extrabold text-[var(--ink)]">5. Sách &amp; App gợi ý đi kèm (APP ANBEE &amp; Công cụ học)</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {hub.resources.map((res) => (
            <div key={res.id} className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4 flex flex-col justify-between gap-3">
              <div className="space-y-1.5">
                <span className="inline-block rounded-full border border-[var(--border)] bg-[var(--card)] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[var(--primary)]">
                  {res.kind === 'book' ? 'Sách gợi ý' : res.kind === 'app' ? 'App tương tác' : 'Bộ thí nghiệm'}
                </span>
                <h3 className="text-sm font-extrabold text-[var(--ink)]">{res.title}</h3>
                <div className="text-[11px] font-semibold text-[var(--muted)]">
                  {res.publisherOrSource} · {res.suitability}
                </div>
                <p className="text-xs text-[var(--ink)]">{res.whyRecommended}</p>
                <p className="text-[11px] italic text-[var(--muted)]">{res.vendorNote}</p>
              </div>

              {res.internalTab && (
                <button
                  type="button"
                  onClick={() => onNavigate(res.internalTab!)}
                  className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-[var(--primary)]/40 bg-[var(--card)] px-3 py-1.5 text-xs font-bold text-[var(--primary)] hover:bg-[var(--primary-soft)] cursor-pointer"
                >
                  <ExternalLink size={13} /> {res.actionLabel}
                </button>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
