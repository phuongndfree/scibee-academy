import type { BugReport, ExamAttempt } from '../../types';

interface ParentHistoryTabProps {
  attempts: ExamAttempt[];
  bugs: BugReport[];
}

function formatAttemptLabel(attempt: ExamAttempt): string {
  if (attempt.examSetName) {
    return `${attempt.examSetName} (${attempt.questionIds.length} câu)`;
  }
  if (attempt.examMode === 'quick10') {
    return '10 câu';
  }
  if (attempt.examMode === 'strand_practice') {
    return `Chuyên đề (${attempt.questionIds.length} câu)`;
  }
  return `${attempt.questionIds.length} câu`;
}

export function ParentHistoryTab({ attempts, bugs }: ParentHistoryTabProps) {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-3">
        <h2 className="text-sm font-extrabold text-[var(--ink)]">Lịch sử làm bài gần đây ({attempts.length})</h2>
        {attempts.length === 0 ? (
          <p className="text-xs text-[var(--muted)]">Chưa có bài làm nào được lưu.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[520px]">
              <thead className="border-b border-[var(--border)] text-[var(--muted)]">
                <tr>
                  <th className="py-2 pr-3">Thời gian</th>
                  <th className="py-2 pr-3">Đề / Luật</th>
                  <th className="py-2 pr-3">Điểm</th>
                  <th className="py-2">Đúng / Sai / Trống</th>
                </tr>
              </thead>
              <tbody>
                {attempts.map((a) => (
                  <tr key={a.id} className="border-b border-[var(--border)]">
                    <td className="py-2 pr-3">{new Date(a.createdAt).toLocaleString('vi-VN')}</td>
                    <td className="py-2 pr-3 font-semibold">{formatAttemptLabel(a)} · {a.scoringMode.toUpperCase()}</td>
                    <td className="py-2 pr-3 font-mono font-bold text-[var(--primary)]">{a.score}/{a.maxScore}</td>
                    <td className="py-2">{a.correctCount} / {a.wrongCount} / {a.blankCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-2">
        <h2 className="text-sm font-extrabold text-[var(--ink)]">🕵️ Báo cáo “Thám tử báo lỗi” ({bugs.length})</h2>
        {bugs.length === 0 ? (
          <p className="text-xs text-[var(--muted)]">Chưa có báo lỗi nào được gửi.</p>
        ) : (
          bugs.map((b) => (
            <div key={b.id} className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3 text-xs flex justify-between gap-2">
              <div>
                <strong>{b.questionId.toUpperCase()}</strong> ({b.category}): {b.note}
              </div>
              <span className="font-bold text-[var(--amber)] shrink-0">Chờ duyệt</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
