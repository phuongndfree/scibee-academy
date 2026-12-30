import { AlertTriangle, Bookmark, CheckCircle2, Flag } from 'lucide-react';
import { ORIGIN_META } from '../../domain/qaAudit';
import { stripGlossaryBrackets, tokenizeScienceTerms } from '../../domain/highlightTerms';
import type { LabId, Question } from '../../types';

interface ExamQuestionCardProps {
  question: Question;
  index: number;
  total: number;
  ruleBadge: string;
  glossaryKeys?: string[];
  highlightKeywords?: boolean;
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

function renderStemText(
  raw: string,
  vocabKeys: string[],
  glossaryKeys: string[],
  highlightKeywords: boolean,
  onOpen: (t: string) => void
) {
  if (!highlightKeywords) return stripGlossaryBrackets(raw);
  return tokenizeScienceTerms(raw, vocabKeys, glossaryKeys).map((seg, i) => {
    if (!seg.termKey) return <span key={i}>{seg.text}</span>;
    return (
      <button
        key={i}
        type="button"
        onClick={() => onOpen(seg.termKey!)}
        className="gloss-term"
        title="Chạm để xem nghĩa chuyên ngành & nghe phát âm"
      >
        {seg.text}
      </button>
    );
  });
}

function extractOptionTerms(
  raw: string,
  vocabKeys: string[],
  glossaryKeys: string[]
): Array<{ text: string; termKey: string }> {
  const seen = new Set<string>();
  const out: Array<{ text: string; termKey: string }> = [];
  for (const seg of tokenizeScienceTerms(raw, vocabKeys, glossaryKeys)) {
    if (seg.termKey && !seen.has(seg.termKey)) {
      seen.add(seg.termKey);
      out.push({ text: seg.text, termKey: seg.termKey });
    }
  }
  return out;
}

export function ExamQuestionCard({
  question: q,
  index,
  total,
  ruleBadge,
  glossaryKeys = [],
  highlightKeywords = true,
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

  const originMeta = q.questionOrigin ? ORIGIN_META[q.questionOrigin] : null;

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
          {originMeta && (
            <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${originMeta.badgeClass}`}>
              {originMeta.shortLabel}
            </span>
          )}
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

      {/* Original English stem preserved intact; only specialist science terms are highlighted */}
      <p className="text-[15px] font-semibold leading-relaxed text-[var(--ink)]">
        {renderStemText(q.enHtml, q.vocabKeys, glossaryKeys, highlightKeywords, onOpenGlossary)}
      </p>

      {q.svg && (
        <div
          className="flex justify-center rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5 [&>svg]:w-full [&>svg]:max-w-md [&>svg]:h-auto"
          dangerouslySetInnerHTML={{ __html: q.svg }}
        />
      )}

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
          const optionTerms = highlightKeywords
            ? extractOptionTerms(opt.en, q.vocabKeys, glossaryKeys)
            : [];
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
              <span className="min-w-0 flex-1 space-y-1.5">
                <span className="block text-xs font-semibold leading-relaxed text-[var(--ink)]">
                  {stripGlossaryBrackets(opt.en)}
                </span>
                {optionTerms.length > 0 && (
                  <span className="flex flex-wrap items-center gap-1">
                    {optionTerms.map((t) => (
                      <span
                        key={t.termKey}
                        role="button"
                        tabIndex={0}
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenGlossary(t.termKey);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            e.stopPropagation();
                            onOpenGlossary(t.termKey);
                          }
                        }}
                        className="gloss-term text-[11px]"
                        title="Tra nghĩa từ chuyên ngành"
                      >
                        {t.text}
                      </span>
                    ))}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {isResult && (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 text-xs space-y-2.5">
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
          {q.socratic.length > 0 && (
            <div className="rounded-lg border border-dashed border-[var(--primary)]/40 bg-[var(--primary-soft)]/50 px-3 py-2 space-y-1">
              <div className="font-bold text-[var(--primary)]">Gợi ý tư duy (Socratic):</div>
              <ul className="list-disc pl-4 space-y-0.5 text-[var(--ink-soft)]">
                {q.socratic.map((hint, idx) => (
                  <li key={idx}>{hint}</li>
                ))}
              </ul>
            </div>
          )}
          {q.viText && (
            <details className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2">
              <summary className="cursor-pointer font-bold text-[var(--muted)] hover:text-[var(--ink)]">
                Bản dịch tiếng Việt tham khảo (cho phụ huynh)
              </summary>
              <p className="mt-1.5 text-[var(--ink-soft)] leading-relaxed">{q.viText}</p>
            </details>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-[var(--border-strong)] pt-2 text-[var(--muted)]">
            <span>📌 {q.audit}</span>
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
