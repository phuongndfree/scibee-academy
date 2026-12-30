import { useState } from 'react';
import { checkStudent } from '../../domain/household';
import { deleteStudent, saveStudent, type Family, type Student } from '../../lib/accountService';
import { CARD, INPUT, PRIMARY, SECONDARY } from './ui';

interface ChildrenCardProps {
  family: Family;
  activeId: string | null;
  onSelect: (s: Student) => void;
  onChanged: () => Promise<void>;
}

const EMPTY = { id: undefined as string | undefined, name: '', grade: 4 };

export function ChildrenCard({ family, activeId, onSelect, onChanged }: ChildrenCardProps) {
  const [form, setForm] = useState<typeof EMPTY | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const editing = form ?? (family.students.length === 0 ? EMPTY : null);

  async function run(action: () => Promise<{ error?: string }>) {
    setBusy(true);
    const res = await action();
    setError(res.error ?? '');
    if (!res.error) {
      setForm(null);
      await onChanged();
    }
    setBusy(false);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    const invalid = checkStudent(editing.name, editing.grade);
    if (invalid) return setError(invalid);
    void run(() => saveStudent(family.id, editing));
  }

  function remove(s: Student) {
    if (!window.confirm(`Xóa hồ sơ "${s.display_name}"? Kết quả khóa học và danh sách câu sai của con sẽ mất, không lấy lại được.`)) return;
    void run(() => deleteStudent(s.id));
  }

  return (
    <section className={CARD}>
      <h2 className="text-sm font-extrabold text-[var(--ink)]">Hồ sơ con</h2>
      <p className="text-[var(--muted)]">Chọn con trước khi con làm bài, bài làm sẽ lưu vào đúng hồ sơ.</p>
      {family.students.map((s) => {
        const active = s.id === activeId;
        return (
          <div key={s.id} className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 ${active ? 'border-[var(--primary)] bg-[var(--primary-soft)]' : 'border-[var(--border)] bg-[var(--bg)]'}`}>
            <div>
              <strong className="text-sm text-[var(--ink)]">{s.display_name}</strong> · Lớp {s.grade}
              {active && <span className="ml-2 font-bold text-[var(--primary)]">Đang học</span>}
            </div>
            <div className="flex gap-1.5">
              {!active && <button type="button" className={SECONDARY} onClick={() => onSelect(s)}>Chọn {s.display_name}</button>}
              <button type="button" className={SECONDARY} onClick={() => { setForm({ id: s.id, name: s.display_name, grade: s.grade }); setError(''); }}>Sửa</button>
              <button type="button" className={SECONDARY} disabled={busy} onClick={() => remove(s)}>Xóa</button>
            </div>
          </div>
        );
      })}
      {editing ? (
        <form onSubmit={submit} className="flex flex-wrap items-end gap-2">
          <label className="flex-1 min-w-40 font-bold">Tên gọi của con
            <input className={INPUT} required maxLength={60} value={editing.name} onChange={(e) => setForm({ ...editing, name: e.target.value })} />
          </label>
          <label className="font-bold">Lớp
            <select className={INPUT} value={editing.grade} onChange={(e) => setForm({ ...editing, grade: Number(e.target.value) })}>
              {Array.from({ length: 12 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
            </select>
          </label>
          <button type="submit" disabled={busy} className={PRIMARY}>{editing.id ? 'Lưu hồ sơ' : 'Thêm con'}</button>
          {family.students.length > 0 && <button type="button" className={SECONDARY} onClick={() => { setForm(null); setError(''); }}>Hủy</button>}
        </form>
      ) : (
        <button type="button" className={SECONDARY} onClick={() => setForm(EMPTY)}>+ Thêm con</button>
      )}
      {error && <p role="alert" className="font-semibold text-[var(--bad)]">{error}</p>}
    </section>
  );
}
