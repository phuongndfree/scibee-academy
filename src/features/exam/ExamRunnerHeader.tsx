import { Pause, Play } from 'lucide-react';
import type { ExamMode, Question } from '../../types';

interface ExamRunnerHeaderProps {
  title: string;
  ruleBadge: string;
  unmappedCertification?: string;
  answeredCount: number;
  questions: Question[];
  answers: Record<string, 'A' | 'B' | 'C' | 'D'>;
  flagged: Record<string, boolean>;
  isResult: boolean;
  timeLeft: number;
  paused: boolean;
  formatClock: (sec: number) => string;
  onTogglePause: () => void;
  onSubmit: () => void;
}

export function buildExamHeaderTitle(
  examSetMeta: { certification: string; name: string } | null,
  examMode: ExamMode,
  questionCount: number
): string {
  if (examSetMeta) return `${examSetMeta.certification} · ${examSetMeta.name}`;
  if (examMode === 'quick10') return 'Đề chẩn đoán 10 câu';
  if (examMode === 'strand_practice') return `Bài tập chuyên đề (${questionCount} câu)`;
  return `Đề chuẩn kỳ thi ${questionCount} câu`;
}

export function ExamRunnerHeader({
  title,
  ruleBadge,
  unmappedCertification,
  answeredCount,
  questions,
  answers,
  flagged,
  isResult,
  timeLeft,
  paused,
  formatClock,
  onTogglePause,
  onSubmit,
}: ExamRunnerHeaderProps) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 space-y-3 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--primary)]">
            {title} · {ruleBadge}
          </span>
          <p className="text-xs text-[var(--muted)]">
            Đã trả lời: <strong>{answeredCount}/{questions.length}</strong> · Chạm từ gạch chân để dịch &amp; nghe phát âm (đã tự động lưu).
          </p>
          {unmappedCertification && (
            <p className="text-[11px] font-semibold text-[var(--amber)]">
              Lưu ý: Tạm áp dụng thang điểm không trừ điểm sai (chưa có biểu điểm riêng cho {unmappedCertification}).
            </p>
          )}
        </div>
        {!isResult && (
          <div className="flex items-center gap-2">
            <span className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 font-mono text-xs font-extrabold tabular-nums">
              ⏱ {formatClock(timeLeft)}
            </span>
            <button
              type="button"
              onClick={onTogglePause}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-xs font-bold cursor-pointer"
            >
              {paused ? <Play size={13} /> : <Pause size={13} />}
            </button>
            <button
              type="button"
              onClick={onSubmit}
              className="rounded-lg bg-[var(--primary)] px-4 py-1.5 text-xs font-extrabold text-white cursor-pointer hover:opacity-95"
            >
              Nộp bài →
            </button>
          </div>
        )}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {questions.map((q, idx) => {
          const pick = answers[q.id];
          const cls = isResult
            ? pick === q.correct
              ? 'border-[var(--ok)] bg-[var(--ok-soft)] text-[var(--ok)]'
              : pick
                ? 'border-[var(--bad)] bg-[var(--bad-soft)] text-[var(--bad)]'
                : 'border-[var(--border-strong)] bg-[var(--bg-soft)] text-[var(--muted)]'
            : flagged[q.id]
              ? 'border-[var(--amber)] bg-[var(--amber-soft)] text-[var(--amber)]'
              : pick
                ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                : 'border-[var(--border)] bg-[var(--bg)] text-[var(--muted)]';
          return (
            <a
              key={q.id}
              href={`#q-${q.id}`}
              className={`inline-flex h-7 w-7 items-center justify-center rounded-md border text-xs font-bold ${cls}`}
            >
              {idx + 1}
            </a>
          );
        })}
      </div>
    </div>
  );
}
