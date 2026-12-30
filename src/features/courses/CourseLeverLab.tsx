import { useState } from 'react';
import { solveLever } from '../../domain/physics';

export function CourseLeverLab() {
  const [m1, setM1] = useState(20);
  const [d1, setD1] = useState(2);
  const [m2, setM2] = useState(40);
  const [d2, setD2] = useState(1);

  const res = solveLever({ m1, d1, m2, d2 });
  const statusLabel = res.balanced
    ? 'CÂN BẰNG'
    : res.netTorque < 0
      ? 'NGHIÊNG TRÁI'
      : 'NGHIÊNG PHẢI';
  const statusClass = res.balanced
    ? 'bg-[var(--ok-soft)] text-[var(--ok)] border-[var(--ok)]/40'
    : 'bg-amber-500/15 text-amber-800 border-amber-500/40';

  const leftX = 200 - d1 * 40;
  const rightX = 200 + d2 * 40;

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-black text-[var(--ink)]">Lab Đòn bẩy Archimedes</h2>
          <p className="text-xs text-[var(--muted)]">
            Kéo thanh trượt khối lượng và cánh tay đòn để quan sát cân bằng mô-men lực (M = F × d).
          </p>
        </div>
        <button
          type="button"
          onClick={() => { setM1(20); setD1(2); setM2(40); setD2(1); }}
          className="rounded-lg border border-[var(--primary)] bg-[var(--primary)]/10 px-3 py-1.5 text-xs font-bold text-[var(--primary)] cursor-pointer hover:bg-[var(--primary)]/20"
        >
          Đặt cân bằng mẫu (20kg×2m = 40kg×1m)
        </button>
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
        <svg
          viewBox="0 0 400 180"
          className="mx-auto block w-full max-w-md"
          role="img"
          aria-label="Mô phỏng đòn bẩy Archimedes"
        >
          <polygon points="182,155 218,155 200,115" fill="#475569" />
          <line x1="20" y1="155" x2="380" y2="155" stroke="#94a3b8" strokeWidth="2" />
          <g transform={`rotate(${res.tiltDeg} 200 115)`}>
            <rect x="30" y="109" width="340" height="10" rx="5" fill="#1e293b" />
            <circle cx="200" cy="114" r="5" fill="#f59e0b" />
            <rect x={leftX - 18} y="75" width="36" height="34" rx="6" fill="#2563eb" />
            <text x={leftX} y="96" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="700">
              {m1}kg
            </text>
            <rect x={rightX - 18} y="75" width="36" height="34" rx="6" fill="#0d9488" />
            <text x={rightX} y="96" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="700">
              {m2}kg
            </text>
          </g>
          <text x="200" y="172" textAnchor="middle" fill="#64748b" fontSize="10" fontWeight="600">
            Điểm tựa (Fulcrum)
          </text>
        </svg>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-center text-xs">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
          <div className="text-[var(--muted)] font-semibold">Mô-men Trái</div>
          <div className="text-base font-black text-blue-700">{res.torqueLeft.toFixed(0)} N·m</div>
          <div className="text-[11px] text-[var(--muted)]">{m1 * 10} N × {d1.toFixed(1)} m</div>
        </div>
        <div className={`rounded-xl border p-3 flex flex-col items-center justify-center ${statusClass}`}>
          <div className="text-[10px] font-bold uppercase tracking-wider">Trạng thái</div>
          <div className="text-sm font-black">{statusLabel}</div>
          <div className="text-[11px]">Góc nghiêng: {res.tiltDeg.toFixed(1)}°</div>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
          <div className="text-[var(--muted)] font-semibold">Mô-men Phải</div>
          <div className="text-base font-black text-teal-700">{res.torqueRight.toFixed(0)} N·m</div>
          <div className="text-[11px] text-[var(--muted)]">{m2 * 10} N × {d2.toFixed(1)} m</div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div className="rounded-xl border border-blue-500/30 bg-blue-500/5 p-3 space-y-2">
          <div className="font-extrabold text-blue-800">Bên Trái</div>
          <label className="block space-y-1">
            <span className="flex justify-between"><span>Khối lượng m1</span><strong>{m1} kg</strong></span>
            <input type="range" min={5} max={60} step={5} value={m1} onChange={(e) => setM1(Number(e.target.value))} className="w-full" />
          </label>
          <label className="block space-y-1">
            <span className="flex justify-between"><span>Cánh tay đòn d1</span><strong>{d1.toFixed(1)} m</strong></span>
            <input type="range" min={0.5} max={4} step={0.5} value={d1} onChange={(e) => setD1(Number(e.target.value))} className="w-full" />
          </label>
        </div>

        <div className="rounded-xl border border-teal-500/30 bg-teal-500/5 p-3 space-y-2">
          <div className="font-extrabold text-teal-800">Bên Phải</div>
          <label className="block space-y-1">
            <span className="flex justify-between"><span>Khối lượng m2</span><strong>{m2} kg</strong></span>
            <input type="range" min={5} max={60} step={5} value={m2} onChange={(e) => setM2(Number(e.target.value))} className="w-full" />
          </label>
          <label className="block space-y-1">
            <span className="flex justify-between"><span>Cánh tay đòn d2</span><strong>{d2.toFixed(1)} m</strong></span>
            <input type="range" min={0.5} max={4} step={0.5} value={d2} onChange={(e) => setD2(Number(e.target.value))} className="w-full" />
          </label>
        </div>
      </div>
    </div>
  );
}
