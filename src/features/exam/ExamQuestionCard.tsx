import { AlertTriangle, Bookmark, CheckCircle2, Flag } from 'lucide-react';
import type { LabId, LangMode, Question } from '../../types';

interface ExamQuestionCardProps {
  question: Question;
  index: number;
  total: number;
  lang: LangMode;
  ruleBadge: string;
  selected?: 'A' | 'B' | 'C' | 'D';
  isFlagged: boolean;
  isResult: boolean;
  onSelect: (key: 'A' | 'B' | 'C' | 'D') => void;
  onClear: () => void;
  onToggleFlag: () => void;
  onOpenGlossary: (term: string) => void;
  onOpenLab: (lab: LabId) => void;
  onOpenBug: () => void;
}

function renderStemWithGlossary(raw: string, onOpen: (t: string) => void) {
  const parts = raw.split(/(\[\[[^\]]+\]\])/g);
  return parts.map((part, i) => {
    const match = part.match(/^\[\[([^\]]+)\]\]$/);
    if (!match) return <span key={i}>{part}</span>;
    const term = match[1];
    return (
      <button
        key={i}
        type="button"
        onClick={() => onOpen(term)}
        className="gloss-term"
        title="Chạm để xem nghĩa, giải thích & nghe phát âm"
      >
        {term}
      </button>
    );
  });
}

export function ExamQuestionCard({
  question: q,
  index,
  total,
  lang,
  ruleBadge,
  selected: pick,
  isFlagged,
  isResult,
  onSelect,
  onClear,
  onToggleFlag,
  onOpenGlossary,
  onOpenLab,
  onOpenBug,
}: ExamQuestionCardProps) {
  const isCorrect = isResult && pick === q.correct;
  const borderCls = isResult
    ? isCorrect
      ? 'border-[var(--ok)]'
      : pick
        ? 'border-[var(--bad)]'
        : 'border-[var(--border-strong)]'
    : isFlagged
      ? 'border-[var(--amber)]'
      : 'border-[var(--border)]';

  return (
    <article
      id={`q-${q.id}`}
      className={`scroll-mt-36 rounded-2xl border ${borderCls} bg-[var(--card)] p-5 space-y-3 shadow-2xs`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-0.5 text-xs font-extrabold">
            Câu {index + 1}/{total}
          </span>
          <span className="text-xs font-bold text-[var(--primary)]">{q.strandLabel}</span>
          <span className="rounded bg-[var(--bg-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--muted)]">
            {ruleBadge}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {q.labTarget && (
            <button
              type="button"
              onClick={() => onOpenLab(q.labTarget!)}
              className="rounded-lg border border-[var(--cyan)] bg-[var(--cyan-soft)] px-2.5 py-1 text-xs font-bold text-[var(--cyan)] cursor-pointer hover:opacity-90"
            >
              {q.labBtnLabel}
            </button>
          )}
          {!isResult && (
            <>
              {pick && (
                <button
                  type="button"
                  onClick={onClear}
                  className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-xs font-bold text-[var(--muted)] hover:text-[var(--bad)] cursor-pointer"
                  title="Xóa lựa chọn để không bị trừ điểm sai"
                >
                  Bỏ chọn
                </button>
              )}
              <button
                type="button"
                onClick={onToggleFlag}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold cursor-pointer ${
                  isFlagged
                    ? 'border-[var(--amber)] bg-[var(--amber-soft)] text-[var(--amber)]'
                    : 'border-[var(--border)] bg-[var(--bg)] text-[var(--muted)]'
                }`}
              >
                <Bookmark size={12} /> {isFlagged ? 'Đã đánh dấu' : 'Để sau'}
              </button>
            </>
          )}
        </div>
      </div>

      <div className="space-y-2">
        {lang !== 'vi' && (
          <p className="text-[15px] font-semibold leading-relaxed text-[var(--ink)]">
            {renderStemWithGlossary(q.enHtml, onOpenGlossary)}
          </p>
        )}
        {lang === 'vi' && <p className="text-[15px] font-semibold leading-relaxed text-[var(--ink)]">{q.viText}</p>}
        {lang === 'both' && (
          <div className="rounded-lg border-l-4 border-[var(--primary)] bg-[var(--bg-soft)] px-3 py-2 text-xs text-[var(--ink-soft)]">
            <strong>Tiếng Việt:</strong> {q.viText}
          </div>
        )}
      </div>

      <div
        className="flex justify-center rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5 [&>svg]:w-full [&>svg]:max-w-md [&>svg]:h-auto"
        dangerouslySetInnerHTML={{ __html: q.svg }}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {q.options.map((opt) => {
          const isPicked = pick === opt.key;
          let optCls = 'border-[var(--border)] bg-[var(--bg)] hover:border-[var(--primary)]';
          let keyCls = 'border-[var(--border-strong)] bg-[var(--card)] text-[var(--ink)]';
          if (!isResult && isPicked) {
            optCls = 'border-[var(--primary)] bg-[var(--primary-soft)] ring-1 ring-[var(--primary)]';
            keyCls = 'border-[var(--primary)] bg-[var(--primary)] text-white';
          } else if (isResult) {
            if (opt.key === q.correct) {
              optCls = 'border-[var(--ok)] bg-[var(--ok-soft)]';
              keyCls = 'border-[var(--ok)] bg-[var(--ok)] text-white';
            } else if (isPicked && opt.key !== q.correct) {
              optCls = 'border-[var(--bad)] bg-[var(--bad-soft)]';
              keyCls = 'border-[var(--bad)] bg-[var(--bad)] text-white';
            }
          }
          return (
            <button
              key={opt.key}
              type="button"
              onClick={() => onSelect(opt.key)}
              className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition cursor-pointer ${optCls}`}
            >
              <span className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-extrabold ${keyCls}`}>
                {isResult && opt.key === q.correct ? '✓' : opt.key}
              </span>
              <span className="text-xs leading-relaxed">
                <span className="block font-semibold text-[var(--ink)]">{lang === 'vi' ? opt.vi : opt.en}</span>
                {lang === 'both' && <span className="block text-[var(--muted)] mt-0.5">{opt.vi}</span>}
              </span>
            </button>
          );
        })}
      </div>

      {isResult && (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 text-xs space-y-2">
          <div className={`font-extrabold flex items-center gap-1.5 ${isCorrect ? 'text-[var(--ok)]' : 'text-[var(--bad)]'}`}>
            {isCorrect ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />}
            {isCorrect ? 'Chính xác!' : pick ? `Bạn chọn ${pick} — Đáp án đúng: ${q.correct}` : `Bỏ trống — Đáp án đúng: ${q.correct}`}
          </div>
          <div className="space-y-1">
            {(['A', 'B', 'C', 'D'] as const).map((k) => (
              <div key={k} className={k === q.correct ? 'font-semibold text-[var(--ink)]' : 'text-[var(--muted)]'}>
                <strong>{k}:</strong> {q.distractors[k]}
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-[var(--border-strong)] pt-2 text-[var(--muted)]">
            <span>📌 {q.audit} · Skill: {q.skillNode}</span>
            <button
              type="button"
              onClick={onOpenBug}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2.5 py-1 font-bold text-[var(--ink)] hover:border-[var(--amber)] cursor-pointer"
            >
              <Flag size={12} className="text-[var(--amber)]" /> Thám tử báo lỗi (+★)
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
