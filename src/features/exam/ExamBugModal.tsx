import { X } from 'lucide-react';
import type { Question } from '../../types';

interface ExamBugModalProps {
  question: Question | null;
  category: 'answer' | 'typo' | 'diagram' | 'other';
  note: string;
  onCategoryChange: (cat: 'answer' | 'typo' | 'diagram' | 'other') => void;
  onNoteChange: (note: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}

export function ExamBugModal({
  question,
  category,
  note,
  onCategoryChange,
  onNoteChange,
  onSubmit,
  onClose,
}: ExamBugModalProps) {
  if (!question) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <form onSubmit={onSubmit} className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-3.5 shadow-2xl">
        <div className="flex items-start justify-between">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--amber)]">🕵️ Thám tử Khoa học</span>
            <h3 className="text-base font-extrabold text-[var(--ink)]">Báo lỗi câu {question.id.toUpperCase()}</h3>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1 text-[var(--muted)] cursor-pointer" aria-label="Đóng">
            <X size={16} />
          </button>
        </div>
        <select
          value={category}
          onChange={(e) => onCategoryChange(e.target.value as 'answer' | 'typo' | 'diagram' | 'other')}
          className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--ink)]"
        >
          <option value="answer">Sai đáp án / giải thích khoa học (+30 ★)</option>
          <option value="diagram">Hình vẽ minh họa khó nhìn / lỗi (+20 ★)</option>
          <option value="typo">Lỗi chính tả / dịch thuật (+10 ★)</option>
          <option value="other">Góp ý khác (+10 ★)</option>
        </select>
        <textarea
          required
          rows={3}
          placeholder="Mô tả ngắn chỗ cần sửa để thầy cô kiểm tra nhanh nhất..."
          value={note}
          onChange={(e) => onNoteChange(e.target.value)}
          className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--ink)]"
        />
        <button type="submit" className="w-full rounded-xl bg-[var(--primary)] py-2.5 text-xs font-extrabold text-white cursor-pointer">
          Gửi báo lỗi &amp; Nhận sao thưởng
        </button>
      </form>
    </div>
  );
}
