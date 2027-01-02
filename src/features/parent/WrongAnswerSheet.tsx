import { Lock, Printer, Sparkles } from 'lucide-react';
import type { ExamAttempt, GlossaryEntry, Question, SiteConfig } from '../../types';
import { isPdfAndWrongSheetUnlocked, type UserAccess } from '../../lib/entitlementGate';
import { FREE_DEFAULT_ACCESS } from '../../lib/pricingCatalogService';

interface WrongAnswerSheetProps {
  config: SiteConfig;
  latest?: ExamAttempt;
  wrongItems: Question[];
  glossary: Record<string, GlossaryEntry>;
  sampleMode: boolean;
  access?: UserAccess;
  onEnableSample: () => void;
  onOpenGlossary: (term: string) => void;
  onOpenPricing?: () => void;
}

export function WrongAnswerSheet({
  config,
  latest,
  wrongItems,
  glossary,
  sampleMode,
  access = FREE_DEFAULT_ACCESS,
  onEnableSample,
  onOpenGlossary,
  onOpenPricing,
}: WrongAnswerSheetProps) {
  const canPrintReal = sampleMode || isPdfAndWrongSheetUnlocked(access);
  return (
    <div className="space-y-4">
      <div className="print-only hidden border-b-2 border-black pb-3 mb-4">
        <div className="flex justify-between">
          <div>
            <h1 className="text-lg font-bold">{config.brandName} — Phiếu Ôn Tập Câu Làm Sai</h1>
            <p className="text-xs print-muted">
              Họ tên: _________________________ &nbsp; Lớp: ______ &nbsp; Ngày in: {new Date().toLocaleDateString('vi-VN')}
            </p>
          </div>
          <div className="text-right text-xs print-muted">{config.brandName} · Khoa học Quốc tế</div>
        </div>
      </div>

      <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
        <div className="text-xs text-[var(--muted)]">
          {sampleMode
            ? 'Đang xem 3 câu sai mẫu để thử chức năng in A4.'
            : latest
              ? `Tự động gom câu sai từ lần thi gần nhất (${latest.score}/${latest.maxScore} điểm).`
              : 'Chưa có bài thi nào — bấm “Nạp 3 câu sai mẫu” để xem định dạng in PDF A4.'}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onEnableSample}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-bold cursor-pointer"
          >
            <Sparkles size={13} /> Nạp 3 câu sai mẫu
          </button>
          {canPrintReal ? (
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--primary)] px-4 py-2 text-xs font-extrabold text-white cursor-pointer"
            >
              <Printer size={14} /> In Phiếu A4 / Lưu PDF
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onOpenPricing?.()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-extrabold text-white cursor-pointer hover:bg-blue-700"
            >
              <Lock size={13} /> Mở khóa In PDF (từ 149.000đ)
            </button>
          )}
        </div>
      </div>

      {wrongItems.length === 0 ? (
        <div className="no-print rounded-2xl border border-[var(--border)] bg-[var(--card)] p-8 text-center text-xs text-[var(--muted)]">
          Chưa có câu làm sai nào. Con làm đề ở tab <strong>Thi thử 30 câu</strong> hoặc bấm <strong>Nạp 3 câu sai mẫu</strong> nhé!
        </div>
      ) : (
        wrongItems.map((q, idx) => (
          <article key={q.id} className="print-card rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-3">
            <div className="flex flex-wrap justify-between gap-2 border-b border-[var(--border)] pb-2 text-xs">
              <span className="font-extrabold text-[var(--primary)]">
                Lỗi #{idx + 1} · {q.strandLabel} ({q.skillNode})
              </span>
              <span>
                <strong className="text-[var(--ok)]">Đáp án đúng: {q.correct}</strong>
              </span>
            </div>
            <div className="space-y-1 text-xs leading-relaxed">
              <p className="font-semibold text-[var(--ink)]">{q.enHtml.replace(/\[\[([^\]]+)\]\]/g, '$1')}</p>
              <p className="text-[var(--muted)] print-muted"><strong>Tiếng Việt:</strong> {q.viText}</p>
            </div>
            <div className="no-print flex flex-wrap gap-1.5">
              {q.vocabKeys.map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => onOpenGlossary(k)}
                  className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-xs cursor-pointer hover:border-[var(--primary)]"
                >
                  🔊 <strong>{k}</strong> · {glossary[k]?.vi}
                </button>
              ))}
            </div>
            <div className="print-socratic rounded-xl border border-[var(--border)] bg-[var(--bg-soft)] p-3 text-xs space-y-1">
              <strong className="text-[var(--primary)]">👨‍👩‍👧 Gợi mở Socratic cho Ba Mẹ:</strong>
              {q.socratic.map((s) => (
                <div key={s}>{s}</div>
              ))}
            </div>
            <div className="text-xs text-[var(--ink-soft)]">
              <strong>Vì sao đáp án {q.correct} đúng:</strong>{' '}
              {(q.distractors[q.correct] || '').replace(/^Đúng\s*[—–-]\s*/i, '')}
            </div>
            <div className="print-only hidden text-xs">
              <strong>Phần con tự viết lại bằng lời của mình:</strong>
              <div className="print-write-line" />
              <div className="print-write-line" />
            </div>
          </article>
        ))
      )}
    </div>
  );
}
