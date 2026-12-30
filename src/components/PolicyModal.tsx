import { ShieldCheck, X } from 'lucide-react';
import type { SiteConfig } from '../types';

interface PolicyModalProps {
  open: boolean;
  config: SiteConfig;
  onClose: () => void;
}

export function PolicyModal({ open, config, onClose }: PolicyModalProps) {
  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Chính sách hoàn tiền và Miễn trừ bản quyền"
        className="w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-2xl space-y-4 animate-fade-in"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck size={20} className="text-[var(--primary)] shrink-0" />
            <h2 className="text-base font-black text-[var(--ink)]">
              Chính sách hoàn tiền &amp; Miễn trừ bản quyền
            </h2>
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

        <div className="space-y-3 text-xs leading-relaxed text-[var(--ink-soft)]">
          <section className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-1">
            <h3 className="font-extrabold text-[var(--ink)]">1. Đơn vị vận hành &amp; Thụ hưởng</h3>
            <p>
              <strong>{config.brandName}</strong> do <strong>{config.bank.accountNameDisplay}</strong> vận hành.
              Mọi khoản thanh toán gói học đều chuyển trực tiếp về tài khoản chính danh{' '}
              <strong>{config.bank.name} · {config.bank.accountNumber}</strong>.
            </p>
          </section>

          <section className="rounded-xl border border-[var(--ok)]/40 bg-[var(--ok-soft)]/50 p-3.5 space-y-1">
            <h3 className="font-extrabold text-[var(--ok)]">2. Chính sách hoàn tiền 100% trong 72 giờ</h3>
            <p>
              Phụ huynh được hoàn lại <strong>100% số tiền đã thanh toán</strong> trong vòng 72 giờ làm việc nếu:
            </p>
            <ul className="list-disc pl-4 space-y-0.5">
              <li>Đợt 1 của gói Early-bird giao trễ hơn ngày cam kết <strong>15/02/2027</strong>.</li>
              <li>Phát sinh lỗi hệ thống khiến tài khoản đã thanh toán nhưng không thể mở khóa bộ đề.</li>
            </ul>
            <p>
              Tiền được hoàn trực tiếp về tài khoản ngân hàng của phụ huynh sau khi đối chiếu mã đơn hàng <code>SCIBEE xxxxxxxx</code>.
            </p>
          </section>

          <section className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-1">
            <h3 className="font-extrabold text-[var(--ink)]">3. Tuyên bố miễn trừ bản quyền (Clean-room)</h3>
            <p>
              Ngân hàng câu hỏi luyện tập, hình vẽ minh họa vector và lời giải song ngữ trên {config.brandName} được đội ngũ biên soạn độc lập theo khung kiến thức khoa học quốc tế.{' '}
              <strong>{config.brandName} không liên kết chính thức, không đại diện và không thu hộ lệ phí dự thi</strong> cho Ban Tổ chức các kỳ thi HKISO, IKSC, VANDA, PIMSO, SIMSO, ASMO, IMSO, StemCo hay iBO/BBO.
            </p>
            <p>
              Mọi tên kỳ thi được nhắc tới chỉ nhằm mục đích tham khảo định hướng ôn luyện cho học sinh và phụ huynh.
            </p>
          </section>
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[var(--primary)] px-5 py-2 text-xs font-extrabold text-white hover:opacity-95 cursor-pointer"
          >
            Đã hiểu
          </button>
        </div>
      </div>
    </div>
  );
}
