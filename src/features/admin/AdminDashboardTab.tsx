import { computeAdminMetrics, summarizeAffiliateOrders } from '../../domain/admin';
import { formatVnd } from '../../config/site';
import type { AdminDashboardData } from '../../lib/adminService';

interface AdminDashboardTabProps {
  data: AdminDashboardData;
  isAdmin: boolean;
  onOpenCms?: () => void;
  onOpenPackages?: () => void;
}

export function AdminDashboardTab({ data, isAdmin, onOpenCms, onOpenPackages }: AdminDashboardTabProps) {
  const openBugsCount = data.bugs.filter((b) => b.status === 'open').length;
  const metrics = computeAdminMetrics({
    attemptsCount: data.attemptsCount,
    leadsCount: data.leads.length,
    orders: data.orders,
    openBugsCount,
  });
  const affiliates = summarizeAffiliateOrders(data.orders, 0.25);

  const lightStyles = {
    GREEN: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700',
    YELLOW: 'border-amber-500/40 bg-amber-500/10 text-amber-700',
    RED: 'border-red-500/40 bg-red-500/10 text-red-700',
  }[metrics.trafficLight.light];

  const lightLabel = {
    GREEN: '🟢 ĐÈN XANH — TIẾN HÀNH BUILD MVP & WAVE 1',
    YELLOW: '🟡 ĐÈN VÀNG — GIA HẠN 7 NGÀY & TỐI ƯU',
    RED: '🔴 ĐÈN ĐỎ — DỪNG / PIVOT NGÁCH',
  }[metrics.trafficLight.light];

  const cards = [
    { label: 'Lượt làm bài (exam_attempts)', value: metrics.attemptsCount.toLocaleString('vi-VN'), accent: 'text-[var(--primary)]' },
    { label: 'Lead Zalo', value: isAdmin ? metrics.leadsCount.toLocaleString('vi-VN') : 'Admin only', accent: 'text-[var(--ink)]' },
    { label: 'Đơn đã duyệt / kích hoạt', value: isAdmin ? metrics.paidOrders.toLocaleString('vi-VN') : 'Admin only', accent: 'text-emerald-600' },
    { label: 'Đơn chờ chuyển khoản', value: isAdmin ? metrics.pendingOrders.toLocaleString('vi-VN') : 'Admin only', accent: 'text-amber-600' },
    { label: 'Doanh thu thực thu', value: isAdmin ? formatVnd(metrics.totalRevenueVnd) : 'Admin only', accent: 'text-blue-600' },
    { label: 'Báo lỗi đang mở', value: metrics.openBugsCount.toLocaleString('vi-VN'), accent: 'text-red-600' },
  ];

  return (
    <div className="space-y-5">
      {isAdmin ? (
        <div className={`rounded-2xl border p-5 ${lightStyles}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider opacity-80">Trọng tài Nấc 0 · Đèn Giao Thông</div>
              <h2 className="text-lg font-black mt-0.5">{lightLabel}</h2>
            </div>
            <span className="rounded-full bg-white/80 px-3 py-1 font-mono text-xs font-extrabold text-slate-900">
              Conv: {metrics.trafficLight.conversionPct}%
            </span>
          </div>
          <p className="text-xs font-medium mt-2 opacity-90">{metrics.trafficLight.reason}</p>
        </div>
      ) : (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 text-xs text-[var(--muted)]">
          Bạn đang đăng nhập với quyền <strong>Giáo viên QA (teacher_qa)</strong>. Số liệu doanh thu và đơn hàng chỉ hiển thị cho Admin.
        </div>
      )}

      {(onOpenCms || (isAdmin && onOpenPackages)) && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--primary)]/30 bg-[var(--primary-soft)]/50 p-4 text-xs">
          <div className="space-y-0.5">
            <div className="font-extrabold text-[var(--ink)]">Lối tắt quản trị nhanh</div>
            <p className="text-[var(--muted)]">Đi thẳng tới trạm duyệt câu hỏi hoặc kiểm kê bộ đề thi.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {onOpenCms && (
              <button
                type="button"
                onClick={onOpenCms}
                className="rounded-xl bg-[var(--primary)] px-3.5 py-2 font-extrabold text-white cursor-pointer hover:opacity-95"
              >
                📚 Mở Trạm duyệt câu hỏi →
              </button>
            )}
            {isAdmin && onOpenPackages && (
              <button
                type="button"
                onClick={onOpenPackages}
                className="rounded-xl border border-[var(--border-strong)] bg-[var(--card)] px-3.5 py-2 font-bold text-[var(--ink)] cursor-pointer hover:border-[var(--primary)]"
              >
                🎓 Quản lý Bộ đề &amp; Gói học →
              </button>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        {cards.map((c) => (
          <div key={c.label} className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
            <div className="text-[11px] font-bold text-[var(--muted)]">{c.label}</div>
            <div className={`mt-1.5 text-xl font-black font-mono ${c.accent}`}>{c.value}</div>
          </div>
        ))}
      </div>

      {isAdmin && (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-[var(--ink)]">Hiệu suất Cộng tác viên (`ref_code`, hoa hồng tạm tính 25%)</h3>
            <span className="text-[11px] text-[var(--muted)]">{affiliates.length} nguồn</span>
          </div>
          {affiliates.length === 0 ? (
            <p className="text-xs text-[var(--muted)]">Chưa có đơn hàng nào trên Supabase.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-[var(--border)] text-[var(--muted)]">
                    <th className="py-2 pr-3">Mã CTV</th>
                    <th className="py-2 px-3 text-right">Tổng đơn</th>
                    <th className="py-2 px-3 text-right">Đã TT</th>
                    <th className="py-2 px-3 text-right">Doanh thu</th>
                    <th className="py-2 pl-3 text-right">Hoa hồng 25%</th>
                  </tr>
                </thead>
                <tbody>
                  {affiliates.map((row) => (
                    <tr key={row.refCode} className="border-b border-[var(--border)]/60">
                      <td className="py-2 pr-3 font-mono font-bold text-[var(--ink)]">{row.refCode}</td>
                      <td className="py-2 px-3 text-right font-mono">{row.totalOrders}</td>
                      <td className="py-2 px-3 text-right font-mono text-emerald-600 font-bold">{row.paidOrders}</td>
                      <td className="py-2 px-3 text-right font-mono">{formatVnd(row.revenueVnd)}</td>
                      <td className="py-2 pl-3 text-right font-mono font-bold text-[var(--primary)]">
                        {formatVnd(row.estimatedCommissionVnd)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
