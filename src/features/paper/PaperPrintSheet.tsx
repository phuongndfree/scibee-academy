import { useState } from 'react';
import { Printer } from 'lucide-react';
import type { Question, ScoringMode, SiteConfig } from '../../types';
import { SCORING_RULES } from '../../domain/scoring';
import { stripGlossaryMarkup } from '../../domain/paperExam';

interface PaperPrintSheetProps {
  config: SiteConfig;
  title: string;
  paperCode: string;
  questions: Question[];
  scoringMode: ScoringMode;
}

export function PaperPrintSheet({ config, title, paperCode, questions, scoringMode }: PaperPrintSheetProps) {
  const [showVi, setShowVi] = useState(true);
  const [showAnswerKey, setShowAnswerKey] = useState(false);
  const rule = SCORING_RULES[scoringMode];

  return (
    <div className="space-y-4">
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
        <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[var(--ink-soft)]">
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={showVi} onChange={(e) => setShowVi(e.target.checked)} />
            Kèm bản dịch tiếng Việt
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={showAnswerKey} onChange={(e) => setShowAnswerKey(e.target.checked)} />
            In kèm đáp án ở trang cuối
          </label>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--primary)] px-4 py-2 text-xs font-extrabold text-white cursor-pointer hover:opacity-95"
        >
          <Printer size={14} /> In Đề Giấy A4 / Lưu PDF
        </button>
      </div>

      {/* Printable A4 Header */}
      <section className="print-card rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2 border-b-2 border-[var(--ink)] pb-3">
          <div>
            <h2 className="text-lg font-black text-[var(--ink)]">{config.brandName} — {title}</h2>
            <p className="text-xs text-[var(--muted)] print-muted mt-1">
              Họ và tên: ___________________________ &nbsp;&nbsp; Lớp: _______ &nbsp;&nbsp; Ngày làm: ____/____/202__
            </p>
          </div>
          <div className="min-w-0 text-right text-xs">
            <div className="font-extrabold text-[var(--ink)]">{questions.length} câu hỏi</div>
            <div className="text-[var(--muted)] print-muted">{rule.badge}</div>
            <div className="font-mono font-bold text-[var(--ink)]">Mã đề: {paperCode}</div>
          </div>
        </div>

        {/* Printable Bubble Answer Strip */}
        <div className="space-y-1.5">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--ink-soft)]">
            Phiếu tô đáp án (tô kín 1 ô A / B / C / D mỗi câu, bỏ trống nếu không chắc)
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 text-[11px]">
            {questions.map((q, idx) => (
              <div
                key={q.id}
                className="flex items-center justify-between rounded border border-[var(--border-strong)] px-2 py-1 font-mono"
              >
                <span className="font-bold text-[var(--ink)]">{idx + 1}.</span>
                <span className="flex items-center gap-1">
                  {(['A', 'B', 'C', 'D'] as const).map((letter) => (
                    <span
                      key={letter}
                      className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-[var(--ink-soft)] text-[9px] font-bold"
                    >
                      {letter}
                    </span>
                  ))}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Questions */}
      <div className="space-y-3">
        {questions.map((q, idx) => (
          <article key={q.id} className="print-card rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 space-y-2">
            <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[var(--muted)] print-muted">
              <span className="text-[var(--primary)] font-extrabold">Câu {idx + 1} · {q.strandLabel} ({q.level})</span>
              <span className="min-w-0 break-all text-right font-mono">{q.id}</span>
            </div>
            <p className="text-sm font-semibold text-[var(--ink)] break-words" lang="en">
              {stripGlossaryMarkup(q.enHtml)}
            </p>
            {showVi && q.viText?.trim() && (
              <p className="text-xs italic text-[var(--ink-soft)] print-muted break-words">{q.viText}</p>
            )}
            {q.svg && (
              <div
                className="mx-auto max-w-[260px] py-1"
                dangerouslySetInnerHTML={{ __html: q.svg }}
              />
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1 text-xs">
              {q.options.map((opt) => (
                <div key={opt.key} className="flex gap-1.5">
                  <span className="font-extrabold text-[var(--ink)]">{opt.key}.</span>
                  <span className="min-w-0 break-words text-[var(--ink-soft)]">
                    <span lang="en">{opt.en}</span>
                    {showVi && opt.vi && opt.vi.trim() && opt.vi !== opt.en && (
                      <span className="text-[var(--muted)] print-muted"> ({opt.vi})</span>
                    )}
                  </span>
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>

      {/* Optional Answer Key on separate printed page */}
      {showAnswerKey && (
        <section className="print-card break-before-page rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-3">
          <h3 className="text-base font-black text-[var(--ink)] border-b border-[var(--border)] pb-2 break-words">
            Đáp án dành cho Ba Mẹ — {title} · Mã đề {paperCode}
          </h3>
          <div className="grid grid-cols-5 sm:grid-cols-10 gap-2 text-xs font-mono">
            {questions.map((q, idx) => (
              <div key={q.id} className="rounded border border-[var(--border-strong)] p-1.5 text-center">
                <div className="text-[10px] text-[var(--muted)] print-muted">{idx + 1}</div>
                <div className="font-black text-[var(--ink)]">{q.correct}</div>
              </div>
            ))}
          </div>
          <p className="text-[11px] font-mono text-[var(--muted)] print-muted">
            Chuỗi đáp án nhanh: {questions.map((q) => q.correct).join(' ')}
          </p>
        </section>
      )}
    </div>
  );
}
