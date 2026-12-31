import { AlertTriangle, Check, Copy, FileText, Pencil, Trash2 } from 'lucide-react';
import { canTransitionQaStatus, type QaStatus, type StaffRole } from '../../domain/admin';
import { findMissingGlossaryKeys, tokenizeScienceTerms } from '../../domain/highlightTerms';
import {
  auditQuestionForQa,
  MISSING_REASON_META,
  normalizeMissingReason,
  normalizeOrigin,
  normalizeUsageType,
  ORIGIN_META,
  parseAiVerifierReport,
  USAGE_LABELS,
} from '../../domain/qaAudit';
import type { QuestionRow } from '../../lib/adminService';

interface AdminQuestionReviewCardProps {
  question: QuestionRow;
  skillTitle?: string;
  examSetName?: string;
  glossaryKeys: string[];
  role: StaffRole;
  selected: boolean;
  onToggleSelect: (id: string) => void;
  onOpenGlossary: (termKey: string) => void;
  onEdit: (q: QuestionRow) => void;
  onCopyVerifierPrompt: (q: QuestionRow) => void;
  onQaChange: (q: QuestionRow, next: QaStatus) => void;
  onDelete: (id: string) => void;
}

const QA_BADGE: Record<string, string> = {
  draft: 'bg-slate-200 text-slate-700',
  teacher_reviewed: 'bg-amber-500/20 text-amber-800',
  approved: 'bg-emerald-500/20 text-emerald-800',
};

const STRAND_VI: Record<string, string> = {
  physics: 'Vật lý',
  biology: 'Sinh học',
  chemistry: 'Hóa học',
  earth: 'Trái đất',
  space: 'Thiên văn',
};

function renderHighlighted(
  text: string,
  vocabKeys: string[],
  glossaryKeys: string[],
  onOpenGlossary: (key: string) => void
) {
  return tokenizeScienceTerms(text, vocabKeys, glossaryKeys).map((seg, idx) =>
    seg.termKey ? (
      <button
        key={idx}
        type="button"
        onClick={() => onOpenGlossary(seg.termKey!)}
        className="gloss-term"
        title="Bấm kiểm tra nghĩa từ điển"
      >
        {seg.text}
      </button>
    ) : (
      <span key={idx}>{seg.text}</span>
    )
  );
}

export function AdminQuestionReviewCard({
  question: q,
  skillTitle,
  examSetName,
  glossaryKeys,
  role,
  selected,
  onToggleSelect,
  onOpenGlossary,
  onEdit,
  onCopyVerifierPrompt,
  onQaChange,
  onDelete,
}: AdminQuestionReviewCardProps) {
  const origin = normalizeOrigin(q.question_origin);
  const originMeta = ORIGIN_META[origin];
  const usageLabel = USAGE_LABELS[normalizeUsageType(q.usage_type)];
  const flags = auditQuestionForQa(q, glossaryKeys);
  const hasError = flags.some((f) => f.severity === 'error');
  const verifier = parseAiVerifierReport(q.ai_verifier_json);

  const options = Array.isArray(q.options_json)
    ? (q.options_json as { key: string; en: string; vi: string }[])
    : [];
  const distractors =
    q.distractors_json && typeof q.distractors_json === 'object' && !Array.isArray(q.distractors_json)
      ? (q.distractors_json as Record<string, string>)
      : {};
  const socratic = Array.isArray(q.socratic_json) ? (q.socratic_json as string[]) : [];
  const missingVocabSet = new Set(
    findMissingGlossaryKeys(q.vocab_keys || [], glossaryKeys).map((k) => k.toLowerCase())
  );
  const missingReasonMeta = (() => {
    const r = normalizeMissingReason(q.missing_reason);
    return r ? MISSING_REASON_META[r] : null;
  })();

  return (
    <article
      className={`rounded-2xl border bg-[var(--bg)] p-4 text-xs space-y-3 ${
        hasError
          ? 'border-red-500/60'
          : selected
            ? 'border-[var(--primary)] ring-1 ring-[var(--primary)]'
            : 'border-[var(--border)]'
      }`}
    >
      {/* Metadata & Provenance Header */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1.5 flex-1 min-w-[260px]">
          <div className="flex flex-wrap items-center gap-1.5">
            <input
              type="checkbox"
              checked={selected}
              onChange={() => onToggleSelect(q.id)}
              aria-label={`Chọn câu ${q.id}`}
              className="h-4 w-4 accent-[var(--primary)] cursor-pointer"
            />
            <span className="font-mono text-sm font-black text-[var(--ink)]">{q.id}</span>
            <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${originMeta.badgeClass}`}>
              {originMeta.shortLabel}
            </span>
            <span className="rounded bg-[var(--card)] border border-[var(--border)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--ink-soft)]">
              {usageLabel}
            </span>
            {(q.curriculum_tags || []).map((tag) => (
              <span key={tag} className="rounded bg-blue-500/10 px-1.5 py-0.5 text-[10px] font-extrabold text-blue-700 dark:text-blue-300">
                {tag}
              </span>
            ))}
            <span className="rounded bg-slate-500/10 px-1.5 py-0.5 text-[10px] font-bold">Lớp {q.grade}</span>
            <span className="rounded bg-slate-500/10 px-1.5 py-0.5 text-[10px] font-bold">
              {STRAND_VI[q.strand] ?? q.strand} · {q.skill_node_id}
              {skillTitle ? ` (${skillTitle})` : ''}
            </span>
            <span className="rounded bg-slate-500/10 px-1.5 py-0.5 text-[10px] font-bold">{q.level}</span>
            <span
              className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                q.access_tier === 'paid' ? 'bg-amber-500/15 text-amber-800' : 'bg-emerald-500/10 text-emerald-700'
              }`}
            >
              {q.access_tier === 'paid' ? `Trả phí${examSetName ? `: ${examSetName}` : ''}` : 'Miễn phí'}
            </span>
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${QA_BADGE[q.qa_status] || ''}`}>
              {q.qa_status}
            </span>
            {examSetName && (
              <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2 py-0.5 text-[10px] font-bold text-indigo-800 dark:text-indigo-300">
                {examSetName}
                {typeof q.exam_slot === 'number' ? ` · #Q${q.exam_slot}` : ''}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-[var(--muted)]">
            <span className="inline-flex items-center gap-1">
              <FileText size={12} /> File nguồn: <strong className="font-mono text-[var(--ink-soft)]">{q.source_file || '(chưa gắn)'}</strong>
            </span>
            <span>Tham chiếu: {q.audit_source || '—'}</span>
            {verifier && (
              <span className={`font-bold ${verifier.verified && !verifier.secondCorrectRisk ? 'text-emerald-700' : 'text-red-600'}`}>
                AI Verifier: {verifier.verified && !verifier.secondCorrectRisk ? '✓ Đạt' : '⚠ Cần xem lại'}
              </span>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => onEdit(q)}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--primary)]/40 bg-[var(--primary-soft)] px-2.5 py-1 text-[10px] font-bold text-[var(--primary)] cursor-pointer hover:opacity-90"
          >
            <Pencil size={11} /> Sửa nhanh
          </button>
          <button
            type="button"
            onClick={() => onCopyVerifierPrompt(q)}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2 py-1 text-[10px] font-bold text-[var(--ink)] cursor-pointer hover:border-[var(--primary)]"
            title="Copy Prompt AI Verifier kiểm tra đáp án đúng thứ 2"
          >
            <Copy size={11} /> AI Verifier
          </button>
          <button type="button" onClick={() => onQaChange(q, 'draft')} className="rounded border border-[var(--border)] bg-[var(--card)] px-2 py-1 text-[10px] font-bold cursor-pointer">
            draft
          </button>
          <button type="button" onClick={() => onQaChange(q, 'teacher_reviewed')} className="rounded bg-amber-500/20 px-2 py-1 text-[10px] font-bold text-amber-800 cursor-pointer">
            GV duyệt
          </button>
          <button
            type="button"
            disabled={!canTransitionQaStatus(role, 'approved')}
            onClick={() => onQaChange(q, 'approved')}
            title={canTransitionQaStatus(role, 'approved') ? 'Ký phát hành câu hỏi' : 'Chỉ Admin mới được ký phát hành'}
            className="inline-flex items-center gap-0.5 rounded bg-emerald-600 px-2.5 py-1 text-[10px] font-bold text-white cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Check size={11} /> Phát hành
          </button>
          {role === 'admin' && (
            <button type="button" onClick={() => onDelete(q.id)} className="rounded p-1 text-red-600 hover:bg-red-500/10 cursor-pointer" title="Xóa câu hỏi">
              <Trash2 size={13} />
            </button>
          )}
        </div>
      </div>

      {/* Auto-QA Flags & Teacher Note */}
      {(origin === 'reconstructed' || flags.length > 0 || q.qa_note) && (
        <div className="space-y-1.5">
          {origin === 'reconstructed' && (
            <div className="rounded-lg border border-amber-500/50 bg-amber-500/10 px-3 py-1.5 text-[11px] text-amber-900 dark:text-amber-200">
              <strong>🧩 Câu phục dựng thay thế</strong>
              {missingReasonMeta ? ` · Lý do: ${missingReasonMeta.label} (${missingReasonMeta.fidelityHint})` : ' · Chưa chọn lý do khuyết'}
              {q.replaces_ref ? ` · Thay cho: ${q.replaces_ref}` : ''}
            </div>
          )}
          {flags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {flags.map((flag, i) => (
                <span
                  key={`${flag.code}-${i}`}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[10px] font-bold ${
                    flag.severity === 'error'
                      ? 'border-red-500/50 bg-red-500/10 text-red-700 dark:text-red-300'
                      : 'border-amber-500/50 bg-amber-500/10 text-amber-800 dark:text-amber-300'
                  }`}
                >
                  <AlertTriangle size={11} /> {flag.message}
                </span>
              ))}
            </div>
          )}
          {q.qa_note && (
            <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-[11px] text-amber-900 dark:text-amber-200">
              <strong>Ghi chú GV:</strong> {q.qa_note}
            </div>
          )}
        </div>
      )}

      {/* Full Student-View English Stem + SVG */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-3.5 space-y-3">
        <p className="text-sm font-semibold leading-relaxed text-[var(--ink)]">
          {renderHighlighted(q.stem_en, q.vocab_keys || [], glossaryKeys, onOpenGlossary)}
        </p>

        {q.svg_markup && q.svg_markup.includes('<svg') && (
          <div
            className="flex justify-center rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2 [&>svg]:w-full [&>svg]:max-w-sm [&>svg]:h-auto"
            dangerouslySetInnerHTML={{ __html: q.svg_markup }}
          />
        )}

        {/* Full 2x2 Options Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {options.map((opt) => {
            const isCorrect = opt.key === q.correct_key;
            return (
              <div
                key={opt.key}
                className={`rounded-xl border p-2.5 space-y-1 ${
                  isCorrect
                    ? 'border-emerald-500 bg-emerald-500/10'
                    : 'border-[var(--border)] bg-[var(--bg)]'
                }`}
              >
                <div className="flex items-start gap-2">
                  <span
                    className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-black ${
                      isCorrect ? 'bg-emerald-600 text-white' : 'border border-[var(--border-strong)] bg-[var(--card)]'
                    }`}
                  >
                    {isCorrect ? '✓' : opt.key}
                  </span>
                  <div className="space-y-0.5 flex-1">
                    <div className="font-semibold text-[var(--ink)] leading-snug">
                      {renderHighlighted(opt.en || '(trống)', q.vocab_keys || [], glossaryKeys, onOpenGlossary)}
                    </div>
                    {isCorrect && (
                      <span className="inline-block text-[9px] font-black uppercase text-emerald-700 dark:text-emerald-300">
                        Đáp án đúng ({opt.key})
                      </span>
                    )}
                    {distractors[opt.key] && (
                      <div className="text-[10px] text-[var(--muted)] leading-snug">
                        Giải thích: {distractors[opt.key]}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Vocab keys & Socratic hints */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-dashed border-[var(--border)]">
          <span className="text-[10px] font-bold text-[var(--muted)]">Từ chuyên ngành:</span>
          {(q.vocab_keys || []).length === 0 ? (
            <span className="text-[10px] text-[var(--muted)] italic">chưa gắn</span>
          ) : (
            (q.vocab_keys || []).map((k) => {
              const missing = missingVocabSet.has(k.toLowerCase());
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => !missing && onOpenGlossary(k)}
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    missing
                      ? 'bg-red-500/15 text-red-700 border border-red-500/40'
                      : 'bg-emerald-500/15 text-emerald-800 border border-emerald-500/30 cursor-pointer'
                  }`}
                >
                  {k}{missing ? ' (thiếu nghĩa)' : ''}
                </button>
              );
            })
          )}
        </div>

        {socratic.length > 0 && (
          <div className="text-[11px] text-[var(--ink-soft)] space-y-0.5">
            <strong className="text-[var(--primary)]">Gợi ý Socratic:</strong>
            <ol className="list-decimal pl-5 space-y-0.5">
              {socratic.map((hint, idx) => (
                <li key={idx}>{hint}</li>
              ))}
            </ol>
          </div>
        )}

        {q.stem_vi && (
          <details className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-[11px]">
            <summary className="cursor-pointer font-bold text-[var(--muted)]">Bản dịch tiếng Việt tham khảo</summary>
            <p className="mt-1 text-[var(--ink-soft)]">{q.stem_vi}</p>
          </details>
        )}
      </div>
    </article>
  );
}
