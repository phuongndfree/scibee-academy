import { useMemo, useState } from 'react';
import { Download, Trash2 } from 'lucide-react';
import { toCsv, type OrderStatus } from '../../domain/admin';
import { formatVnd } from '../../config/site';
import {
  deleteLeadCloud,
  downloadCsvFile,
  updateOrderStatusCloud,
  type LeadRow,
  type OrderRow,
} from '../../lib/adminService';

interface AdminOrdersLeadsTabProps {
  orders: OrderRow[];
  leads: LeadRow[];
  isAdmin: boolean;
  onRefresh: () => void;
  onToast: (msg: string) => void;
}

const STATUS_LABEL: Record<string, { label: string; cls: string }> = {
  pending_transfer: { label: 'Chờ CK', cls: 'bg-amber-500/15 text-amber-700' },
  paid: { label: 'Đã nhận CK', cls: 'bg-blue-500/15 text-blue-700' },
  activated: { label: 'Đã kích hoạt', cls: 'bg-emerald-500/15 text-emerald-700' },
  refunded: { label: 'Hoàn tiền', cls: 'bg-red-500/15 text-red-700' },
};

export function AdminOrdersLeadsTab({ orders, leads, isAdmin, onRefresh, onToast }: AdminOrdersLeadsTabProps) {
  const [view, setView] = useState<'orders' | 'leads'>('orders');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [query, setQuery] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const filteredOrders = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.order_code.toLowerCase().includes(q) ||
        o.zalo_phone.toLowerCase().includes(q) ||
        o.parent_name.toLowerCase().includes(q) ||
        (o.ref_code || '').toLowerCase().includes(q)
      );
    });
  }, [orders, statusFilter, query]);

  const filteredLeads = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return leads;
    return leads.filter(
      (l) =>
        l.parent_name.toLowerCase().includes(q) ||
        l.zalo_phone.toLowerCase().includes(q) ||
        l.child_grade.toLowerCase().includes(q)
    );
  }, [leads, query]);

  if (!isAdmin) {
    return (
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 text-center text-xs text-[var(--muted)]">
        Chỉ tài khoản <strong>Admin</strong> mới có quyền xem dữ liệu Đơn hàng VietQR và Lead Zalo (bảo vệ PII bằng Supabase RLS).
      </div>
    );
  }

  async function changeOrderStatus(order: OrderRow, next: OrderStatus) {
    setBusyId(order.id);
    const res = await updateOrderStatusCloud(order.id, next);
    setBusyId(null);
    if (res.error) {
      onToast(`Lỗi cập nhật đơn: ${res.error}`);
      return;
    }
    onToast(`Đã chuyển đơn ${order.order_code} → ${STATUS_LABEL[next]?.label ?? next}`);
    onRefresh();
  }

  async function handleDeleteLead(lead: LeadRow) {
    if (!window.confirm(`Xóa lead ${lead.parent_name} (${lead.zalo_phone})?`)) return;
    setBusyId(lead.id);
    const res = await deleteLeadCloud(lead.id);
    setBusyId(null);
    if (res.error) {
      onToast(`Lỗi xóa lead: ${res.error}`);
      return;
    }
    onToast('Đã xóa lead.');
    onRefresh();
  }

  function exportOrdersCsv() {
    const csv = toCsv(
      filteredOrders.map((o) => ({ ...o, created_at: o.created_at.slice(0, 19).replace('T', ' ') })),
      [
        { key: 'order_code', header: 'Mã đơn' },
        { key: 'parent_name', header: 'Phụ huynh' },
        { key: 'zalo_phone', header: 'Zalo' },
        { key: 'child_grade', header: 'Khối lớp' },
        { key: 'amount', header: 'Số tiền' },
        { key: 'status', header: 'Trạng thái' },
        { key: 'ref_code', header: 'Mã CTV' },
        { key: 'created_at', header: 'Thời gian tạo' },
      ]
    );
    downloadCsvFile(`ANBEE Science-orders-${new Date().toISOString().slice(0, 10)}.csv`, csv);
  }

  function exportLeadsCsv() {
    const csv = toCsv(
      filteredLeads.map((l) => ({ ...l, created_at: l.created_at.slice(0, 19).replace('T', ' ') })),
      [
        { key: 'parent_name', header: 'Phụ huynh' },
        { key: 'zalo_phone', header: 'Zalo' },
        { key: 'child_grade', header: 'Khối lớp' },
        { key: 'source', header: 'Nguồn' },
        { key: 'ref_code', header: 'Mã CTV' },
        { key: 'created_at', header: 'Thời gian' },
      ]
    );
    downloadCsvFile(`ANBEE Science-leads-${new Date().toISOString().slice(0, 10)}.csv`, csv);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setView('orders')}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
              view === 'orders' ? 'bg-[var(--primary)] text-white' : 'bg-[var(--bg)] text-[var(--muted)]'
            }`}
          >
            Đơn VietQR ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setView('leads')}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
              view === 'leads' ? 'bg-[var(--primary)] text-white' : 'bg-[var(--bg)] text-[var(--muted)]'
            }`}
          >
            Lead Zalo ({leads.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm SĐT / mã đơn / CTV..."
            className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-1.5 text-xs text-[var(--ink)] outline-none focus:border-[var(--primary)]"
          />
          {view === 'orders' && (
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | OrderStatus)}
              className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-1.5 text-xs text-[var(--ink)]"
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="pending_transfer">Chờ CK</option>
              <option value="paid">Đã nhận CK</option>
              <option value="activated">Đã kích hoạt</option>
              <option value="refunded">Hoàn tiền</option>
            </select>
          )}
          <button
            type="button"
            onClick={view === 'orders' ? exportOrdersCsv : exportLeadsCsv}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-bold text-[var(--ink)] cursor-pointer hover:border-[var(--primary)]"
          >
            <Download size={13} /> Xuất CSV
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 overflow-x-auto">
        {view === 'orders' ? (
          filteredOrders.length === 0 ? (
            <p className="text-xs text-[var(--muted)] py-4 text-center">Không có đơn hàng phù hợp.</p>
          ) : (
            <table className="w-full text-xs text-left min-w-[760px]">
              <thead>
                <tr className="border-b border-[var(--border)] text-[var(--muted)]">
                  <th className="py-2 pr-2">Mã đơn</th>
                  <th className="py-2 px-2">Phụ huynh / Zalo</th>
                  <th className="py-2 px-2">Số tiền / CTV</th>
                  <th className="py-2 px-2">Trạng thái</th>
                  <th className="py-2 pl-2 text-right">Thao tác 1-click</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((o) => {
                  const st = STATUS_LABEL[o.status] ?? { label: o.status, cls: 'bg-slate-200 text-slate-800' };
                  return (
                    <tr key={o.id} className="border-b border-[var(--border)]/60">
                      <td className="py-2.5 pr-2 font-mono font-bold">
                        {o.order_code}
                        <div className="text-[10px] text-[var(--muted)]">{o.created_at.slice(0, 10)}</div>
                      </td>
                      <td className="py-2.5 px-2">
                        <div className="font-bold text-[var(--ink)]">{o.parent_name}</div>
                        <div className="font-mono text-[11px] text-[var(--muted)]">{o.zalo_phone} · {o.child_grade}</div>
                      </td>
                      <td className="py-2.5 px-2">
                        <div className="font-mono font-bold">{formatVnd(o.amount)}</div>
                        <div className="text-[10px] text-[var(--muted)]">CTV: {o.ref_code || 'DIRECT'}</div>
                      </td>
                      <td className="py-2.5 px-2">
                        <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${st.cls}`}>{st.label}</span>
                      </td>
                      <td className="py-2.5 pl-2 text-right space-x-1 whitespace-nowrap">
                        <button disabled={busyId === o.id} onClick={() => changeOrderStatus(o, 'paid')} className="rounded bg-blue-600/15 px-2 py-1 text-[11px] font-bold text-blue-700 cursor-pointer disabled:opacity-50">Paid</button>
                        <button disabled={busyId === o.id} onClick={() => changeOrderStatus(o, 'activated')} className="rounded bg-emerald-600/15 px-2 py-1 text-[11px] font-bold text-emerald-700 cursor-pointer disabled:opacity-50">Kích hoạt 365d</button>
                        <button disabled={busyId === o.id} onClick={() => changeOrderStatus(o, 'refunded')} className="rounded bg-red-600/15 px-2 py-1 text-[11px] font-bold text-red-700 cursor-pointer disabled:opacity-50">Hoàn tiền</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )
        ) : filteredLeads.length === 0 ? (
          <p className="text-xs text-[var(--muted)] py-4 text-center">Chưa có Lead Zalo nào.</p>
        ) : (
          <table className="w-full text-xs text-left min-w-[600px]">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--muted)]">
                <th className="py-2 pr-2">Phụ huynh</th>
                <th className="py-2 px-2">Zalo</th>
                <th className="py-2 px-2">Khối</th>
                <th className="py-2 px-2">Nguồn / CTV</th>
                <th className="py-2 px-2">Ngày</th>
                <th className="py-2 pl-2 text-right">Xóa</th>
              </tr>
            </thead>
            <tbody>
              {filteredLeads.map((l) => (
                <tr key={l.id} className="border-b border-[var(--border)]/60">
                  <td className="py-2 pr-2 font-bold text-[var(--ink)]">{l.parent_name}</td>
                  <td className="py-2 px-2 font-mono">{l.zalo_phone}</td>
                  <td className="py-2 px-2">{l.child_grade}</td>
                  <td className="py-2 px-2 text-[var(--muted)]">{l.source} · {l.ref_code || 'DIRECT'}</td>
                  <td className="py-2 px-2 font-mono text-[11px] text-[var(--muted)]">{l.created_at.slice(0, 10)}</td>
                  <td className="py-2 pl-2 text-right">
                    <button disabled={busyId === l.id} onClick={() => handleDeleteLead(l)} className="rounded p-1 text-red-600 hover:bg-red-500/10 cursor-pointer" title="Xóa lead">
                      <Trash2 size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
