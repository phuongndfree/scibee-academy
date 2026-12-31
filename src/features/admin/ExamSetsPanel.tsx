import { useState } from 'react';
import { gradeLabel, parseQuestionIds } from '../../domain/household';
import { assignQuestions, createExamSet, createLevel, setExamSetOpen, type PackageCatalog } from '../../lib/packagesService';
import { CARD, INPUT, SECONDARY } from '../auth/ui';

interface ExamSetsPanelProps {
  catalog: PackageCatalog;
  onChanged: () => Promise<void>;
  onInspectExamSet?: (examSetId: string) => void;
  onToast: (msg: string) => void;
}

export function ExamSetsPanel({ catalog, onChanged, onInspectExamSet, onToast }: ExamSetsPanelProps) {
  const [level, setLevel] = useState({ cert: catalog.certifications[0]?.id ?? '', from: 4, to: 5 });
  const [set, setSet] = useState({ levelId: '', name: '', tier: 'paid' as 'free' | 'paid' });
  const [assign, setAssign] = useState({ ids: '', setId: '' });
  const [error, setError] = useState('');

  async function run(action: Promise<{ error?: string }>, done: string) {
    const res = await action;
    setError(res.error ?? '');
    if (res.error) return false;
    onToast(done);
    await onChanged();
    return true;
  }

  async function submitAssign(e: React.FormEvent) {
    e.preventDefault();
    const ids = parseQuestionIds(assign.ids);
    if (ids.length === 0) return;
    const res = await assignQuestions(ids, assign.setId || null);
    const missing = res.missing ?? [];
    setError(res.error ?? (missing.length ? `Không tìm thấy câu: ${missing.join(', ')}` : ''));
    if (res.error) return;
    onToast(`Đã xếp ${ids.length - missing.length} câu`);
    setAssign({ ...assign, ids: missing.join(', ') });
    await onChanged();
  }

  const grades = Array.from({ length: 12 }, (_, i) => i + 1);
  return (
    <div className="space-y-4">
      {error && <p role="alert" className={`${CARD} font-semibold text-[var(--bad)]`}>{error}</p>}
      <section className={CARD}>
        <h2 className="text-sm font-extrabold text-[var(--ink)]">Khối thi và bộ đề</h2>
        {catalog.levels.length === 0 && <p className="text-[var(--muted)]">Chưa có khối thi nào.</p>}
        {catalog.levels.map((l) => (
          <div key={l.id} className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 space-y-2">
            <strong className="text-sm text-[var(--ink)]">{l.certifications?.name} {gradeLabel(l.grade_from, l.grade_to)}</strong>
            {catalog.sets.filter((s) => s.level_id === l.id).map((s) => {
              const approved = s.questions.filter((q) => q.qa_status === 'approved').length;
              return (
                <div key={s.id} className="flex flex-wrap items-center justify-between gap-2">
                  <span>{s.name} · {s.access_tier === 'free' ? 'Miễn phí' : 'Trả phí'} · {approved}/{s.questions.length} câu đã duyệt · <strong>{s.is_open ? 'Đang mở' : 'Đang đóng'}</strong></span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {onInspectExamSet && (
                      <button type="button" className={SECONDARY} onClick={() => onInspectExamSet(s.id)}>
                        Xem / Duyệt câu →
                      </button>
                    )}
                    <button type="button" className={SECONDARY} onClick={() => void run(setExamSetOpen(s.id, !s.is_open), s.is_open ? `Đã đóng ${s.name}` : `Đã mở ${s.name}`)}>
                      {s.is_open ? 'Đóng bộ đề' : 'Mở cho học sinh'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <form className={CARD} onSubmit={(e) => { e.preventDefault(); void run(createLevel(level.cert, level.from, level.to), 'Đã thêm khối thi'); }}>
          <h3 className="font-extrabold text-[var(--ink)]">Thêm khối thi</h3>
          <label className="block font-bold">Kỳ thi
            <select className={INPUT} value={level.cert} onChange={(e) => setLevel({ ...level, cert: e.target.value })}>
              {catalog.certifications.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="font-bold">Từ lớp
              <select className={INPUT} value={level.from} onChange={(e) => setLevel({ ...level, from: Number(e.target.value), to: Math.max(level.to, Number(e.target.value)) })}>
                {grades.map((g) => <option key={g}>{g}</option>)}
              </select>
            </label>
            <label className="font-bold">Đến lớp
              <select className={INPUT} value={level.to} onChange={(e) => setLevel({ ...level, to: Number(e.target.value), from: Math.min(level.from, Number(e.target.value)) })}>
                {grades.map((g) => <option key={g}>{g}</option>)}
              </select>
            </label>
          </div>
          <button type="submit" className={SECONDARY}>Thêm khối thi</button>
        </form>

        <form className={CARD} onSubmit={(e) => { e.preventDefault(); void run(createExamSet(set.levelId, set.name, set.tier), 'Đã thêm bộ đề').then((ok) => { if (ok) setSet({ ...set, name: '' }); }); }}>
          <h3 className="font-extrabold text-[var(--ink)]">Thêm bộ đề</h3>
          <label className="block font-bold">Khối thi của bộ đề
            <select className={INPUT} required value={set.levelId} onChange={(e) => setSet({ ...set, levelId: e.target.value })}>
              <option value="">Chọn khối thi</option>
              {catalog.levels.map((l) => <option key={l.id} value={l.id}>{l.certifications?.name} {gradeLabel(l.grade_from, l.grade_to)}</option>)}
            </select>
          </label>
          <label className="block font-bold">Tên bộ đề
            <input className={INPUT} required maxLength={120} value={set.name} onChange={(e) => setSet({ ...set, name: e.target.value })} />
          </label>
          <label className="block font-bold">Mức phí
            <select className={INPUT} value={set.tier} onChange={(e) => setSet({ ...set, tier: e.target.value as 'free' | 'paid' })}>
              <option value="paid">Trả phí</option>
              <option value="free">Miễn phí</option>
            </select>
          </label>
          <button type="submit" className={SECONDARY}>Thêm bộ đề</button>
        </form>

        <form className={CARD} onSubmit={submitAssign}>
          <h3 className="font-extrabold text-[var(--ink)]">Xếp câu hỏi</h3>
          <label className="block font-bold">Mã câu hỏi
            <textarea className={INPUT} rows={3} required placeholder="phy-1, phy-2, bio-1" value={assign.ids} onChange={(e) => setAssign({ ...assign, ids: e.target.value })} />
          </label>
          <label className="block font-bold">Xếp vào
            <select className={INPUT} value={assign.setId} onChange={(e) => setAssign({ ...assign, setId: e.target.value })}>
              <option value="">Gỡ khỏi bộ đề</option>
              {catalog.sets.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </label>
          <p className="text-[var(--muted)]">Xếp câu trả phí vào bộ đề <strong>trước khi duyệt</strong>: câu chưa xếp là câu miễn phí, duyệt xong ai cũng xem được.</p>
          <button type="submit" className={SECONDARY}>Xếp câu</button>
        </form>
      </div>
    </div>
  );
}
