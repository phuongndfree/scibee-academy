import type { AppTab, SiteConfig } from '../types';

interface SiteFooterProps {
  config: SiteConfig;
  onNavigate: (tab: AppTab) => void;
  onOpenPrivacy: () => void;
  onOpenPolicy: () => void;
}

export function SiteFooter({ config, onNavigate, onOpenPrivacy, onOpenPolicy }: SiteFooterProps) {
  return (
    <footer className="no-print border-t border-[var(--border)] bg-[var(--card)] py-6 text-xs text-[var(--muted)]">
      <div className="mx-auto max-w-6xl px-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <strong>{config.brandName}</strong> · Đơn vị vận hành &amp; thụ hưởng:{' '}
            <strong>{config.bank.accountNameDisplay}</strong> ({config.bank.name} · {config.bank.accountNumber})
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <button
              type="button"
              onClick={() => onNavigate('diagnostic')}
              className="font-bold text-[var(--muted)] hover:text-[var(--primary)] underline decoration-dotted cursor-pointer"
            >
              Test nhanh 5 phút
            </button>
            <button
              type="button"
              onClick={() => onNavigate('glossary')}
              className="font-bold text-[var(--muted)] hover:text-[var(--primary)] underline decoration-dotted cursor-pointer"
            >
              Sổ từ vựng
            </button>
            <button
              type="button"
              onClick={onOpenPolicy}
              className="font-bold text-[var(--muted)] hover:text-[var(--primary)] underline decoration-dotted cursor-pointer"
            >
              Chính sách hoàn tiền &amp; Miễn trừ
            </button>
            <button
              type="button"
              onClick={onOpenPrivacy}
              className="font-bold text-[var(--muted)] hover:text-[var(--primary)] underline decoration-dotted cursor-pointer"
            >
              Chính sách dữ liệu cá nhân
            </button>
            <a
              href="#admin"
              className="font-bold text-[var(--muted)] hover:text-[var(--primary)] underline decoration-dotted"
            >
              ⚙ Quản trị
            </a>
          </div>
        </div>

        <p className="border-t border-dashed border-[var(--border)] pt-2.5 text-[11px] leading-relaxed text-[var(--muted)]">
          <strong>Tuyên bố miễn trừ bản quyền:</strong> Lời giải, hình vẽ vector và đề luyện tập trên {config.brandName} do đội ngũ biên soạn độc lập theo khung kiến thức khoa học quốc tế. {config.brandName} <strong>không liên kết chính thức</strong> với Ban Tổ chức các kỳ thi HKISO, IKSC, VANDA, PIMSO, SIMSO, ASMO, IMSO, StemCo, iBO/BBO. Hoàn tiền 100% trong 72 giờ nếu Đợt 1 giao trễ hẹn 15/02/2027.
        </p>
      </div>
    </footer>
  );
}
