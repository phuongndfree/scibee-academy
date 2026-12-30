import { useCallback, useEffect, useState } from 'react';
import { BookOpen, Clock, Lock, PlayCircle, Unlock } from 'lucide-react';
import { onFamilyAuthChange } from '../../lib/accountService';
import { fetchExamSetContent, fetchExamSets, type ExamSetPayload, type ExamSetSummary } from '../../lib/examSetsService';
import { getActiveStudent, isCloudConnected } from '../../lib/storage';

interface PurchasedExamSetsPanelProps {
  onStartSet: (meta: ExamSetSummary, payload: ExamSetPayload) => void;
  onOpenParent: () => void;
  onOpenQr: () => void;
}

export function PurchasedExamSetsPanel({ onStartSet, onOpenParent, onOpenQr }: PurchasedExamSetsPanelProps) {
  const [sets, setSets] = useState<ExamSetSummary[]>([]);
  const [loading, setLoading] = useState<boolean>(() => isCloudConnected());
  const [error, setError] = useState('');
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [activeStudentName, setActiveStudentName] = useState<string | null>(() => getActiveStudent()?.name ?? null);

  const load = useCallback(async () => {
    setActiveStudentName(getActiveStudent()?.name ?? null);
    if (!isCloudConnected()) {
      setSets([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const res = await fetchExamSets();
    setSets(res.sets);
    setError(res.error ?? '');
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
    return onFamilyAuthChange(() => void load());
  }, [load]);

  async function handleOpenSet(set: ExamSetSummary) {
    if (openingId) return;
    setOpeningId(set.id);
    setError('');
    const res = await fetchExamSetContent(set.id);
    setOpeningId(null);
    if (!res.data) {
      setError(res.error ?? 'Không mở được bộ đề này.');
      return;
    }
    onStartSet(set, res.data);
  }

  return (
    <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--primary)]">
            Bộ đề đã mua &amp; Đề mở theo gói học
          </span>
          <h2 className="text-lg font-black text-[var(--ink)]">Thư viện bộ đề chính thức</h2>
          <p className="text-xs text-[var(--muted)]">
            {activeStudentName
              ? `Đang chọn hồ sơ con: ${activeStudentName}. Điểm và bài làm sẽ lưu riêng cho con.`
              : 'Đăng nhập tài khoản gia đình trong Góc Ba Mẹ để mở các bộ đề thuộc gói đã kích hoạt.'}
          </p>
        </div>
        {!activeStudentName && isCloudConnected() && (
          <button
            type="button"
            onClick={onOpenParent}
            className="rounded-lg border border-[var(--primary)] bg-[var(--primary-soft)] px-3 py-1.5 text-xs font-bold text-[var(--primary)] cursor-pointer hover:opacity-90"
          >
            Đăng nhập / Chọn hồ sơ con
          </button>
        )}
      </div>

      {error && (
        <p role="alert" className="rounded-xl border border-[var(--bad)] bg-[var(--bad-soft)] px-3 py-2 text-xs font-semibold text-[var(--bad)]">
          {error}
        </p>
      )}

      {!isCloudConnected() ? (
        <p className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 text-xs text-[var(--muted)]">
          Bản web hiện chạy ngoại tuyến (chưa kết nối Supabase). Bạn vẫn có thể làm đầy đủ đề thi thử miễn phí phía trên.
        </p>
      ) : loading ? (
        <p className="text-xs text-[var(--muted)]">Đang kiểm tra bộ đề đã mở khóa…</p>
      ) : sets.length === 0 ? (
        <p className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 text-xs text-[var(--muted)]">
          Hiện chưa có bộ đề chính thức nào được mở trên hệ thống. Khi admin phát hành bộ đề, danh sách sẽ tự hiện tại đây.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {sets.map((s) => {
            const gradeText = s.gradeFrom === s.gradeTo ? `Lớp ${s.gradeFrom}` : `Lớp ${s.gradeFrom}–${s.gradeTo}`;
            const badge = s.accessTier === 'free'
              ? { cls: 'bg-[var(--ok-soft)] text-[var(--ok)]', label: 'Miễn phí', icon: <Unlock size={12} /> }
              : s.unlocked
                ? { cls: 'bg-[var(--ok-soft)] text-[var(--ok)]', label: 'Đã mở khóa', icon: <Unlock size={12} /> }
                : { cls: 'bg-[var(--amber-soft)] text-[var(--amber)]', label: 'Chưa mở khóa', icon: <Lock size={12} /> };
            return (
              <article
                key={s.id}
                className={`rounded-xl border p-4 space-y-3 flex flex-col justify-between ${
                  s.unlocked ? 'border-[var(--primary)] bg-[var(--bg)]' : 'border-[var(--border)] bg-[var(--bg)]'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">
                    <span className="text-[var(--primary)]">{s.certification} · {gradeText}</span>
                    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 ${badge.cls}`}>
                      {badge.icon} {badge.label}
                    </span>
                  </div>
                  <h3 className="text-sm font-extrabold text-[var(--ink)]">{s.name}</h3>
                  <div className="flex flex-wrap gap-3 text-[11px] text-[var(--muted)]">
                    <span className="inline-flex items-center gap-1"><BookOpen size={12} /> {s.questionCount} câu</span>
                    <span className="inline-flex items-center gap-1"><Clock size={12} /> {s.durationMinutes ?? 60} phút</span>
                  </div>
                </div>

                {s.unlocked ? (
                  <button
                    type="button"
                    disabled={openingId !== null}
                    onClick={() => void handleOpenSet(s)}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--primary)] py-2 text-xs font-extrabold text-white cursor-pointer hover:opacity-95 disabled:opacity-60"
                  >
                    <PlayCircle size={14} /> {openingId === s.id ? 'Đang tải đề…' : 'Vào làm bộ đề →'}
                  </button>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={onOpenParent}
                      className="flex-1 rounded-lg border border-[var(--border-strong)] bg-[var(--card)] py-2 text-xs font-bold text-[var(--ink)] cursor-pointer hover:border-[var(--primary)]"
                    >
                      Đăng nhập tài khoản
                    </button>
                    <button
                      type="button"
                      onClick={onOpenQr}
                      className="flex-1 rounded-lg bg-[var(--amber)] py-2 text-xs font-extrabold text-white cursor-pointer hover:opacity-95"
                    >
                      Mở khóa gói học
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
