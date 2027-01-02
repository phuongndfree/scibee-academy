import { useEffect, useMemo, useState } from 'react';
import { Check, Sparkles, X } from 'lucide-react';
import type { SiteConfig } from '../types';
import { formatVnd } from '../config/site';
import type { PricingSelection } from './pricingTypes';
import type { LevelCatalogOption } from '../lib/pricingCatalogService';

interface PricingSectionProps {
  config: SiteConfig;
  levels: LevelCatalogOption[];
  coursesCount: number;
  labsCount: number;
  glossaryCount: number;
  onSelect: (selection: PricingSelection) => void;
  initialGrade?: number;
  initialCertName?: string;
  onStartFree: () => void;
}

export function PricingSection({
  config,
  levels,
  coursesCount,
  labsCount,
  glossaryCount,
  onSelect,
  initialGrade = 5,
  initialCertName,
  onStartFree,
}: PricingSectionProps) {
  const [grade, setGrade] = useState(initialGrade);

  useEffect(() => {
    setGrade(initialGrade);
  }, [initialGrade]);

  const available = useMemo(() => {
    const matched = levels.filter((l) => grade >= l.gradeFrom && grade <= l.gradeTo);
    return matched.sort((a, b) => b.openSets - a.openSets || a.certificationName.localeCompare(b.certificationName));
  }, [levels, grade]);

  const [cert, setCert] = useState('');

  useEffect(() => {
    const preferred =
      available.find((l) => l.certificationName === initialCertName && l.openSets > 0) ??
      available.find((l) => l.openSets > 0) ??
      available[0];
    setCert(preferred?.certificationName ?? '');
  }, [grade, initialCertName, available]);

  const activeLevel = available.find((item) => item.certificationName === cert);
  const purchasableLevel = activeLevel && activeLevel.openSets > 0 ? activeLevel : undefined;

  function buildPackageCode(prefix: 'EXAM90' | 'PRO365', item: LevelCatalogOption) {
    const certSlug = item.certificationName.replace(/[^A-Za-z0-9]+/g, '').toUpperCase();
    const gradeSlug = item.gradeFrom === item.gradeTo ? `G${item.gradeFrom}` : `G${item.gradeFrom}_${item.gradeTo}`;
    return `${prefix}_${certSlug}_${gradeSlug}`;
  }

  function handleCheckout(isPro: boolean) {
    if (!purchasableLevel) return;
    const exam90 = config.pricing.exam90 ?? 149000;
    const exam90List = config.pricing.exam90List ?? 199000;
    const pro365 = config.pricing.pro365 ?? config.pricing.earlyBird ?? 249000;
    const pro365List = config.pricing.listPrice ?? 399000;

    onSelect({
      packageCode: buildPackageCode(isPro ? 'PRO365' : 'EXAM90', purchasableLevel),
      packageName: isPro
        ? `ANBEE Pro · ${purchasableLevel.certificationName} (Lớp ${grade})`
        : `Nước rút Mùa thi · ${purchasableLevel.certificationName} (Lớp ${grade})`,
      amount: isPro ? pro365 : exam90,
      listPrice: isPro ? pro365List : exam90List,
      days: isPro ? 365 : 90,
      gradeLabel: `Lớp ${grade}`,
      certName: purchasableLevel.certificationName,
      openSetsCount: purchasableLevel.openSets,
      approvedQsCount: purchasableLevel.approvedQuestions,
      levelId: purchasableLevel.id,
    });
  }

  const exam90Price = config.pricing.exam90 ?? 149000;
  const exam90List = config.pricing.exam90List ?? 199000;
  const pro365Price = config.pricing.pro365 ?? config.pricing.earlyBird ?? 249000;
  const pro365List = config.pricing.listPrice ?? 399000;

  return (
    <section id="pricing" className="space-y-6 rounded-3xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-8 shadow-sm">
      <div className="space-y-2 text-center max-w-2xl mx-auto">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-300">
          <Sparkles size={12} /> Chọn đúng lớp · Chọn đúng kỳ thi · Thanh toán VietQR 1 lần
        </span>
        <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-[var(--ink)]">
          Bảng gói học ANBEE Science
        </h2>
        <p className="text-xs sm:text-sm text-[var(--muted)]">
          Không tự động gia hạn, không phí ẩn. Mở khóa đúng nguồn tài nguyên tương ứng với Lớp và Kỳ thi của con.
        </p>
      </div>

      {/* 2-Step Selector: Grade + Certification */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4 sm:p-5 space-y-4">
        <div className="space-y-2">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--ink)]">
            Bước 1 · Mua cho lớp mấy?
          </div>
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 9 }, (_, i) => i + 1).map((n) => {
              const hasContent = levels.some((l) => n >= l.gradeFrom && n <= l.gradeTo && l.openSets > 0);
              const selected = grade === n;
              return (
                <button
                  key={n}
                  type="button"
                  onClick={() => setGrade(n)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                    selected
                      ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                      : 'border-[var(--border)] bg-[var(--card)] text-[var(--ink)] hover:border-indigo-400'
                  }`}
                >
                  Lớp {n}
                  {hasContent && (
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${selected ? 'bg-emerald-300' : 'bg-emerald-500'}`}
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2 pt-2 border-t border-[var(--border)]">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--ink)]">
            Bước 2 · Kỳ thi nào?
          </div>
          {available.length === 0 ? (
            <p className="text-xs font-semibold text-[var(--muted)]">
              Lớp {grade} đang được biên soạn bộ đề chuẩn quốc tế — Sắp ra mắt. Vui lòng chọn lớp có chấm xanh để xem gói đang mở.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {available.map((item) => {
                const selected = cert === item.certificationName;
                const ready = item.openSets > 0;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCert(item.certificationName)}
                    className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                      selected
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200 shadow-2xs'
                        : 'border-[var(--border)] bg-[var(--card)] text-[var(--ink)] hover:border-indigo-400'
                    }`}
                  >
                    <span>{item.certificationName}</span>
                    <span className="ml-1.5 text-[11px] font-semibold opacity-75">
                      {ready ? `· ${item.openSets} bộ đề · ${item.approvedQuestions} câu` : '· Sắp ra mắt'}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
          {available.length > 0 && !purchasableLevel && (
            <p className="text-xs font-semibold text-amber-600 dark:text-amber-400">
              Kỳ thi {cert} cho Lớp {grade} hiện đang ở trạng thái Sắp ra mắt (0 bộ đề mở). Hãy chọn kỳ thi đã có bộ đề để mở khóa ngay.
            </p>
          )}
        </div>
      </div>

      {/* 3-Column Google-AI-Pro-Style Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
        {/* Tier 1: 0đ Free */}
        <article className="flex flex-col rounded-3xl border border-[var(--border)] bg-[var(--bg)] p-6 shadow-2xs">
          <div className="space-y-1.5">
            <span className="inline-block rounded-full bg-slate-200/80 dark:bg-slate-800 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[var(--muted)]">
              Dùng thử miễn phí
            </span>
            <h3 className="text-2xl font-black tracking-tight text-[var(--ink)]">Khám phá</h3>
            <p className="text-xs font-medium leading-relaxed text-[var(--ink-soft)] min-h-[2.5rem]">
              Biết ngay con đang ở đâu trước khi bước vào mùa thi.
            </p>
          </div>

          <div className="my-5 pb-5 border-b border-[var(--border)]">
            <div className="flex items-baseline gap-1.5">
              <span className="text-4xl font-black tracking-tight text-[var(--ink)]">0đ</span>
              <span className="text-xs font-semibold text-[var(--muted)]">/ mãi mãi</span>
            </div>
            <div className="mt-1 text-[11px] text-[var(--muted)]">Không cần thẻ, học thử ngay</div>
          </div>

          <ul className="space-y-2.5 text-xs text-[var(--ink-soft)] flex-1 mb-6">
            {[
              '1 bài Kiểm tra chẩn đoán nhanh đầu vào (6 câu)',
              '1 đề thi thử bấm giờ miễn phí cho mỗi Lớp × Kỳ thi',
              'Chấm điểm tự động & giải thích song ngữ ngay lập tức',
              'Trải nghiệm 1 Lab thí nghiệm mẫu (Đòn bẩy) & Khóa học #1',
              'Tra cứu nhanh Từ điển Khoa học Anh–Anh',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <Check size={15} className="mt-0.5 shrink-0 text-emerald-600" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={onStartFree}
            className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--card)] py-3 text-sm font-extrabold text-[var(--ink)] hover:border-indigo-500 hover:text-indigo-600 transition cursor-pointer"
          >
            Bắt đầu miễn phí
          </button>
        </article>

        {/* Tier 2: 149k / 90 days */}
        <article className="flex flex-col rounded-3xl border border-blue-200 dark:border-blue-900 bg-[var(--bg)] p-6 shadow-sm">
          <div className="space-y-1.5">
            <span className="inline-block rounded-full bg-blue-100 dark:bg-blue-950 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-blue-700 dark:text-blue-300">
              Ôn tập 90 ngày · VietQR 1 lần
            </span>
            <h3 className="text-2xl font-black tracking-tight text-[var(--ink)]">Nước rút Mùa thi</h3>
            <p className="text-xs font-medium leading-relaxed text-[var(--ink-soft)] min-h-[2.5rem]">
              Luyện trúng đích toàn bộ đề thi thật trong 90 ngày vàng trước giờ G.
            </p>
          </div>

          <div className="my-5 pb-5 border-b border-[var(--border)]">
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-black tracking-tight text-[var(--ink)]">{formatVnd(exam90Price)}</span>
              <span className="text-xs font-semibold text-[var(--muted)]">/ 90 ngày</span>
            </div>
            <div className="mt-1 flex items-center gap-2 text-[11px] text-[var(--muted)]">
              <del>{formatVnd(exam90List)}</del>
              <span className="font-bold text-blue-600 dark:text-blue-400">Rẻ hơn 1 cuốn sách luyện thi</span>
            </div>
          </div>

          <ul className="space-y-2.5 text-xs text-[var(--ink-soft)] flex-1 mb-6">
            {[
              purchasableLevel
                ? `Mở khóa 100% kho đề ${purchasableLevel.certificationName} · Lớp ${grade} (${purchasableLevel.openSets} bộ đề · ${purchasableLevel.approvedQuestions} câu)`
                : `Mở khóa toàn bộ kho đề của Lớp ${grade} & kỳ thi đã chọn`,
              'Luyện câu hỏi lẻ theo kỹ năng không giới hạn',
              'Chấm điểm + giải thích chi tiết cả 4 phương án A/B/C/D',
              'Phiếu câu làm sai & In đề ra PDF như phòng thi thật',
              'Gửi Email báo cáo kết quả tự động cho phụ huynh',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <Check size={15} className="mt-0.5 shrink-0 text-blue-600" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <button
            type="button"
            disabled={!purchasableLevel}
            onClick={() => handleCheckout(false)}
            className="w-full rounded-xl bg-blue-600 hover:bg-blue-700 py-3 text-sm font-extrabold text-white shadow-sm transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
          >
            {purchasableLevel ? `Chọn gói 90 ngày · ${formatVnd(exam90Price)}` : 'Chọn kỳ thi đang mở đề'}
          </button>
        </article>

        {/* Tier 3: 249k / 365 days — Highlighted Google AI Pro style */}
        <article className="relative flex flex-col rounded-3xl border-2 border-indigo-500 bg-gradient-to-b from-indigo-50/70 via-[var(--card)] to-[var(--card)] dark:from-indigo-950/40 p-6 shadow-md ring-1 ring-indigo-400/30">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-indigo-600 to-blue-600 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white shadow-2xs">
              <Sparkles size={11} /> Phổ biến nhất · Tiết kiệm nhất
            </span>
            <h3 className="text-2xl font-black tracking-tight bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">
              ANBEE Pro
            </h3>
            <p className="text-xs font-medium leading-relaxed text-[var(--ink-soft)] min-h-[2.5rem]">
              Hiểu sâu bản chất khoa học bằng tiếng Anh — Vững nền tảng suốt cả năm học.
            </p>
          </div>

          <div className="my-5 pb-5 border-b border-indigo-200/70 dark:border-indigo-900">
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-black tracking-tight text-[var(--ink)]">{formatVnd(pro365Price)}</span>
              <span className="text-xs font-semibold text-[var(--muted)]">/ 365 ngày</span>
            </div>
            <div className="mt-1 flex items-center gap-2 text-[11px] text-[var(--muted)]">
              <del>{formatVnd(pro365List)}</del>
              <span className="font-bold text-indigo-600 dark:text-indigo-400">Chỉ thêm 100k cho trọn 1 năm + toàn bộ Lab</span>
            </div>
          </div>

          <ul className="space-y-2.5 text-xs text-[var(--ink-soft)] flex-1 mb-6">
            {[
              purchasableLevel
                ? `Trọn bộ quyền lợi Nước rút Mùa thi trong 365 ngày cho ${purchasableLevel.certificationName} · Lớp ${grade}`
                : `Trọn bộ quyền lợi Nước rút Mùa thi trong 365 ngày`,
              `Mở khóa toàn bộ ${coursesCount} Khóa học tương tác & ${labsCount} Lab mô phỏng`,
              `Từ điển Khoa học Anh–Anh ${glossaryCount}+ thuật ngữ (phát âm Mỹ, bật/tắt nghĩa Việt) & Sổ tay lưu từ`,
              'Phân tích điểm yếu theo nút kỹ năng & Lộ trình ôn tập lên điểm',
              'Lịch nhắc các kỳ thi Khoa học quốc tế trọn năm',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <Check size={15} className="mt-0.5 shrink-0 text-indigo-600" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <button
            type="button"
            disabled={!purchasableLevel}
            onClick={() => handleCheckout(true)}
            className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:opacity-95 py-3 text-sm font-extrabold text-white shadow-md transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
          >
            {purchasableLevel ? `Chọn ANBEE Pro · ${formatVnd(pro365Price)}` : 'Chọn kỳ thi đang mở đề'}
          </button>
        </article>
      </div>
    </section>
  );
}

interface PricingModalProps extends PricingSectionProps {
  open: boolean;
  onClose: () => void;
}

export function PricingModal({ open, onClose, ...props }: PricingModalProps) {
  if (!open) return null;
  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-3 sm:p-5 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-3xl shadow-2xl animate-fade-in">
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng bảng giá"
          className="absolute right-4 top-4 z-10 rounded-full border border-[var(--border)] bg-[var(--card)] p-2 text-[var(--muted)] hover:text-[var(--ink)] shadow-sm cursor-pointer"
        >
          <X size={18} />
        </button>
        <PricingSection {...props} />
      </div>
    </div>
  );
}
