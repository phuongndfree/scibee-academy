import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Layers } from 'lucide-react';
import {
  computeSetInventoryMetrics,
  summarizeInventoryByCertification,
  type ExamSetInventoryRow,
} from '../../domain/examSetInventory';
import { MISSING_REASON_META, normalizeMissingReason } from '../../domain/qaAudit';

interface AdminExamSetInventoryPanelProps {
  rows: ExamSetInventoryRow[];
  activeExamSetId: string;
  onSelectExamSet: (examSetId: string) => void;
}

function formatReasons(breakdown: Record<string, number>): string {
  const entries = Object.entries(breakdown).filter(([, count]) => count > 0);
  if (entries.length === 0) return '—';
  return entries
    .map(([key, count]) => {
      const normalized = normalizeMissingReason(key);
      const label = normalized ? MISSING_REASON_META[normalized].shortLabel : key;
      return `${label}: ${count}`;
    })
    .join(' · ');
}

export function AdminExamSetInventoryPanel({
  rows,
  activeExamSetId,
  onSelectExamSet,
}: AdminExamSetInventoryPanelProps) {
  const [expanded, setExpanded] = useState(true);
  const summaries = useMemo(() => summarizeInventoryByCertification(rows), [rows]);
  const sortedRows = useMemo(() => {
    return rows
      .map((row, index) => ({ row, index, m: computeSetInventoryMetrics(row) }))
      .sort((a, b) => {
        const aPending = a.row.total_questions - a.row.approved_count;
        const bPending = b.row.total_questions - b.row.approved_count;
        const aNeedsAction = aPending > 0 || a.m.missingCount > 0 ? 0 : 1;
        const bNeedsAction = bPending > 0 || b.m.missingCount > 0 ? 0 : 1;
        if (aNeedsAction !== bNeedsAction) return aNeedsAction - bNeedsAction;
        if (aPending !== bPending) return bPending - aPending;
        if (a.m.missingCount !== b.m.missingCount) return b.m.missingCount - a.m.missingCount;
        return a.index - b.index;
      })
      .map((item) => item.row);
  }, [rows]);

  if (rows.length === 0) return null;

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 space-y-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-sm font-black text-[var(--ink)]">
            <Layers size={15} className="text-[var(--primary)]" />
            Kho Bộ Đề ({rows.length} bộ) — Đề gốc vs Phục dựng
          </span>
          <div className="flex flex-wrap gap-1.5">
            {summaries.map((s) => (
              <span
                key={s.certificationId}
                className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--ink-soft)]"
              >
                {s.certification}: {s.setCount} bộ · {s.totalQuestions}/{s.expectedTotal} câu
                {s.missingSlots > 0 ? ` (thiếu ${s.missingSlots})` : ' ✓'}
              </span>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 font-bold text-[var(--muted)] cursor-pointer"
        >
          {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          {expanded ? 'Thu gọn' : 'Mở bảng'}
        </button>
      </div>

      {expanded && (
        <div className="max-h-72 overflow-y-auto overflow-x-auto">
          <table className="w-full min-w-[740px] border-collapse text-left text-[11px]">
            <thead className="sticky top-0 z-10 bg-[var(--card)]">
              <tr className="border-b border-[var(--border)] text-[var(--muted)]">
                <th className="py-1.5 pr-2 font-bold">Hệ thống</th>
                <th className="py-1.5 pr-2 font-bold">Khối</th>
                <th className="py-1.5 pr-2 font-bold">Bộ đề (không cam kết 100% gốc)</th>
                <th className="py-1.5 pr-2 font-bold text-center">Hiện có / Chuẩn</th>
                <th className="py-1.5 pr-2 font-bold text-center">Đề gốc</th>
                <th className="py-1.5 pr-2 font-bold">Phục dựng &amp; Lý do khuyết</th>
                <th className="py-1.5 pr-2 font-bold text-center">Đã duyệt</th>
                <th className="py-1.5 text-right font-bold">Lọc</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]/60">
              {sortedRows.map((row) => {
                const m = computeSetInventoryMetrics(row);
                const pendingCount = Math.max(0, row.total_questions - row.approved_count);
                const isActive = activeExamSetId === row.id;
                return (
                  <tr
                    key={row.id}
                    className={isActive ? 'bg-[var(--primary-soft)]/50' : 'hover:bg-[var(--bg)]/60'}
                  >
                    <td className="py-2 pr-2 font-extrabold text-[var(--ink)]">{row.certification}</td>
                    <td className="py-2 pr-2 whitespace-nowrap text-[var(--ink-soft)]">
                      Lớp {row.grade_from}–{row.grade_to}
                    </td>
                    <td className="py-2 pr-2 font-semibold text-[var(--ink)]">{row.name}</td>
                    <td className="py-2 pr-2 text-center whitespace-nowrap">
                      <span
                        className={`rounded-full px-2 py-0.5 font-bold ${
                          m.isComplete
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                        }`}
                      >
                        {m.total}/{m.expected || '?'}
                        {m.missingCount > 0 ? ` (thiếu ${m.missingCount})` : ' ✓'}
                      </span>
                    </td>
                    <td className="py-2 pr-2 text-center whitespace-nowrap font-bold text-sky-700 dark:text-sky-300">
                      {row.past_paper_count} ({m.pastPaperPct}%)
                    </td>
                    <td className="py-2 pr-2 text-[var(--ink-soft)]">
                      <span className="font-bold text-amber-700 dark:text-amber-300">
                        {row.reconstructed_count} ({m.reconstructedPct}%)
                      </span>
                      {row.reconstructed_count > 0 && (
                        <span className="ml-1.5 text-[10px] text-[var(--muted)]">
                          [{formatReasons(row.reason_breakdown)}]
                        </span>
                      )}
                    </td>
                    <td className="py-2 pr-2 text-center whitespace-nowrap">
                      <div className="inline-flex flex-col items-center gap-0.5">
                        <span>{row.approved_count}/{row.total_questions}</span>
                        {pendingCount > 0 && (
                          <span className="rounded-full bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 dark:text-amber-200">
                            ⏳ {pendingCount} chờ duyệt
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-2 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onSelectExamSet(isActive ? 'all' : row.id)}
                        className={`rounded-lg border px-2.5 py-1 text-[10px] font-bold cursor-pointer ${
                          isActive
                            ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                            : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--primary)]'
                        }`}
                      >
                        {isActive ? 'Đang lọc' : 'Xem câu'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
