import { useCallback, useEffect, useState } from 'react';
import { loadFamily, onFamilyAuthChange, signOutFamily, type Family, type Student } from '../../lib/accountService';
import { getActiveStudent, isCloudConnected, setActiveStudent } from '../../lib/storage';
import { AccountCard } from './AccountCard';
import { AuthForm } from './AuthForm';
import { ChildrenCard } from './ChildrenCard';
import { PlanCard } from './PlanCard';
import { CARD, SECONDARY } from './ui';

interface FamilyPanelProps {
  onOpenPrivacy: () => void;
  onOpenQr: () => void;
  /** Đổi con đang học: phiếu câu sai và lịch sử phải tính lại. */
  onStudentChange: () => void;
}

type State = { kind: 'loading' } | { kind: 'error'; message: string } | { kind: 'ready'; family: Family | null };

export function FamilyPanel({ onOpenPrivacy, onOpenQr, onStudentChange }: FamilyPanelProps) {
  const [state, setState] = useState<State>({ kind: 'loading' });
  const [activeId, setActiveId] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      const family = await loadFamily();
      setState({ kind: 'ready', family });
    } catch (err) {
      setState({ kind: 'error', message: (err as Error).message });
    }
    setActiveId(getActiveStudent()?.id ?? null);
  }, []);

  useEffect(() => {
    void reload();
    return onFamilyAuthChange(() => void reload());
  }, [reload]);

  // Chạy sau khi đã lưu con đang học, kể cả lúc đăng nhập, đăng xuất hay xóa hồ sơ.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(onStudentChange, [activeId]);

  if (!isCloudConnected()) return <p className={CARD}>Bản web này chưa kết nối máy chủ nên chưa dùng được tài khoản. Bài làm vẫn được lưu trên máy.</p>;
  if (state.kind === 'loading') return <p className={CARD}>Đang tải tài khoản...</p>;
  if (state.kind === 'error') {
    return (
      <div className={CARD}>
        <p role="alert" className="font-semibold text-[var(--bad)]">{state.message}</p>
        <div className="flex gap-2">
          <button type="button" className={SECONDARY} onClick={() => void reload()}>Thử lại</button>
          <button type="button" className={SECONDARY} onClick={() => void signOutFamily()}>Đăng xuất</button>
        </div>
      </div>
    );
  }
  const { family } = state;
  if (!family) return <AuthForm onOpenPrivacy={onOpenPrivacy} />;

  function select(s: Student) {
    setActiveStudent({ id: s.id, householdId: family!.id, name: s.display_name });
    setActiveId(s.id);
  }
  const attempts = family.attempts.filter((a) => a.student_id === activeId);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <ChildrenCard family={family} activeId={activeId} onSelect={select} onChanged={reload} />
      <PlanCard family={family} onOpenQr={onOpenQr} />
      <section className={CARD}>
        <h2 className="text-sm font-extrabold text-[var(--ink)]">Bài làm đã lưu trên tài khoản</h2>
        {attempts.length === 0 ? (
          <p className="text-[var(--muted)]">Chưa có bài nào của con đang chọn.</p>
        ) : (
          <ul className="space-y-1">
            {attempts.slice(0, 10).map((a) => (
              <li key={a.id} className="flex justify-between gap-2">
                <span>
                  {new Date(a.created_at).toLocaleString('vi-VN')} ·{' '}
                  {a.exam_mode.startsWith('set:')
                    ? a.exam_mode.slice(4)
                    : a.exam_mode === 'quick10'
                      ? '10 câu'
                      : '30 câu'}{' '}
                  · {a.scoring_mode.toUpperCase()}
                </span>
                <strong className="font-mono text-[var(--primary)]">{a.score}/{a.max_score}</strong>
              </li>
            ))}
          </ul>
        )}
      </section>
      <AccountCard key={family.id} family={family} onSignOut={() => void signOutFamily()} />
    </div>
  );
}
