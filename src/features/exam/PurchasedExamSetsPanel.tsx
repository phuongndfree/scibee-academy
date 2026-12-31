import { useCallback, useEffect, useMemo, useState } from 'react';
import { BookOpen, Clock, Lock, PlayCircle, Unlock } from 'lucide-react';
import type { SingleGradeFilter } from '../../types';
import {
  extractExamSetGrades,
  formatExamSetGradeLabel,
  SINGLE_GRADE_OPTIONS,
  sortExamSets,
} from '../../domain/scoring';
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
  const [certFilter, setCertFilter] = useState<string>('all');
  const [gradeFilter, setGradeFilter] = useState<SingleGradeFilter>('all');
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

  const sortedSets = useMemo(() => sortExamSets(sets), [sets]);

  const certOptions = useMemo(
    () => Array.from(new Set(sortedSets.map((s) => s.certification))).sort(),
    [sortedSets]
  );

  const gradeSetCounts = useMemo(() => {
    const base = certFilter === 'all' ? sortedSets : sortedSets.filter((s) => s.certification === certFilter);
    const counts: Record<SingleGradeFilter, number> = {
      all: base.length,
      g1: 0,
      g2: 0,
      g3: 0,
      g4: 0,
      g5: 0,
      g6: 0,
      g7: 0,
    };
    for (const s of base) {
      const grades = extractExamSetGrades(s.name, s.gradeFrom, s.gradeTo);
      for (const g of grades) {
        if (g >= 1 && g <= 7) {
          counts[`g${g}` as SingleGradeFilter] += 1;
        }
      }
    }
    return counts;
  }, [sortedSets, certFilter]);

  const visibleSets = useMemo(() => {
    return sortedSets.filter((s) => {
      if (certFilter !== 'all' && s.certification !== certFilter) return false;
      if (gradeFilter !== 'all') {
        const gNum = Number(gradeFilter.slice(1));
        const grades = extractExamSetGrades(s.name, s.gradeFrom, s.gradeTo);
        if (!grades.includes(gNum)) return false;
      }
      return true;
    });
  }, [sortedSets, certFilter, gradeFilter]);

  const freeCount = useMemo(() => sets.filter((s) => s.accessTier === 'free').length, [sets]);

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
            {freeCount > 0 ? `${freeCount} bộ đề miễn phí mở sẵn · Làm ngay không cần đăng nhập` : 'Bộ đề Olympic chính thức'}
          </span>
          <h2 className="text-lg font-black text-[var(--ink)]">Thư viện bộ đề Olympic chính thức</h2>
          <p className="text-xs text-[var(--muted)]">
            {activeStudentName
              ? `Đang chọn hồ sơ con: ${activeStudentName}. Điểm và bài làm sẽ lưu riêng cho con.`
              : 'Chọn trực tiếp bất kỳ bộ đề Miễn phí nào bên dưới để thi thử ngay — hoặc đăng nhập Góc Ba Mẹ để lưu lịch sử dài hạn.'}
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

      {isCloudConnected() && !loading && sets.length > 0 && (
        <div className="space-y-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
          {certOptions.length > 1 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-extrabold text-[var(--ink)] mr-1">Kỳ thi:</span>
              <button
                type="button"
                onClick={() => setCertFilter('all')}
                className={`rounded-lg border px-2.5 py-1 text-xs font-bold cursor-pointer ${
                  certFilter === 'all'
                    ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                    : 'border-[var(--border)] bg-[var(--card)] text-[var(--ink-soft)] hover:border-[var(--primary)]'
                }`}
              >
                Tất cả ({sets.length})
              </button>
              {certOptions.map((c) => {
                const cnt = sets.filter((s) => s.certification === c).length;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCertFilter(c)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-bold cursor-pointer ${
                      certFilter === c
                        ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                        : 'border-[var(--border)] bg-[var(--card)] text-[var(--ink-soft)] hover:border-[var(--primary)]'
                    }`}
                  >
                    {c} ({cnt})
                  </button>
                );
              })}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-extrabold text-[var(--ink)] mr-1">Khối lớp:</span>
            {SINGLE_GRADE_OPTIONS.map((opt) => {
              const count = gradeSetCounts[opt.id];
              const disabled = opt.id !== 'all' && count === 0;
              const active = gradeFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => setGradeFilter(opt.id)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-bold transition ${
                    active
                      ? 'border-[var(--primary)] bg-[var(--primary)] text-white cursor-pointer'
                      : disabled
                        ? 'border-[var(--border)] bg-[var(--bg-soft)] text-[var(--muted)] opacity-50 cursor-not-allowed'
                        : 'border-[var(--border)] bg-[var(--card)] text-[var(--ink-soft)] hover:border-[var(--primary)] cursor-pointer'
                  }`}
                >
                  {opt.label} ({count})
                </button>
              );
            })}
          </div>
        </div>
      )}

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
        <p className="text-xs text-[var(--muted)]">Đang kiểm tra danh sách bộ đề…</p>
      ) : sets.length === 0 ? (
        <p className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 text-xs text-[var(--muted)]">
          Các bộ đề luyện thi chính thức mùa 2027 đang được phát hành theo lộ trình. Ba mẹ có thể cho con luyện ngay kho câu hỏi miễn phí ở phía trên.
        </p>
      ) : visibleSets.length === 0 ? (
        <p className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 text-xs text-[var(--muted)]">
          Chưa có bộ đề khớp bộ lọc hiện tại. Hãy chọn &quot;Tất cả&quot; hoặc khối lớp khác.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {visibleSets.map((s) => {
            const gradeText = formatExamSetGradeLabel(s.name, s.gradeFrom, s.gradeTo);
            const badge = s.accessTier === 'free'
              ? { cls: 'bg-[var(--ok-soft)] text-[var(--ok)]', label: 'Miễn phí', icon: <Unlock size={12} /> }
              : s.unlocked
                ? { cls: 'bg-[var(--ok-soft)] text-[var(--ok)]', label: 'Đã mở khóa', icon: <Unlock size={12} /> }
                : { cls: 'bg-[var(--amber-soft)] text-[var(--amber)]', label: 'Chưa mở khóa', icon: <Lock size={12} /> };
            return (
              <article
                key={s.id}
                className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                    <span className="text-[var(--primary)]">{s.certification} · {gradeText}</span>
                    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 ${badge.cls}`}>
                      {badge.icon} {badge.label}
                    </span>
                  </div>
                  <h3 className="text-sm font-black text-[var(--ink)]">{s.name}</h3>
                  <div className="flex flex-wrap gap-3 text-[11px] text-[var(--muted)]">
                    <span className="inline-flex items-center gap-1"><BookOpen size={12} /> {s.questionCount} câu</span>
                    <span className="inline-flex items-center gap-1"><Clock size={12} /> {s.durationMinutes ?? 60} phút</span>
                  </div>
                </div>
                {s.unlocked || s.accessTier === 'free' ? (
                  <button
                    type="button"
                    disabled={openingId === s.id}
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
