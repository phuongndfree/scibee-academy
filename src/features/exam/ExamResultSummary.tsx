import { FileDown, RotateCcw } from 'lucide-react';
import type { ExamAttempt, Question } from '../../types';
import { STRANDS } from '../../data';
import { SCORING_RULES } from '../../domain/scoring';

interface ExamResultSummaryProps {
  attempt: ExamAttempt;
  questions: Question[];
  answers: Record<string, 'A' | 'B' | 'C' | 'D'>;
  filter: 'all' | 'correct' | 'wrong' | 'blank';
  formatClock: (sec: number) => string;
  onFilter: (f: 'all' | 'correct' | 'wrong' | 'blank') => void;
  onOpenReview: () => void;
  onRestart: () => void;
}

export function ExamResultSummary({
  attempt,
  questions,
  answers,
  filter,
  formatClock,
  onFilter,
  onOpenReview,
  onRestart,
}: ExamResultSummaryProps) {
  const cx = 140;
  const cy = 122;
  const rMax = 76;
  const angles = STRANDS.map((_, i) => ((-90 + i * 72) * Math.PI) / 180);
  const poly = (ratio: number) =>
    angles
      .map((a) => `${(cx + rMax * ratio * Math.cos(a)).toFixed(1)},${(cy + rMax * ratio * Math.sin(a)).toFixed(1)}`)
      .join(' ');

  const scores = STRANDS.map((s) => {
    const list = questions.filter((q) => q.strandKey === s.key);
    const ok = list.filter((q) => answers[q.id] === q.correct).length;
    return { strand: s, ok, total: list.length, ratio: list.length ? ok / list.length : 0 };
  });

  const dataPts = angles
    .map((a, i) => {
      const r = Math.max(0.14, scores[i].ratio) * rMax;
      return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="rounded-2xl border-2 border-[var(--primary)] bg-[var(--card)] p-6 space-y-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-4">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--primary)]">
            Kết quả chấm theo {SCORING_RULES[attempt.scoringMode].name}
          </span>
          <h2 className="text-2xl font-black text-[var(--ink)]">
            {attempt.score} / {attempt.maxScore} điểm
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Đúng <strong className="text-[var(--ok)]">{attempt.correctCount}</strong> · Sai{' '}
            <strong className="text-[var(--bad)]">{attempt.wrongCount}</strong> · Bỏ trống{' '}
            <strong>{attempt.blankCount}</strong> · Thời gian {formatClock(attempt.durationSec)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onOpenReview}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-xs font-extrabold text-white cursor-pointer hover:opacity-95"
          >
            <FileDown size={15} /> In Phiếu Câu Làm Sai (A4)
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-xs font-bold text-[var(--ink)] cursor-pointer hover:border-[var(--primary)]"
          >
            <RotateCcw size={14} /> Làm đề khác
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        <div className="flex flex-col items-center">
          <svg viewBox="0 0 280 245" className="w-full max-w-[285px] h-auto" role="img" aria-label="Biểu đồ Radar năng lực 5 trụ cột">
            <polygon points={poly(1)} fill="none" stroke="var(--border-strong)" strokeWidth="1.3" />
            <polygon points={poly(0.8)} fill="none" stroke="var(--amber)" strokeDasharray="4 3" strokeWidth="1.4" />
            <polygon points={poly(0.5)} fill="none" stroke="var(--border)" strokeDasharray="3 3" strokeWidth="1" />
            {angles.map((a, i) => (
              <line key={i} x1={cx} y1={cy} x2={cx + rMax * Math.cos(a)} y2={cy + rMax * Math.sin(a)} stroke="var(--border)" />
            ))}
            <polygon points={dataPts} fill="var(--ok)" fillOpacity="0.25" stroke="var(--ok)" strokeWidth="2.4" />
            {angles.map((a, i) => (
              <text
                key={i}
                x={cx + (rMax + 29) * Math.cos(a)}
                y={cy + (rMax + 22) * Math.sin(a)}
                textAnchor="middle"
                fill="var(--ink)"
                fontSize="12"
                fontWeight="bold"
              >
                {scores[i].strand.label}
              </text>
            ))}
          </svg>
          <div className="flex gap-4 text-[11px] font-semibold text-[var(--muted)]">
            <span className="text-[var(--ok)]">● Hiện tại</span>
            <span className="text-[var(--amber)]">┄ Mục tiêu 80%</span>
          </div>
        </div>

        <div className="space-y-3">
          {scores.map((sc) => {
            const pct = sc.total > 0 ? Math.round(sc.ratio * 100) : 0;
            return (
              <div key={sc.strand.key} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-bold text-[var(--ink)]">
                    {sc.strand.label} ({sc.strand.en})
                  </span>
                  {sc.total === 0 ? (
                    <span className="font-semibold text-[var(--muted)]">Chưa có trong đề</span>
                  ) : (
                    <span className={`font-extrabold ${pct >= 80 ? 'text-[var(--ok)]' : pct >= 50 ? 'text-[var(--amber)]' : 'text-[var(--bad)]'}`}>
                      {sc.ok}/{sc.total} ({pct}%)
                    </span>
                  )}
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full border border-[var(--border)] bg-[var(--bg-soft)]">
                  {sc.total > 0 && (
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${Math.max(4, pct)}%`, background: `var(${sc.strand.colorVar})` }}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap gap-2 pt-2">
        {(
          [
            ['all', `Tất cả (${questions.length})`],
            ['correct', `Đúng (${attempt.correctCount})`],
            ['wrong', `Sai (${attempt.wrongCount})`],
            ['blank', `Bỏ trống (${attempt.blankCount})`],
          ] as const
        ).map(([k, lbl]) => (
          <button
            key={k}
            type="button"
            onClick={() => onFilter(k)}
            className={`rounded-full border px-3 py-1 text-xs font-bold cursor-pointer ${
              filter === k
                ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                : 'border-[var(--border)] bg-[var(--bg)] text-[var(--muted)]'
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>
    </div>
  );
}
