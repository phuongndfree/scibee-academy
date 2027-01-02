import { useCallback, useEffect, useState } from 'react';
import { formatVnd } from '../../config/site';
import { daysLeft, planStatus } from '../../domain/household';
import {
  fetchHouseholdPlans, grantPackage, linkOrder, revokePlan, searchHouseholds,
  type EntitlementRow, type HouseholdRow, type LinkableOrder, type PackageRow,
} from '../../lib/packagesService';
import { CARD, INPUT, SECONDARY } from '../auth/ui';

interface HouseholdsPanelProps {
  packages: PackageRow[];
  onToast: (msg: string) => void;
}

const PLAN_LABEL = { active: 'Đang dùng', expired: 'Hết hạn', revoked: 'Đã thu hồi' };

export function HouseholdsPanel({ packages, onToast }: HouseholdsPanelProps) {
  const [query, setQuery] = useState('');
  const [list, setList] = useState<HouseholdRow[]>([]);
  const [picked, setPicked] = useState<HouseholdRow | null>(null);
  const [plans, setPlans] = useState<EntitlementRow[]>([]);
  const [orders, setOrders] = useState<LinkableOrder[]>([]);
  const [code, setCode] = useState(packages[0]?.code ?? '');
  const [note, setNote] = useState('');
  const [orderCode, setOrderCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const search = useCallback(async (q: string) => {
    const res = await searchHouseholds(q);
    setError(res.error ?? '');
    setList(res.data);
  }, []);
  useEffect(() => { void search(''); }, [search]);

  async function pick(h: HouseholdRow) {
    const res = await fetchHouseholdPlans(h.id);
    setError(res.error ?? '');
    setPicked(h);
    setPlans(res.plans);
    setOrders(res.orders);
  }

  async function run(action: () => Promise<{ error?: string }>, done: string) {
    if (!picked) return;
    setBusy(true);
    const res = await action();
    if (res.error) setError(res.error);
    else {
      onToast(done);
      setNote('');
      setOrderCode('');
      await pick(picked);
    }
    setBusy(false);
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <section className={CARD}>
        <form className="flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); void search(query); }}>
          <label className="flex-1 font-bold">Tìm gia đình theo email, tên hoặc số Zalo
            <input className={INPUT} type="search" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
          <button type="submit" className={SECONDARY}>Tìm</button>
        </form>
        {list.length === 0 && <p className="text-[var(--muted)]">Không có gia đình nào.</p>}
        {list.map((h) => (
          <button key={h.id} type="button" onClick={() => void pick(h)} className={`block w-full rounded-xl border p-3 text-left cursor-pointer ${picked?.id === h.id ? 'border-[var(--primary)] bg-[var(--primary-soft)]' : 'border-[var(--border)] bg-[var(--bg)]'}`}>
            <strong className="text-[var(--ink)]">{h.full_name || 'Chưa có tên'}</strong> · {h.email}
            <div className="text-[var(--muted)]">{h.zalo_phone || 'Chưa có số'} · {h.student_count} con</div>
          </button>
        ))}
        {list.length === 50 && <p className="text-[var(--muted)]">Chỉ hiện 50 gia đình mới nhất. Tìm cụ thể hơn để thấy người khác.</p>}
      </section>

      <section className={CARD}>
        {error && <p role="alert" className="font-semibold text-[var(--bad)]">{error}</p>}
        {!picked ? (
          <p className="text-[var(--muted)]">Chọn một gia đình để xem và cấp gói.</p>
        ) : (
          <>
            <h2 className="text-sm font-extrabold text-[var(--ink)]">{picked.full_name || picked.email}</h2>
            {plans.length === 0 && <p className="text-[var(--muted)]">Chưa có gói nào.</p>}
            {plans.map((p) => {
              const status = planStatus(p);
              return (
                <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
                  <span>
                    <strong>{p.package_name}</strong> · {PLAN_LABEL[status]}{status === 'active' && ` · còn ${daysLeft(p)} ngày`}
                    <span className="block text-[var(--muted)]">{p.order_id ? 'Từ đơn hàng' : 'Cấp tay'}{p.note && ` · ${p.note}`}</span>
                  </span>
                  {status === 'active' && (
                    <button type="button" disabled={busy} className={SECONDARY} onClick={() => { if (window.confirm(`Thu hồi gói ${p.package_name}?`)) void run(() => revokePlan(p.id), 'Đã thu hồi gói'); }}>Thu hồi</button>
                  )}
                </div>
              );
            })}
            <form className="flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); void run(() => grantPackage(picked.id, code, note), 'Đã cấp gói'); }}>
              <label className="font-bold">Gói
                <select className={INPUT} required value={code} onChange={(e) => setCode(e.target.value)}>
                  {packages.map((p) => <option key={p.code} value={p.code}>{p.name}</option>)}
                </select>
              </label>
              <label className="flex-1 min-w-32 font-bold">Ghi chú
                <input className={INPUT} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} />
              </label>
              <button type="submit" disabled={busy} className={SECONDARY}>Cấp gói</button>
            </form>
            <h3 className="font-extrabold text-[var(--ink)]">Đơn hàng</h3>
            {orders.map((o) => <p key={o.id}><strong className="font-mono">{o.order_code}</strong> · {formatVnd(o.amount)} · {o.status}</p>)}
            <form className="flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); void run(() => linkOrder(orderCode.trim().toUpperCase(), picked.id), 'Đã gắn đơn'); }}>
              <label className="flex-1 min-w-40 font-bold">Gắn đơn đặt lúc chưa đăng nhập
                <input className={INPUT} required placeholder="ANBEE Science 123456" value={orderCode} onChange={(e) => setOrderCode(e.target.value)} />
              </label>
              <button type="submit" disabled={busy} className={SECONDARY}>Gắn đơn</button>
            </form>
            <p className="text-[var(--muted)]">Đơn đã kích hoạt và đủ tiền thì gói tự mở ngay khi gắn.</p>
          </>
        )}
      </section>
    </div>
  );
}
