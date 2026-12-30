import { useState } from 'react';
import { solveLever } from '../../domain/physics';

export function LeverLab() {
  const [m1, setM1] = useState(6);
  const [d1, setD1] = useState(2);
  const [m2, setM2] = useState(3);
  const [d2, setD2] = useState(4);

  const {
    torqueLeft: tLeft,
    torqueRight: tRight,
    netTorque: tDiff,
    tiltDeg,
    balanced,
  } = solveLever({ m1, d1, m2, d2 });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="lg:col-span-2 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 space-y-3">
        <div className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2">
          <svg viewBox="0 0 640 278" className="w-full min-w-[320px] h-auto" role="img" aria-label="Mô phỏng đòn bẩy Archimedes">
            <line x1="40" y1="236" x2="600" y2="236" stroke="var(--border-strong)" strokeWidth={2} />
            <polygon points="320,164 292,236 348,236" fill="var(--primary)" opacity="0.9" />
            <text x="320" y="256" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="bold">Điểm tựa (Fulcrum)</text>
            <g transform={`rotate(${tiltDeg.toFixed(2)} 320 164)`}>
              <rect x="65" y="156" width="510" height="16" rx={8} fill="var(--ink)" />
              {[-5, -4, -3, -2, -1, 1, 2, 3, 4, 5].map((m) => {
                const tx = 320 + m * 46;
                return (
                  <g key={m}>
                    <line x1={tx} y1="158" x2={tx} y2="170" stroke="var(--card)" strokeWidth={2} />
                    <text x={tx} y="188" textAnchor="middle" fill="var(--muted)" fontSize="11" fontWeight="bold">{Math.abs(m)}m</text>
                  </g>
                );
              })}
              <rect x={320 - d1 * 46 - 24} y={156 - (26 + m1 * 3.5)} width={48} height={26 + m1 * 3.5} rx={6} fill="var(--c-physics)" />
              <text x={320 - d1 * 46} y={150 - (26 + m1 * 3.5) / 2} textAnchor="middle" fill="#fff" fontSize="12" fontWeight="bold">{m1}kg</text>
              <rect x={320 + d2 * 46 - 24} y={156 - (26 + m2 * 3.5)} width={48} height={26 + m2 * 3.5} rx={6} fill="var(--c-space)" />
              <text x={320 + d2 * 46} y={150 - (26 + m2 * 3.5) / 2} textAnchor="middle" fill="#fff" fontSize="12" fontWeight="bold">{m2}kg</text>
            </g>
            <circle cx="320" cy="164" r={6} fill="#fff" stroke="var(--primary)" strokeWidth={2.5} />
            <text x="320" y="28" textAnchor="middle" fill="var(--muted)" fontSize="12" fontWeight="bold">
              ĐÒN BẨY ARCHIMEDES · τ = m × g × d (g = 10 m/s²)
            </text>
          </svg>
        </div>
        <div className="grid grid-cols-3 gap-2.5 text-xs">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5">
            <div className="text-[11px] font-bold text-[var(--muted)]">MÔ-MEN TRÁI</div>
            <div className="font-mono text-sm font-black text-blue-600">{tLeft} N·m</div>
          </div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5">
            <div className="text-[11px] font-bold text-[var(--muted)]">MÔ-MEN PHẢI</div>
            <div className="font-mono text-sm font-black text-amber-600">{tRight} N·m</div>
          </div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5">
            <div className="text-[11px] font-bold text-[var(--muted)]">TRẠNG THÁI</div>
            <div className={`text-sm font-black ${balanced ? 'text-[var(--ok)]' : 'text-[var(--amber)]'}`}>
              {balanced ? 'CÂN BẰNG ✓' : tDiff < 0 ? 'Nghiêng TRÁI' : 'Nghiêng PHẢI'}
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 space-y-4">
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--primary)]">Chỉnh lực &amp; khoảng cách</span>
        <div className="flex flex-wrap gap-1.5">
          <button type="button" onClick={() => { setM1(6); setD1(2); setM2(3); setD2(4); }} className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-xs font-bold cursor-pointer">Lợi 2× lực</button>
          <button type="button" onClick={() => { setM1(5); setD1(3); setM2(5); setD2(3); }} className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-xs font-bold cursor-pointer">Cân 1:1</button>
          <button type="button" onClick={() => { setM1(8); setD1(4); setM2(3); setD2(2); }} className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-xs font-bold cursor-pointer">Nghiêng trái</button>
        </div>
        {[
          { label: 'Khối lượng trái (m₁)', val: `${m1} kg`, min: 1, max: 10, n: m1, set: setM1 },
          { label: 'Khoảng cách trái (d₁)', val: `${d1} m`, min: 1, max: 5, n: d1, set: setD1 },
          { label: 'Khối lượng phải (m₂)', val: `${m2} kg`, min: 1, max: 10, n: m2, set: setM2 },
          { label: 'Khoảng cách phải (d₂)', val: `${d2} m`, min: 1, max: 5, n: d2, set: setD2 },
        ].map((s) => (
          <div key={s.label} className="space-y-1">
            <div className="flex justify-between text-xs font-bold">
              <span>{s.label}</span>
              <span className="font-mono text-[var(--primary)]">{s.val}</span>
            </div>
            <input type="range" min={s.min} max={s.max} step={1} value={s.n} onChange={(e) => s.set(parseInt(e.target.value, 10))} className="w-full accent-blue-600" />
          </div>
        ))}
      </div>
    </div>
  );
}
