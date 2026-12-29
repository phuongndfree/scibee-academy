import { useState } from 'react';
import { Check, ExternalLink, X } from 'lucide-react';
import type { BugStatus } from '../../domain/admin';
import { updateBugReportCloud, type BugReportRow } from '../../lib/adminService';

interface AdminBugReportsTabProps {
  bugs: BugReportRow[];
  onRefresh: () => void;
  onJumpToQuestion: (questionId: string) => void;
  onToast: (msg: string) => void;
}

const STARS_BY_CAT: Record<string, number> = {
  answer: 30,
  diagram: 20,
  typo: 10,
  other: 10,
};

export function AdminBugReportsTab({ bugs, onRefresh, onJumpToQuestion, onToast }: AdminBugReportsTabProps) {
  const [filter, setFilter] = useState<'all' | BugStatus>('open');
  const [busyId, setBusyId] = useState<string | null>(null);

  const visible = bugs.filter((b) => filter === 'all' || b.status === filter);

  async function decide(bug: BugReportRow, status: BugStatus) {
    setBusyId(bug.id);
    const stars = STARS_BY_CAT[bug.category] ?? 10;
    const res = await updateBugReportCloud(bug.id, status, stars);
    setBusyId(null);
    if (res.error) return onToast(`Lỗi cập nhật báo lỗi: ${res.error}`);
    onToast(status === 'verified' ? `✓ Đã xác nhận & cộng +${stars} ★.` : 'Đã từ chối báo lỗi (0 ★).');
    onRefresh();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
        {(['open', 'verified', 'rejected', 'all'] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setFilter(s)}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
              filter === s ? 'bg-[var(--primary)] text-white' : 'bg-[var(--bg)] text-[var(--muted)]'
            }`}
          >
            {s === 'open' ? 'Đang mở' : s === 'verified' ? 'Đã xác nhận' : s === 'rejected' ? 'Đã từ chối' : 'Tất cả'} (
            {s === 'all' ? bugs.length : bugs.filter((b) => b.status === s).length})
          </button>
        ))}
      </div>

      <div className="space-y-2.5">
        {visible.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 text-center text-xs text-[var(--muted)]">
            Không có phiếu báo lỗi nào trong mục này.
          </div>
        ) : (
          visible.map((bug) => (
            <div key={bug.id} className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 text-xs">
              <div className="space-y-1 flex-1 min-w-[240px]">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-mono font-black text-[var(--ink)]">{bug.question_id}</span>
                  <span className="rounded bg-blue-500/10 px-1.5 py-0.5 text-[10px] font-bold text-blue-700">{bug.category}</span>
                  <span className="text-[10px] text-[var(--muted)]">{bug.created_at.slice(0, 16).replace('T', ' ')}</span>
                  <span className="rounded-full bg-slate-500/10 px-2 py-0.5 text-[10px] font-bold">{bug.status} · {bug.stars_awarded} ★</span>
                </div>
                <p className="text-[var(--ink-soft)]">{bug.note}</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => onJumpToQuestion(bug.question_id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-[11px] font-bold cursor-pointer"
                >
                  <ExternalLink size={12} /> Mở câu hỏi
                </button>
                <button
                  type="button"
                  disabled={busyId === bug.id}
                  onClick={() => decide(bug, 'verified')}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-bold text-white cursor-pointer disabled:opacity-50"
                >
                  <Check size={12} /> Duyệt (+{STARS_BY_CAT[bug.category] ?? 10} ★)
                </button>
                <button
                  type="button"
                  disabled={busyId === bug.id}
                  onClick={() => decide(bug, 'rejected')}
                  className="inline-flex items-center gap-1 rounded-lg bg-red-600/15 px-2.5 py-1.5 text-[11px] font-bold text-red-700 cursor-pointer disabled:opacity-50"
                >
                  <X size={12} /> Từ chối
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
