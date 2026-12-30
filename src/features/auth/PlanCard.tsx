import { formatVnd } from '../../config/site';
import { daysLeft, planStatus } from '../../domain/household';
import type { Family } from '../../lib/accountService';
import { CARD, PRIMARY } from './ui';

const PLAN_LABEL = { active: 'Đang dùng', expired: 'Hết hạn', revoked: 'Đã ngừng' };
const ORDER_LABEL: Record<string, string> = { pending_transfer: 'Chờ chuyển khoản', paid: 'Đã nhận tiền', activated: 'Đã kích hoạt', refunded: 'Đã hoàn tiền' };
const day = (iso: string) => new Date(iso).toLocaleDateString('vi-VN');

export function PlanCard({ family, onOpenQr }: { family: Family; onOpenQr: () => void }) {
  const hasActive = family.plans.some((p) => planStatus(p) === 'active');
  return (
    <section className={CARD}>
      <h2 className="text-sm font-extrabold text-[var(--ink)]">Gói học</h2>
      {family.plans.map((p) => {
        const status = planStatus(p);
        return (
          <div key={p.id} className="flex flex-wrap justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
            <strong className="text-[var(--ink)]">{p.package_name}</strong>
            <span className={status === 'active' ? 'font-bold text-[var(--ok)]' : 'text-[var(--muted)]'}>
              {PLAN_LABEL[status]}{status === 'active' && ` · còn ${daysLeft(p)} ngày (tới ${day(p.expires_at)})`}
            </span>
          </div>
        );
      })}
      {!hasActive && (
        <div className="space-y-2">
          <p className="text-[var(--muted)]">Chưa có gói đang dùng. Đặt mua khi đang đăng nhập thì gói tự mở cho tài khoản này ngay khi nhận được tiền.</p>
          <button type="button" className={PRIMARY} onClick={onOpenQr}>Xem gói Early-bird</button>
        </div>
      )}
      {family.orders.length > 0 && (
        <div>
          <h3 className="mb-1 font-extrabold text-[var(--ink)]">Đơn của tôi</h3>
          <ul className="space-y-1">
            {family.orders.map((o) => (
              <li key={o.id} className="flex flex-wrap justify-between gap-2">
                <span><strong className="font-mono">{o.order_code}</strong> · {formatVnd(o.amount)} · {day(o.created_at)}</span>
                <span>{ORDER_LABEL[o.status] ?? o.status}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
