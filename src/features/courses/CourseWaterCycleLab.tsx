import { useState } from 'react';
import { CloudRain, Sun, Trees } from 'lucide-react';
import { simulateWaterCycle } from '../../domain/courses/waterCycle';

export function CourseWaterCycleLab() {
  const [solarHeatC, setSolarHeatC] = useState(28);
  const [altitudeCoolPct, setAltitudeCoolPct] = useState(70);
  const [forestCoverPct, setForestCoverPct] = useState(65);

  const res = simulateWaterCycle({ solarHeatC, altitudeCoolPct, forestCoverPct });
  const statusTone =
    res.status === 'balanced'
      ? 'border-[var(--ok)] bg-[var(--ok-soft)] text-[var(--ok)]'
      : res.status === 'flood_risk'
        ? 'border-[var(--bad)] bg-[var(--bad-soft)] text-[var(--bad)]'
        : 'border-[var(--amber)] bg-[var(--amber-soft)] text-[var(--amber)]';

  const rainDrops = Math.min(8, Math.ceil(res.precipitationRate / 13));
  const treeCount = Math.max(0, Math.round((forestCoverPct / 100) * 6));

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-black text-[var(--ink)]">Lab Trái đất: Vòng tuần hoàn Nước</h2>
          <p className="text-xs text-[var(--muted)]">
            Điều chỉnh nhiệt độ Mặt Trời, độ lạnh tầng mây và độ che phủ rừng để quan sát mưa, nước ngầm và nguy cơ lũ quét.
          </p>
        </div>
        <span className={`rounded-full border px-3 py-1 text-xs font-extrabold ${statusTone}`}>
          {res.labelVi}
        </span>
      </div>

      <div className="flex flex-wrap gap-2 text-xs">
        <button
          type="button"
          onClick={() => { setSolarHeatC(28); setAltitudeCoolPct(70); setForestCoverPct(75); }}
          className="rounded-lg border border-[var(--ok)] bg-[var(--ok-soft)] px-3 py-1.5 font-bold text-[var(--ok)] cursor-pointer"
        >
          Cân bằng sinh thái
        </button>
        <button
          type="button"
          onClick={() => { setSolarHeatC(40); setAltitudeCoolPct(90); setForestCoverPct(10); }}
          className="rounded-lg border border-[var(--bad)] bg-[var(--bad-soft)] px-3 py-1.5 font-bold text-[var(--bad)] cursor-pointer"
        >
          Chặt phá rừng (Lũ quét)
        </button>
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 flex justify-center">
        <svg viewBox="0 0 380 180" className="w-full max-w-md h-auto" role="img" aria-label="Mô phỏng vòng tuần hoàn nước và rừng phòng hộ">
          <rect x="0" y="0" width="380" height="125" fill={res.status === 'flood_risk' ? '#cbd5e1' : '#e0f2fe'} rx="8" />
          {/* Sun */}
          <circle cx="52" cy="36" r="18" fill="#f59e0b" opacity={0.35 + (solarHeatC / 45) * 0.65} />
          <text x="52" y="66" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#b45309">{solarHeatC}°C</text>

          {/* Cloud */}
          <ellipse cx="220" cy="40" rx="52" ry="20" fill={res.precipitationRate >= 55 ? '#64748b' : '#94a3b8'} />
          <ellipse cx="195" cy="44" rx="28" ry="15" fill={res.precipitationRate >= 55 ? '#64748b' : '#94a3b8'} />
          <text x="220" y="44" textAnchor="middle" fontSize="9" fontWeight="800" fill="#fff">
            Ngưng tụ {res.condensationRate}%
          </text>

          {/* Raindrops */}
          {Array.from({ length: rainDrops }).map((_, i) => (
            <line
              key={i}
              x1={182 + i * 11}
              y1={64 + (i % 2) * 8}
              x2={178 + i * 11}
              y2={84 + (i % 2) * 8}
              stroke="#0284c7"
              strokeWidth="2"
            />
          ))}

          {/* Ground & Lake */}
          <rect x="0" y="122" width="120" height="24" fill="#0284c7" />
          <text x="60" y="138" textAnchor="middle" fontSize="9" fontWeight="700" fill="#fff">Biển / Hồ</text>
          <rect x="120" y="122" width="260" height="24" fill="#78350f" />
          <rect x="0" y="146" width="380" height="30" fill="#1e3a8a" opacity={0.35 + (res.groundwaterPct / 100) * 0.65} rx="4" />
          <text x="190" y="165" textAnchor="middle" fontSize="10" fontWeight="800" fill="#ffffff">
            Tầng nước ngầm: {res.groundwaterPct}% · Chảy tràn: {res.runoffRiskPct}%
          </text>

          {/* Trees */}
          {Array.from({ length: treeCount }).map((_, i) => (
            <g key={i}>
              <rect x={160 + i * 32} y="106" width="5" height="16" fill="#713f12" />
              <polygon points={`${150 + i * 32},108 ${175 + i * 32},108 ${162.5 + i * 32},84`} fill="#15803d" />
            </g>
          ))}
        </svg>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <label className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 space-y-1.5">
          <span className="flex items-center justify-between font-bold"><span className="inline-flex items-center gap-1"><Sun size={13} className="text-amber-500" /> Nhiệt Mặt Trời</span><strong>{solarHeatC}°C</strong></span>
          <input type="range" min={10} max={45} value={solarHeatC} onChange={(e) => setSolarHeatC(Number(e.target.value))} className="w-full accent-amber-500" />
        </label>
        <label className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 space-y-1.5">
          <span className="flex items-center justify-between font-bold"><span className="inline-flex items-center gap-1"><CloudRain size={13} className="text-blue-600" /> Độ lạnh tầng mây</span><strong>{altitudeCoolPct}%</strong></span>
          <input type="range" min={10} max={100} value={altitudeCoolPct} onChange={(e) => setAltitudeCoolPct(Number(e.target.value))} className="w-full accent-blue-600" />
        </label>
        <label className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 space-y-1.5">
          <span className="flex items-center justify-between font-bold"><span className="inline-flex items-center gap-1"><Trees size={13} className="text-emerald-600" /> Độ che phủ rừng</span><strong>{forestCoverPct}%</strong></span>
          <input type="range" min={0} max={100} value={forestCoverPct} onChange={(e) => setForestCoverPct(Number(e.target.value))} className="w-full accent-emerald-600" />
        </label>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center text-xs">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5">
          <div className="text-[10px] font-bold text-[var(--muted)]">BAY HƠI</div>
          <div className="text-base font-black text-amber-600">{res.evaporationRate}%</div>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5">
          <div className="text-[10px] font-bold text-[var(--muted)]">MƯA</div>
          <div className="text-base font-black text-blue-600">{res.precipitationRate}%</div>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5">
          <div className="text-[10px] font-bold text-[var(--muted)]">NƯỚC NGẦM</div>
          <div className="text-base font-black text-emerald-600">{res.groundwaterPct}%</div>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5">
          <div className="text-[10px] font-bold text-[var(--muted)]">CHẢY TRÀN</div>
          <div className="text-base font-black text-rose-600">{res.runoffRiskPct}%</div>
        </div>
      </div>

      <p className="rounded-xl bg-[var(--bg-soft)] p-3 text-xs text-[var(--ink-soft)]">
        <strong>Kết luận khoa học:</strong> {res.explanationVi}
      </p>
    </div>
  );
}
