import { useMemo, useState } from 'react';
import { CheckCircle2, FileText } from 'lucide-react';
import type { Question, ScoringMode } from '../../types';
import { saveAttempt } from '../../lib/storage';
import { SCORING_RULES } from '../../domain/scoring';
import {
  formatOrderedPicks,
  gradePaperSubmission,
  parsePaperAnswerInput,
  type AnswerLetter,
  type PaperGradingResult,
} from '../../domain/paperExam';

interface PaperGraderPanelProps {
  /** Mã đề trên giấy không khớp đề đang chọn. */
  locked: boolean;
  title: string;
  questions: Question[];
  scoringMode: ScoringMode;
  onAttemptSaved: () => void;
  onOpenParent: () => void;
}

export function PaperGraderPanel({
  locked,
  title,
  questions,
  scoringMode,
  onAttemptSaved,
  onOpenParent,
}: PaperGraderPanelProps) {
  const [rawInput, setRawInput] = useState('');
  const [lastResult, setResult] = useState<PaperGradingResult | null>(null);
  // Đổi luật thì điểm cũ không còn đúng; chuỗi đáp án vẫn giữ để chấm lại.
  const result = lastResult?.attempt.scoringMode === scoringMode ? lastResult : null;
  const questionIds = useMemo(() => questions.map((q) => q.id), [questions]);
  const parsed = useMemo(() => parsePaperAnswerInput(rawInput, questionIds), [rawInput, questionIds]);
  const rule = SCORING_RULES[scoringMode];
  const inputProblem = parsed.invalidTokens.length > 0 || parsed.extraCount > 0;
  const canGrade = !locked && !inputProblem && parsed.answeredCount > 0 && !result;

  function updatePick(index: number, letter: AnswerLetter | undefined) {
    const next = [...parsed.orderedPicks];
    next[index] = letter;
    setRawInput(formatOrderedPicks(next));
    setResult(null);
  }

  function handleGrade() {
    if (!canGrade) return;
    const graded = gradePaperSubmission({
      questions,
      rawInput,
      scoringMode,
      title,
    });
    saveAttempt(graded.attempt);
    setResult(graded);
    onAttemptSaved();
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-4">
        <div className="space-y-1">
          <h2 className="text-base font-black text-[var(--ink)]">Nhập đáp án từ phiếu giấy của con</h2>
          <p className="text-xs text-[var(--muted)]">
            Nhập liền hoặc chia nhóm (<code>ABCDA BC-AB</code>), cách nhau dấu cách/phẩy (<code>A, B, -, D</code>), hoặc đánh số (<code>1A 2B</code>, <code>1. A 2. B</code>). Dùng <code>-</code> hoặc <code>.</code> cho câu bỏ trống.
          </p>
        </div>

        <div className="space-y-2">
          <label htmlFor="paper-answer-input" className="text-xs font-extrabold text-[var(--ink)]">
            Chuỗi đáp án ({questions.length} câu · {rule.badge})
          </label>
          <textarea
            id="paper-answer-input"
            rows={2}
            value={rawInput}
            onChange={(e) => {
              setRawInput(e.target.value);
              setResult(null);
            }}
            placeholder={`VD: ${questions.slice(0, Math.min(8, questions.length)).map((_, i) => (['A', 'B', '-', 'D'][i % 4])).join(' ')}`}
            className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] p-3 font-mono text-sm font-bold text-[var(--ink)] outline-none focus:border-[var(--primary)]"
          />
          <div className="flex flex-wrap gap-3 text-xs font-semibold">
            <span className="text-[var(--primary)]">Đã chọn: {parsed.answeredCount}/{questions.length}</span>
            <span className="text-[var(--muted)]">Bỏ trống: {parsed.blankCount}</span>
            {parsed.invalidTokens.length > 0 && (
              <span className="text-[var(--bad)]">Không đọc được: {parsed.invalidTokens.join(', ')}</span>
            )}
            {parsed.extraCount > 0 && (
              <span className="text-[var(--amber)]">Dư {parsed.extraCount} đáp án ngoài đề</span>
            )}
            {inputProblem && (
              <span className="text-[var(--bad)]">Sửa lại chuỗi hoặc bấm chọn trong bảng dưới rồi mới chấm được.</span>
            )}
          </div>
        </div>

        {/* 2-way synced compact picker grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-2">
          {questions.map((q, idx) => {
            const pick = parsed.orderedPicks[idx];
            return (
              <div key={q.id} className="flex items-center justify-between gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-1.5 text-xs">
                <span className="font-mono font-bold text-[var(--ink)] w-6">{idx + 1}.</span>
                <div className="flex gap-1">
                  {(['A', 'B', 'C', 'D'] as const).map((letter) => (
                    <button
                      key={letter}
                      type="button"
                      onClick={() => updatePick(idx, pick === letter ? undefined : letter)}
                      className={`h-6 w-6 rounded text-[11px] font-extrabold cursor-pointer ${
                        pick === letter
                          ? 'bg-[var(--primary)] text-white'
                          : 'border border-[var(--border-strong)] bg-[var(--card)] text-[var(--ink-soft)]'
                      }`}
                    >
                      {letter}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={handleGrade}
            disabled={!canGrade}
            className="disabled:cursor-not-allowed disabled:opacity-50 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2.5 text-sm font-extrabold text-white shadow-sm cursor-pointer hover:opacity-95"
          >
            <CheckCircle2 size={16} /> Chấm điểm &amp; Lưu Phiếu câu sai A4
          </button>
          {rawInput && (
            <button
              type="button"
              onClick={() => {
                setRawInput('');
                setResult(null);
              }}
              className="rounded-xl border border-[var(--border-strong)] px-4 py-2.5 text-xs font-bold text-[var(--ink-soft)] cursor-pointer"
            >
              Xóa nhập lại
            </button>
          )}
        </div>
      </div>

      {result && (
        <div className="rounded-2xl border-2 border-[var(--ok)] bg-[var(--ok-soft)] p-5 space-y-3 animate-fade-in">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--ok)]">
                Đã chấm xong &amp; lưu vào lịch sử Góc Ba Mẹ
              </div>
              <div className="text-2xl font-black text-[var(--ink)] tabular-nums">
                {result.graded.score} / {result.graded.maxScore} điểm ({result.graded.accuracyPct}% đúng)
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenParent}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-xs font-extrabold text-white cursor-pointer hover:opacity-95"
            >
              <FileText size={14} /> Mở Phiếu câu sai A4 ({result.wrongQuestions.length}) →
            </button>
          </div>
          <div className="flex flex-wrap gap-4 text-xs font-bold text-[var(--ink-soft)]">
            <span className="text-[var(--ok)]">Đúng: {result.graded.correctCount}</span>
            <span className="text-[var(--bad)]">Sai: {result.graded.wrongCount}</span>
            <span className="text-[var(--muted)]">Bỏ trống: {result.graded.blankCount}</span>
          </div>
          {result.wrongQuestions.length > 0 && (
            <div className="text-xs text-[var(--ink-soft)]">
              <strong>Các câu cần ôn lại:</strong>{' '}
              {result.wrongQuestions
                .map((q) => {
                  const num = questions.findIndex((item) => item.id === q.id) + 1;
                  const pick = result.parsed.answers[q.id] ?? 'trống';
                  return `Câu ${num} (${pick} → ${q.correct})`;
                })
                .join(' · ')}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
