import { useEffect, useState } from 'react';
import { Check, Copy, ShieldCheck, X } from 'lucide-react';
import type { PreSaleOrder, SiteConfig } from '../types';
import { buildVietQrUrl, DELIVERY_WAVES, formatVnd } from '../config/site';
import { generateOrderCode } from '../domain/webhook';
import { getRefCodeFromUrl, saveOrder, updateOrderStatus } from '../lib/storage';
import { ConsentFields } from './ConsentFields';

interface VietQrModalProps {
  open: boolean;
  config: SiteConfig;
  onClose: () => void;
  onOpenPrivacy: () => void;
}

export function VietQrModal({ open, config, onClose, onOpenPrivacy }: VietQrModalProps) {
  const [parentName, setParentName] = useState('');
  const [zaloPhone, setZaloPhone] = useState('');
  const [childGrade, setChildGrade] = useState('Lớp 4–5');
  const [refCode, setRefCode] = useState('');
  const [order, setOrder] = useState<PreSaleOrder | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [qrFailed, setQrFailed] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [trap, setTrap] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    if (open) {
      setRefCode(getRefCodeFromUrl());
      setQrFailed(false);
      setSaveError('');
    }
  }, [open]);

  if (!open) return null;

  async function handleCreateOrder(e: React.FormEvent) {
    e.preventDefault();
    if (saving || trap || !agreed) return;
    const digits = zaloPhone.replace(/\D/g, '');
    if (digits.length < 8) {
      setSaveError('Số điện thoại Zalo cần ít nhất 8 chữ số.');
      return;
    }
    setSaving(true);
    setSaveError('');
    const code = generateOrderCode();
    const newOrder: PreSaleOrder = {
      orderCode: code,
      parentName: parentName.trim() || 'Phụ huynh',
      zaloPhone: digits,
      childGrade,
      refCode: refCode.trim().toUpperCase(),
      amount: config.pricing.earlyBird,
      memo: code,
      createdAt: new Date().toISOString(),
      status: 'pending_transfer',
    };
    const res = await saveOrder(newOrder);
    setSaving(false);
    if (!res.ok) {
      setSaveError(res.error || 'Chưa lưu được đơn hàng. Vui lòng thử lại.');
      return;
    }
    setOrder(res.order);
    setQrFailed(false);
  }

  function copy(key: string, text: string) {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  }

  function markPaid() {
    if (!order) return;
    updateOrderStatus(order.orderCode, 'notified_paid');
    setOrder({ ...order, status: 'notified_paid' });
  }

  const amount = config.pricing.earlyBird;
  const qrUrl = order ? buildVietQrUrl(config, order.amount, order.memo) : '';

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6 shadow-2xl space-y-4 animate-fade-in">
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] pb-3">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--primary)]">
              Thanh toán chuyển khoản VietQR · {config.bank.name}
            </span>
            <h3 className="text-lg font-black text-[var(--ink)]">
              Giữ suất Early-bird {formatVnd(amount)} — Khối 4–5 (VANDA &amp; IKSC)
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-1.5 text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
            aria-label="Đóng"
          >
            <X size={16} />
          </button>
        </div>

        {!order ? (
          <form onSubmit={handleCreateOrder} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1 text-xs font-bold text-[var(--ink)]">
                Họ tên bố / mẹ *
                <input
                  type="text"
                  required
                  placeholder="VD: Nguyễn Thị Hoa"
                  value={parentName}
                  onChange={(e) => setParentName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm font-normal text-[var(--ink)] outline-none focus:border-[var(--primary)]"
                />
              </label>
              <label className="space-y-1 text-xs font-bold text-[var(--ink)]">
                Số điện thoại Zalo nhận tài khoản *
                <input
                  type="tel"
                  required
                  placeholder="VD: 0912345678"
                  value={zaloPhone}
                  onChange={(e) => setZaloPhone(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm font-normal text-[var(--ink)] outline-none focus:border-[var(--primary)]"
                />
              </label>
              <label className="space-y-1 text-xs font-bold text-[var(--ink)]">
                Khối lớp của con
                <select
                  value={childGrade}
                  onChange={(e) => setChildGrade(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm font-normal text-[var(--ink)] outline-none focus:border-[var(--primary)]"
                >
                  <option value="Lớp 4–5">Khối 4–5 (VANDA &amp; IKSC — mở 15/02)</option>
                  <option value="Lớp 3–4">Khối 3–4 (Đăng ký phiếu bình chọn mở sớm)</option>
                </select>
              </label>
              <label className="space-y-1 text-xs font-bold text-[var(--ink)]">
                Mã giới thiệu CTV / Giáo viên (nếu có)
                <input
                  type="text"
                  placeholder="VD: GVHOA"
                  value={refCode}
                  onChange={(e) => setRefCode(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm font-normal uppercase text-[var(--ink)] outline-none focus:border-[var(--primary)]"
                />
              </label>
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-1.5 text-xs">
              <div className="font-extrabold text-[var(--ink)]">Lộ trình mở gói minh bạch (né Tết Đinh Mùi 2027):</div>
              {DELIVERY_WAVES.map((w) => (
                <div key={w.wave} className="text-[var(--ink-soft)]">
                  • <strong>{w.wave} ({w.date}):</strong> {w.detail}
                </div>
              ))}
              <div className="pt-1 font-bold text-[var(--ok)] flex items-center gap-1.5">
                <ShieldCheck size={14} /> Hoàn tiền 100% trong 72h nếu Đợt 1 trễ hẹn 15/02/2027.
              </div>
            </div>

            <ConsentFields
              purpose="xác nhận thanh toán, mở gói học và hỗ trợ đơn hàng"
              agreed={agreed}
              marketing={marketing}
              trap={trap}
              onAgreed={setAgreed}
              onMarketing={setMarketing}
              onTrap={setTrap}
              onOpenPrivacy={onOpenPrivacy}
            />

            {saveError && (
              <div role="alert" className="rounded-xl border border-[var(--bad)] bg-[var(--bad-soft)] p-3 text-xs text-[var(--ink)]">
                <strong className="text-[var(--bad)]">{saveError}</strong>{' '}
                Đơn chưa được tạo, vui lòng chưa chuyển khoản.
                {config.contact.zaloPhone && (
                  <> Hỗ trợ Zalo: <strong>{config.contact.zaloPhone}</strong>.</>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 py-3 text-sm font-extrabold text-white shadow-md hover:opacity-95 cursor-pointer disabled:opacity-60 disabled:cursor-wait"
            >
              {saving ? 'Đang lưu đơn hàng…' : `Tạo mã VietQR ${config.bank.name} · ${formatVnd(amount)} →`}
            </button>
          </form>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
            <div className="flex flex-col items-center gap-2 rounded-xl border border-[var(--border)] bg-white p-4 text-slate-900">
              {!qrFailed ? (
                <img
                  src={qrUrl}
                  alt={`Mã VietQR ${config.bank.name} ${config.bank.accountNumber}`}
                  className="w-56 h-auto rounded-lg"
                  onError={() => setQrFailed(true)}
                />
              ) : (
                <div className="flex h-48 w-full flex-col items-center justify-center rounded-lg border border-dashed border-slate-400 p-4 text-center text-xs text-slate-700">
                  <strong>Không tải được ảnh QR tự động</strong>
                  <p className="mt-1">Vui lòng chuyển khoản thủ công theo đúng thông tin bên cạnh.</p>
                </div>
              )}
              <div className="text-[11px] font-bold text-slate-600 text-center">
                Quét bằng bất kỳ app ngân hàng nào (VietQR 24/7)
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-2.5">
                {[
                  { k: 'bank', label: 'Ngân hàng', val: config.bank.name },
                  { k: 'acc', label: 'Số tài khoản', val: config.bank.accountNumber },
                  { k: 'owner', label: 'Chủ tài khoản', val: config.bank.accountNameDisplay },
                  { k: 'amt', label: 'Số tiền', val: formatVnd(order.amount), raw: String(order.amount) },
                  { k: 'memo', label: 'Nội dung CK', val: order.memo },
                ].map((row) => (
                  <div key={row.k} className="flex items-center justify-between gap-2">
                    <span className="text-[var(--muted)]">{row.label}</span>
                    <div className="flex items-center gap-1.5">
                      <strong className="font-mono text-[var(--ink)]">{row.val}</strong>
                      <button
                        type="button"
                        onClick={() => copy(row.k, row.raw ?? row.val)}
                        className="rounded border border-[var(--border)] bg-[var(--card)] p-1 text-[var(--muted)] hover:text-[var(--primary)] cursor-pointer"
                        title="Sao chép"
                      >
                        {copiedKey === row.k ? <Check size={12} className="text-[var(--ok)]" /> : <Copy size={12} />}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {order.status === 'notified_paid' ? (
                <div className="rounded-xl border border-[var(--ok)] bg-[var(--ok-soft)] p-3.5 space-y-1 text-[var(--ok)]">
                  <div className="font-extrabold">✓ Đã ghi nhận thông báo chuyển khoản!</div>
                  <p className="text-[var(--ink-soft)]">
                    Mã đơn <strong>{order.orderCode}</strong> ({order.zaloPhone}) đã lưu. Khi kết nối SePay/Casso ở Phase 1, tài khoản sẽ kích hoạt tự động trong 3 giây.
                  </p>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={markPaid}
                  className="w-full rounded-xl bg-[var(--ok)] py-2.5 text-xs font-extrabold text-white hover:opacity-95 cursor-pointer"
                >
                  ✓ Tôi đã chuyển khoản xong ({order.memo})
                </button>
              )}

              <button
                type="button"
                onClick={() => setOrder(null)}
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] py-2 text-xs font-bold text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                ← Tạo đơn mới / Sửa thông tin
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
