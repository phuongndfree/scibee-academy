import { useState } from 'react';
import { formatVnd } from '../../config/site';
import { checkPackage, gradeLabel, type PackageForm } from '../../domain/household';
import { savePackage, type LevelRow, type PackageCatalog, type PackageRow } from '../../lib/packagesService';
import { CARD, INPUT, PRIMARY, SECONDARY } from '../auth/ui';

interface PackagesPanelProps {
  catalog: PackageCatalog;
  sitePrice: number;
  onChanged: () => Promise<void>;
  onToast: (msg: string) => void;
}

const levelName = (l: LevelRow) => `${l.certifications?.name ?? l.certification_id} ${gradeLabel(l.grade_from, l.grade_to)}`;
const toForm = (p: PackageRow): PackageForm => ({
  code: p.code, name: p.name, price: p.price, listPrice: p.list_price, days: p.days, isActive: p.is_active, levelIds: p.package_levels.map((l) => l.level_id),
});
const EMPTY: PackageForm = { code: '', name: '', price: 0, listPrice: null, days: 365, isActive: false, levelIds: [] };

export function PackagesPanel({ catalog, sitePrice, onChanged, onToast }: PackagesPanelProps) {
  const [form, setForm] = useState<PackageForm | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState('');

  function open(next: PackageForm, creating: boolean) {
    setForm(next);
    setIsNew(creating);
    setError('');
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    const invalid = checkPackage(form) || (await savePackage(form, isNew)).error;
    if (invalid) return setError(invalid);
    onToast(`Đã lưu gói ${form.code}`);
    setForm(null);
    await onChanged();
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <section className={CARD}>
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-[var(--ink)]">Gói bán ({catalog.packages.length})</h2>
          <button type="button" className={SECONDARY} onClick={() => open(EMPTY, true)}>+ Gói mới</button>
        </div>
        {catalog.packages.map((p) => {
          const opens = catalog.levels.filter((l) => p.package_levels.some((x) => x.level_id === l.id)).map(levelName);
          return (
            <div key={p.code} className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <strong className="text-sm text-[var(--ink)]">{p.name}</strong>
                <button type="button" className={SECONDARY} onClick={() => open(toForm(p), false)}>Sửa {p.code}</button>
              </div>
              <p>{formatVnd(p.price)} · {p.days} ngày · {p.is_active ? 'Đang bán' : 'Ngừng bán'}</p>
              <p className={opens.length ? '' : 'font-bold text-[var(--bad)]'}>{opens.length ? `Mở: ${opens.join(', ')}` : 'Chưa mở khối thi nào: người mua chưa học được bộ đề trả phí.'}</p>
              {p.is_active && p.price > sitePrice && (
                <p className="font-bold text-[var(--bad)]">Web đang thu {formatVnd(sitePrice)}, thấp hơn giá gói. Đơn sẽ không tự mở gói; sửa giá ở đây hoặc trong Cấu hình toàn cục.</p>
              )}
            </div>
          );
        })}
      </section>

      {form && (
        <form onSubmit={submit} className={CARD}>
          <h2 className="text-sm font-extrabold text-[var(--ink)]">{isNew ? 'Gói mới' : `Sửa ${form.code}`}</h2>
          {isNew && (
            <label className="block font-bold">Mã gói
              <input className={INPUT} required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} />
            </label>
          )}
          <label className="block font-bold">Tên gói
            <input className={INPUT} required maxLength={120} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </label>
          <div className="grid grid-cols-3 gap-2">
            <label className="font-bold">Giá bán (đ)
              <input className={INPUT} type="number" min={1} required value={form.price || ''} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} />
            </label>
            <label className="font-bold">Giá niêm yết
              <input className={INPUT} type="number" min={1} value={form.listPrice ?? ''} onChange={(e) => setForm({ ...form, listPrice: e.target.value ? Number(e.target.value) : null })} />
            </label>
            <label className="font-bold">Số ngày
              <input className={INPUT} type="number" min={1} max={3650} required value={form.days || ''} onChange={(e) => setForm({ ...form, days: Number(e.target.value) })} />
            </label>
          </div>
          <fieldset className="space-y-1">
            <legend className="font-bold">Mở khóa khối thi</legend>
            {catalog.levels.length === 0 && <p className="text-[var(--muted)]">Chưa có khối thi. Tạo ở mục Khối thi &amp; bộ đề trước.</p>}
            {catalog.levels.map((l) => (
              <label key={l.id} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.levelIds.includes(l.id)}
                  onChange={(e) => setForm({ ...form, levelIds: e.target.checked ? [...form.levelIds, l.id] : form.levelIds.filter((x) => x !== l.id) })}
                />
                {levelName(l)}
              </label>
            ))}
          </fieldset>
          <label className="flex items-center gap-2 font-bold cursor-pointer">
            <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Đang bán
          </label>
          <p className="text-[var(--muted)]">Đổi khối thi có hiệu lực ngay với cả người đã mua. Đổi giá không ảnh hưởng gói đã cấp.</p>
          {error && <p role="alert" className="font-semibold text-[var(--bad)]">{error}</p>}
          <div className="flex gap-2">
            <button type="submit" className={PRIMARY}>Lưu gói</button>
            <button type="button" className={SECONDARY} onClick={() => setForm(null)}>Hủy</button>
          </div>
        </form>
      )}
    </div>
  );
}
