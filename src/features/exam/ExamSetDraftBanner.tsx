import type { ExamSetDraft } from '../../lib/storage';

interface ExamSetDraftBannerProps {
  draft: ExamSetDraft;
  loading: boolean;
  error: string;
  onResume: () => void;
  onDiscard: () => void;
}

export function ExamSetDraftBanner({
  draft,
  loading,
  error,
  onResume,
  onDiscard,
}: ExamSetDraftBannerProps) {
  const answeredCount = Object.keys(draft.answers ?? {}).length;

  return (
    <div className="rounded-xl border border-[var(--amber)] bg-[var(--amber-soft)] p-3.5 text-xs space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="font-bold text-[var(--amber)]">
          Đang có bộ đề làm dở: {draft.certification} · {draft.examSetName} ({answeredCount} câu đã chọn).
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={loading}
            onClick={onResume}
            className="rounded-lg bg-[var(--amber)] px-3 py-1.5 font-extrabold text-white cursor-pointer disabled:opacity-60"
          >
            {loading ? 'Đang tải đề...' : 'Làm tiếp bộ đề'}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onDiscard}
            className="rounded-lg border border-[var(--amber)] px-3 py-1.5 font-bold text-[var(--amber)] cursor-pointer disabled:opacity-60"
          >
            Xóa nháp
          </button>
        </div>
      </div>
      {error && (
        <p className="font-semibold text-[var(--bad)]">{error}</p>
      )}
    </div>
  );
}
