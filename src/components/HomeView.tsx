import { useState } from 'react';
import { Atom, BookOpenCheck, CheckCircle2, FileDown, ShieldCheck, Sparkles, Volume2, Zap } from 'lucide-react';
import type { AppTab, SiteConfig } from '../types';
import { PricingSection } from './PricingSection';
import { getRefCodeFromUrl, saveLead } from '../lib/storage';
import { ConsentFields } from './ConsentFields';

interface HomeViewProps {
  config: SiteConfig;
  onNavigate: (tab: AppTab) => void;
  onOpenQr: () => void;
  onOpenPrivacy: () => void;
  stats?: { openExamSetsCount: number; approvedQuestionsCount: number; glossaryCount: number; coursesCount: number; labsCount: number };
  levels?: { id: string; certificationName: string; gradeFrom: number; gradeTo: number; openSets: number; approvedQuestions: number }[];
  onSelectPlan?: (selection: import('./pricingTypes').PricingSelection) => void;
  onStartFree?: () => void;
}

export function HomeView({ config, onNavigate, onOpenQr, onOpenPrivacy, stats, levels = [], onSelectPlan, onStartFree }: HomeViewProps) {
  const [parentName, setParentName] = useState('');
  const [zaloPhone, setZaloPhone] = useState('');
  const [childGrade, setChildGrade] = useState('Lớp 4');
  const [leadSaved, setLeadSaved] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [trap, setTrap] = useState('');

  function handleLeadSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (trap || !agreed || !zaloPhone.trim()) return;
    saveLead({
      id: `lead-${Date.now()}`,
      parentName: parentName.trim() || 'Phụ huynh quan tâm',
      zaloPhone: zaloPhone.trim(),
      childGrade,
      source: getRefCodeFromUrl() || 'web_home',
      createdAt: new Date().toISOString(),
    });
    setLeadSaved(true);
    setParentName('');
    setZaloPhone('');
    setAgreed(false);
    setMarketing(false);
  }

  const openSets = stats?.openExamSetsCount ?? 0;
  const approvedQs = stats?.approvedQuestionsCount ?? 0;
  const glossaryCount = stats?.glossaryCount ?? 0;
  const coursesCount = stats?.coursesCount ?? 8;
  const labsCount = stats?.labsCount ?? 8;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Hero Section — Banner V3 (ANBEE Science Mascot) + Clean Split Typography */}
      <section className="relative overflow-hidden rounded-3xl border border-[var(--border)] bg-[#FFFBF2] dark:bg-[var(--card)] shadow-sm">
        {/* Desktop background artwork (right-aligned mascot) */}
        <img
          src={`${import.meta.env.BASE_URL}hero-scibee-v3.jpg`}
          alt="Linh vật ong khoa học ANBEE Science bên bàn thí nghiệm mạch điện, đòn bẩy và quang hợp"
          className="hidden lg:block pointer-events-none absolute inset-0 h-full w-full object-cover object-right select-none"
        />
        <div className="hero-scibee-overlay hidden lg:block pointer-events-none absolute inset-0" aria-hidden="true" />

        <div className="relative z-10 p-6 sm:p-10 lg:p-12 lg:max-w-[62%] space-y-5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--primary)]/30 bg-[var(--card)]/90 px-3 py-1 text-xs font-bold text-[var(--primary)] shadow-2xs backdrop-blur-xs">
            <Sparkles size={13} /> Lớp 1–9 · {openSets > 0 ? `${openSets} bộ đề` : 'Kho đề'} VANDA · HKISO · IKSC · IMSO · ASMO
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-black leading-[1.15] tracking-tight text-[var(--ink)]">
            Khoa học bằng Tiếng Anh:{' '}
            <span className="bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent">
              Đa số bố mẹ đứng hình
            </span>{' '}
            — con lại hiểu sâu nhờ mô phỏng thật!
          </h1>
          <p className="text-sm sm:text-base leading-relaxed text-[var(--ink-soft)] max-w-2xl">
            Thay vì học vẹt file PDF khô khan, <strong>{config.brandName}</strong> giúp con tự tay kéo mô phỏng{' '}
            <strong>Mạch điện, Đòn bẩy, Quang học, Tim–Phổi, Nhật thực</strong>, chạm dịch Anh–Anh &amp; nghe phát âm{' '}
            <strong>{glossaryCount > 0 ? `${glossaryCount.toLocaleString('vi-VN')} thuật ngữ` : 'thuật ngữ khoa học'}</strong> ngay trong đề, và tự xuất <strong>Phiếu câu làm sai in A4</strong>.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('exam')}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-5 py-3 text-sm font-extrabold text-white shadow-md transition cursor-pointer"
            >
              <BookOpenCheck size={17} /> Làm đề thi thử miễn phí
            </button>
            <button
              type="button"
              onClick={() => onNavigate('diagnostic')}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-600 px-5 py-3 text-sm font-extrabold text-white shadow-sm transition cursor-pointer"
            >
              <Zap size={17} /> Test nhanh 5 phút (6 câu)
            </button>
            <button
              type="button"
              onClick={() => onNavigate('labs')}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--card)]/90 px-4 py-3 text-sm font-bold text-[var(--ink)] hover:border-[var(--primary)] hover:text-[var(--primary)] transition cursor-pointer"
            >
              <Atom size={17} /> Thử {labsCount} Lab đủ 5 trụ cột
            </button>
          </div>

          <p className="text-xs font-medium text-[var(--muted)]">
            ✓ {openSets > 0 ? `${openSets} bộ đề mở live` : 'Bộ đề chuẩn quốc tế'}{approvedQs > 0 ? ` (${approvedQs.toLocaleString('vi-VN')} câu kiểm định)` : ''} &nbsp;·&nbsp; ✓ {coursesCount} khóa học &amp; {labsCount} Lab đủ 5 trụ cột &nbsp;·&nbsp; ✓ {glossaryCount > 0 ? `${glossaryCount.toLocaleString('vi-VN')} thuật ngữ` : 'Từ điển'} Anh–Anh chạm-dịch
          </p>
        </div>

        {/* Mobile / tablet mascot preview */}
        <div className="lg:hidden px-6 pb-6">
          <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[#E8F3FF] shadow-xs">
            <img
              src={`${import.meta.env.BASE_URL}hero-scibee-v3.jpg`}
              alt="Linh vật ong khoa học ANBEE Science"
              className="h-full w-full aspect-[16/10] object-cover object-[86%_center]"
            />
          </div>
        </div>
      </section>

      {/* 4 Core Pillars */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            icon: <Volume2 size={20} className="text-blue-600" />,
            title: 'Từ điển Anh–Anh & phát âm',
            desc: `${glossaryCount > 0 ? `${glossaryCount.toLocaleString('vi-VN')} thuật ngữ` : 'Kho thuật ngữ'} Lý–Hóa–Sinh–Trái đất–Thiên văn giải thích Anh–Anh dễ hiểu, kèm nghĩa Việt tùy chọn trong ${coursesCount} khóa học.`,
          },
          {
            icon: <Atom size={20} className="text-cyan-600" />,
            title: `${labsCount} Lab đủ 5 trụ cột`,
            desc: 'Mạch điện, Đòn bẩy, Quang học Snell, Nhật thực, Quang hợp, Tim–Phổi, Tách hỗn hợp & Vòng tuần hoàn Nước.',
          },
          {
            icon: <FileDown size={20} className="text-emerald-600" />,
            title: 'Phiếu câu sai in A4',
            desc: 'Tự động gom câu con làm sai thành bản in PDF sạch sẽ kèm kịch bản 2 bước gợi mở Socratic để bố mẹ kèm con tại nhà.',
          },
          {
            icon: <ShieldCheck size={20} className="text-amber-600" />,
            title: 'Chuẩn học thuật thật',
            desc: '100% câu hỏi kèm hình vẽ vector sắc nét, giải thích cả 4 phương án A/B/C/D và nguồn khung kiến thức rõ ràng.',
          },
        ].map((item) => (
          <div key={item.title} className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-2 shadow-2xs">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--bg-soft)]">{item.icon}</div>
            <h2 className="text-sm font-extrabold text-[var(--ink)]">{item.title}</h2>
            <p className="text-xs leading-relaxed text-[var(--muted)]">{item.desc}</p>
          </div>
        ))}
      </section>

      {/* Expert Advisor (editable in Parent Corner) */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-center shadow-2xs">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-xl font-black text-white shadow-sm">
            AB
          </div>
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--primary)]">Cố vấn học thuật</span>
            <h2 className="text-base font-extrabold text-[var(--ink)]">{config.expert.name}</h2>
            <p className="text-xs font-semibold text-[var(--ink-soft)]">{config.expert.institution}</p>
          </div>
        </div>
        <div className="md:col-span-2 space-y-2">
          <p className="text-xs font-bold text-[var(--primary)]">{config.expert.title}</p>
          <p className="text-sm leading-relaxed text-[var(--ink-soft)]">{config.expert.bio}</p>
          <div className="flex flex-wrap gap-2 pt-1">
            {config.expert.highlights.map((h) => (
              <span
                key={h}
                className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--ink-soft)]"
              >
                <CheckCircle2 size={12} className="text-[var(--ok)]" /> {h}
              </span>
            ))}
          </div>
        </div>
      </section>

      <PricingSection config={config} levels={levels} coursesCount={coursesCount} labsCount={labsCount} glossaryCount={glossaryCount} onSelect={onSelectPlan ?? (() => onOpenQr())} onStartFree={onStartFree ?? (() => onNavigate('diagnostic'))} />
      {/* Free Lead Capture (Zalo Vocabulary Pack) */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        <div className="space-y-2">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--cyan)]">Tài liệu miễn phí</span>
          <h2 className="text-lg font-extrabold text-[var(--ink)]">
            Nhận Bộ Từ vựng Khoa học Anh–Anh &amp; Lịch nhắc các kỳ thi Quốc tế
          </h2>
          <p className="text-xs leading-relaxed text-[var(--muted)]">
            Để lại số Zalo để nhận PDF từ vựng cốt lõi 5 mảng và thông báo ngay khi các kỳ thi Khoa học 2027 mở cổng đăng ký.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('glossary')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--primary)] underline cursor-pointer mr-4"
          >
            Mở Sổ từ vựng Khoa học online →
          </button>
          {config.contact.zaloGroupUrl && (
            <a
              href={config.contact.zaloGroupUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--primary)] underline"
            >
              Vào ngay nhóm Zalo phụ huynh →
            </a>
          )}
        </div>

        {leadSaved ? (
          <div className="rounded-xl border border-[var(--ok)] bg-[var(--ok-soft)] p-4 text-center space-y-1">
            <div className="text-sm font-extrabold text-[var(--ok)]">✓ Đã ghi nhận thông tin!</div>
            <p className="text-xs text-[var(--ink-soft)]">
              Thông tin đã lưu trong mục <strong>Góc Ba Mẹ → Cấu hình &amp; Đơn hàng</strong>. Phụ huynh sẽ được gửi tài liệu ngay khi mở Zalo hỗ trợ.
            </p>
            <button
              type="button"
              onClick={() => setLeadSaved(false)}
              className="mt-2 text-xs font-bold text-[var(--primary)] underline cursor-pointer"
            >
              Đăng ký thêm số khác
            </button>
          </div>
        ) : (
          <form onSubmit={handleLeadSubmit} className="space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                placeholder="Tên bố / mẹ"
                value={parentName}
                onChange={(e) => setParentName(e.target.value)}
                className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--ink)] outline-none focus:border-[var(--primary)]"
              />
              <input
                type="tel"
                required
                placeholder="Số Zalo (bắt buộc) *"
                value={zaloPhone}
                onChange={(e) => setZaloPhone(e.target.value)}
                className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--ink)] outline-none focus:border-[var(--primary)]"
              />
            </div>
            <ConsentFields
              purpose="gửi tài liệu miễn phí và nhắc lịch thi"
              agreed={agreed}
              marketing={marketing}
              trap={trap}
              onAgreed={setAgreed}
              onMarketing={setMarketing}
              onTrap={setTrap}
              onOpenPrivacy={onOpenPrivacy}
            />
            <div className="flex flex-col sm:flex-row gap-2.5">
              <select
                value={childGrade}
                onChange={(e) => setChildGrade(e.target.value)}
                className="flex-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--ink)] outline-none focus:border-[var(--primary)]"
              >
                <option value="Lớp 3">Bé học Lớp 3</option>
                <option value="Lớp 4">Bé học Lớp 4</option>
                <option value="Lớp 5">Bé học Lớp 5</option>
                <option value="Lớp 6+">Bé học Lớp 6+</option>
              </select>
              <button
                type="submit"
                className="rounded-lg bg-[var(--primary)] px-5 py-2 text-xs font-extrabold text-white hover:opacity-95 cursor-pointer"
              >
                Nhận tài liệu miễn phí
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
