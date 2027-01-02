interface ConsentFieldsProps {
  purpose: string;
  agreed: boolean;
  marketing: boolean;
  trap: string;
  onAgreed: (v: boolean) => void;
  onMarketing: (v: boolean) => void;
  onTrap: (v: string) => void;
  onOpenPrivacy: () => void;
}

/** Hai ô đồng ý (không tích sẵn) và một ô ẩn để bẫy bot. */
export function ConsentFields(p: ConsentFieldsProps) {
  return (
    <div className="space-y-2 text-xs leading-relaxed text-[var(--ink-soft)]">
      <label className="flex items-start gap-2 cursor-pointer">
        <input
          type="checkbox"
          required
          checked={p.agreed}
          onChange={(e) => p.onAgreed(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0"
        />
        <span>
          Tôi là bố/mẹ hoặc người giám hộ, từ đủ 18 tuổi. Tôi đồng ý để ANBEE Science dùng tên, số Zalo và khối lớp của con để {p.purpose}. *
        </span>
      </label>
      <label className="flex items-start gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={p.marketing}
          onChange={(e) => p.onMarketing(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0"
        />
        <span>Tôi muốn nhận thêm tin ưu đãi của ANBEE Science qua Zalo (không bắt buộc).</span>
      </label>
      <button type="button" onClick={p.onOpenPrivacy} className="font-bold text-[var(--primary)] underline cursor-pointer">
        Xem chính sách dữ liệu cá nhân
      </button>
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <input name="ANBEE Science_extra" tabIndex={-1} autoComplete="off" value={p.trap} onChange={(e) => p.onTrap(e.target.value)} />
      </div>
    </div>
  );
}
