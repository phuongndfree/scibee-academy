import { Check, RotateCcw, Settings } from 'lucide-react';
import type { LeadEntry, PreSaleOrder, SiteConfig } from '../../types';
import { formatVnd } from '../../config/site';
import { isCloudConnected } from '../../lib/storage';

interface ParentSettingsTabProps {
  draft: SiteConfig;
  orders: PreSaleOrder[];
  leads: LeadEntry[];
  savedNotice: string;
  onDraftChange: (cfg: SiteConfig) => void;
  onSave: (e: React.FormEvent) => void;
  onReset: () => void;
}

export function ParentSettingsTab({
  draft,
  orders,
  leads,
  savedNotice,
  onDraftChange,
  onSave,
  onReset,
}: ParentSettingsTabProps) {
  const cloudOn = isCloudConnected();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--primary)]/40 bg-[var(--primary-soft)] p-4 text-xs">
        <div>
          <div className="font-extrabold text-[var(--primary)]">⚙ Cổng Quản trị Cloud thật (`#admin`)</div>
          <p className="text-[var(--ink-soft)] mt-0.5">
            Cấu hình dưới đây chỉ lưu cục bộ trên trình duyệt này. Để quản lý Đơn hàng/Lead thật, CMS 2 lớp QA, Báo lỗi và cập nhật Zalo/Chuyên gia cho <strong>mọi phụ huynh</strong>, hãy đăng nhập Cổng Quản trị Supabase.
          </p>
        </div>
        <a
          href="#admin"
          className="shrink-0 rounded-xl bg-[var(--primary)] px-4 py-2 font-extrabold text-white hover:opacity-95"
        >
          Mở Cổng Quản trị →
        </a>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <form onSubmit={onSave} className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-extrabold text-sm text-[var(--ink)]">
              <Settings size={15} /> Xem trước cục bộ (Zalo &amp; Chuyên gia)
            </span>
            <div className="flex items-center gap-2">
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold border ${
                  cloudOn
                    ? 'border-[var(--ok)] bg-[var(--ok-soft)] text-[var(--ok)]'
                    : 'border-[var(--border)] bg-[var(--bg)] text-[var(--muted)]'
                }`}
              >
                {cloudOn ? '● Supabase Cloud đã kết nối' : '○ Chế độ cục bộ'}
              </span>
              <button type="button" onClick={onReset} className="inline-flex items-center gap-1 text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer">
                <RotateCcw size={12} /> Mặc định
              </button>
            </div>
          </div>
          <label className="block font-bold">
            Tên thương hiệu
            <input value={draft.brandName} onChange={(e) => onDraftChange({ ...draft, brandName: e.target.value })} className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2" />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="block font-bold">
              Số Zalo hỗ trợ
              <input placeholder="09xx xxx xxx" value={draft.contact.zaloPhone} onChange={(e) => onDraftChange({ ...draft, contact: { ...draft.contact, zaloPhone: e.target.value } })} className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2" />
            </label>
            <label className="block font-bold">
              Mã PIN Góc Ba Mẹ
              <input maxLength={6} value={draft.parentPin} onChange={(e) => onDraftChange({ ...draft, parentPin: e.target.value })} className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 font-mono" />
            </label>
          </div>
          <label className="block font-bold">
            Tên Cố vấn Chuyên gia
            <input value={draft.expert.name} onChange={(e) => onDraftChange({ ...draft, expert: { ...draft.expert, name: e.target.value } })} className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2" />
          </label>
          <button type="submit" className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--primary)] px-4 py-2 font-extrabold text-white cursor-pointer">
            <Check size={14} /> Lưu xem trước trên máy này
          </button>
          {savedNotice && <div className="font-bold text-[var(--ok)]">{savedNotice}</div>}
        </form>

        <div className="space-y-4">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-2 text-xs">
            <h3 className="text-sm font-extrabold text-[var(--ink)]">Đơn VietQR lưu trên máy này ({orders.length})</h3>
            {orders.length === 0 ? (
              <p className="text-[var(--muted)]">Chưa có đơn hàng cục bộ. Để xem toàn bộ đơn trên Cloud, mở <strong>#admin</strong>.</p>
            ) : (
              orders.map((o) => (
                <div key={o.orderCode} className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2.5 flex justify-between gap-2">
                  <div>
                    <strong className="font-mono">{o.orderCode}</strong> · {o.parentName} ({o.zaloPhone})
                    <div className="text-[var(--muted)]">{formatVnd(o.amount)} · CTV: {o.refCode || 'DIRECT'}</div>
                  </div>
                  <span className="font-bold text-[var(--amber)]">{o.status}</span>
                </div>
              ))
            )}
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-2 text-xs">
            <h3 className="text-sm font-extrabold text-[var(--ink)]">Lead lưu trên máy này ({leads.length})</h3>
            {leads.length === 0 ? (
              <p className="text-[var(--muted)]">Chưa có lead cục bộ.</p>
            ) : (
              leads.map((l) => (
                <div key={l.id} className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2.5">
                  <strong>{l.parentName}</strong> · {l.zaloPhone} · {l.childGrade}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
