import type { ExamGradeBand, ExamMode, ScoringMode, StrandKey } from '../../types';
import { SCORING_RULES } from '../../domain/scoring';
import { STRANDS } from '../../data';

interface ExamSetupProps {
  examMode: ExamMode;
  scoringMode: ScoringMode;
  strandFilter: StrandKey;
  gradeBand: ExamGradeBand;
  gradeCounts: Record<ExamGradeBand, number>;
  totalQuestions: number;
  hasDraft: boolean;
  onSelectMode: (mode: ExamMode) => void;
  onSelectScoring: (mode: ScoringMode) => void;
  onSelectStrand: (strand: StrandKey) => void;
  onSelectGradeBand: (band: ExamGradeBand) => void;
  onResumeDraft: () => void;
  onDiscardDraft: () => void;
  onStart: () => void;
  onOpenDiagnostic?: () => void;
}

const GRADE_BAND_PILLS: { id: ExamGradeBand; label: string }[] = [
  { id: 'g2-3', label: 'Khối 2–3' },
  { id: 'g4-5', label: 'Khối 4–5' },
  { id: 'g6-7', label: 'Khối 6–7' },
  { id: 'all', label: 'Tất cả' },
];

export function ExamSetup({
  examMode,
  scoringMode,
  strandFilter,
  gradeBand,
  gradeCounts,
  totalQuestions,
  hasDraft,
  onSelectMode,
  onSelectScoring,
  onSelectStrand,
  onSelectGradeBand,
  onResumeDraft,
  onDiscardDraft,
  onStart,
  onOpenDiagnostic,
}: ExamSetupProps) {
  const poolCount = gradeCounts[gradeBand] > 0 ? gradeCounts[gradeBand] : totalQuestions;
  const fullExamCount = Math.min(30, poolCount);

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 sm:p-8 space-y-5">
        <div className="space-y-1.5">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--primary)]">
            Thi thử &amp; Bài tập chuyên đề miễn phí · Làm ngay không cần đăng nhập
          </span>
          <h1 className="text-2xl font-black text-[var(--ink)]">Chọn cấu trúc đề &amp; luật chấm điểm</h1>
          <p className="text-xs sm:text-sm text-[var(--muted)]">
            Kho công khai hiện có <strong>{totalQuestions}</strong> câu hỏi đã duyệt miễn phí đủ 5 trụ cột (Vật lý, Sinh học, Hóa học, Trái đất, Thiên văn), kèm từ điển chuyên ngành chạm-dịch phát âm.
          </p>
          {onOpenDiagnostic && (
            <button
              type="button"
              onClick={onOpenDiagnostic}
              className="mt-1 inline-flex items-center gap-1.5 rounded-lg border border-[var(--amber)] bg-[var(--amber-soft)] px-3 py-1.5 text-xs font-extrabold text-[var(--amber)] hover:opacity-90 cursor-pointer"
            >
              Chưa biết chọn kỳ thi hay khối nào? Làm Test nhanh 5 phút (6 câu) →
            </button>
          )}
        </div>

        {/* Grade Band Filter */}
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
          <span className="text-xs font-extrabold text-[var(--ink)] mr-1">Chọn khối lớp:</span>
          {GRADE_BAND_PILLS.map((band) => {
            const count = gradeCounts[band.id];
            const disabled = band.id !== 'all' && count === 0;
            const active = gradeBand === band.id;
            return (
              <button
                key={band.id}
                type="button"
                disabled={disabled}
                onClick={() => onSelectGradeBand(band.id)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                  active
                    ? 'border-[var(--primary)] bg-[var(--primary)] text-white cursor-pointer'
                    : disabled
                      ? 'border-[var(--border)] bg-[var(--bg-soft)] text-[var(--muted)] opacity-50 cursor-not-allowed'
                      : 'border-[var(--border)] bg-[var(--card)] text-[var(--ink-soft)] hover:border-[var(--primary)] cursor-pointer'
                }`}
              >
                {band.label} ({count})
              </button>
            );
          })}
        </div>

        {hasDraft && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--amber)] bg-[var(--amber-soft)] p-3.5 text-xs">
            <span className="font-bold text-[var(--amber)]">Bạn đang có 1 bài làm dở đã được tự động lưu.</span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onResumeDraft}
                className="rounded-lg bg-[var(--amber)] px-3 py-1.5 font-extrabold text-white cursor-pointer"
              >
                Làm tiếp bài dở
              </button>
              <button
                type="button"
                onClick={onDiscardDraft}
                className="rounded-lg border border-[var(--amber)] px-3 py-1.5 font-bold text-[var(--amber)] cursor-pointer"
              >
                Xóa nháp
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
            <h2 className="text-sm font-extrabold text-[var(--ink)]">1. Chọn độ dài đề thi / bài tập</h2>
            <button
              type="button"
              onClick={() => onSelectMode('quick10')}
              className={`w-full rounded-xl border p-3 text-left transition cursor-pointer ${
                examMode === 'quick10'
                  ? 'border-[var(--primary)] bg-[var(--primary-soft)] ring-1 ring-[var(--primary)]'
                  : 'border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)]'
              }`}
            >
              <div className="text-sm font-extrabold text-[var(--ink)]">Đề chẩn đoán nhanh (10 câu · 15 phút)</div>
              <div className="text-xs text-[var(--muted)] mt-0.5">2 câu mỗi trụ cột — hoàn hảo để học thử &amp; vẽ Radar 5 mảng.</div>
            </button>
            <button
              type="button"
              onClick={() => onSelectMode('full30')}
              className={`w-full rounded-xl border p-3 text-left transition cursor-pointer ${
                examMode === 'full30'
                  ? 'border-[var(--primary)] bg-[var(--primary-soft)] ring-1 ring-[var(--primary)]'
                  : 'border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)]'
              }`}
            >
              <div className="text-sm font-extrabold text-[var(--ink)]">
                Đề chuẩn kỳ thi ({fullExamCount} câu · 60 phút)
              </div>
              <div className="text-xs text-[var(--muted)] mt-0.5">Cân bằng 5 trụ cột (tối đa 30 câu/đề), đầy đủ hình vẽ &amp; giải thích từng đáp án nhiễu.</div>
            </button>
            <button
              type="button"
              onClick={() => onSelectMode('strand_practice')}
              className={`w-full rounded-xl border p-3 text-left transition cursor-pointer ${
                examMode === 'strand_practice'
                  ? 'border-[var(--primary)] bg-[var(--primary-soft)] ring-1 ring-[var(--primary)]'
                  : 'border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)]'
              }`}
            >
              <div className="text-sm font-extrabold text-[var(--ink)]">Luyện tập theo từng Trụ cột (tối đa 10 câu · 12 phút)</div>
              <div className="text-xs text-[var(--muted)] mt-0.5">Tập trung sâu 1 mảng khoa học trong 12 phút.</div>
            </button>

            {examMode === 'strand_practice' && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {STRANDS.map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => onSelectStrand(s.key)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold cursor-pointer ${
                      strandFilter === s.key
                        ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                        : 'border-[var(--border)] bg-[var(--card)] text-[var(--ink-soft)] hover:border-[var(--primary)]'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
            <h2 className="text-sm font-extrabold text-[var(--ink)]">2. Chọn luật chấm điểm thực tế (4 kỳ thi)</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(['iksc', 'vanda', 'hkiso', 'pimso'] as ScoringMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => onSelectScoring(m)}
                  className={`rounded-xl border p-3 text-left transition cursor-pointer ${
                    scoringMode === m
                      ? 'border-[var(--primary)] bg-[var(--primary-soft)] ring-1 ring-[var(--primary)]'
                      : 'border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)]'
                  }`}
                >
                  <div className="text-xs font-extrabold text-[var(--ink)]">{SCORING_RULES[m].name}</div>
                  <div className="text-[11px] font-semibold text-[var(--primary)] mt-0.5">{SCORING_RULES[m].badge}</div>
                </button>
              ))}
            </div>
            <p className="text-[11px] text-[var(--muted)]">
              * Có sẵn nút <strong>“Bỏ chọn”</strong> trên từng câu để học sinh không mất điểm oan trên đề có trừ điểm sai (IKSC, HKISO, PIMSO).
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onStart}
          className="w-full sm:w-auto rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-3.5 text-sm font-extrabold text-white shadow-md hover:opacity-95 cursor-pointer"
        >
          Bắt đầu làm bài ngay →
        </button>
      </div>
    </div>
  );
}
