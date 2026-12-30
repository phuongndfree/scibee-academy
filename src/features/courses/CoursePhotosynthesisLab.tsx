import { useState } from 'react';
import { Droplets, Sun, Wind } from 'lucide-react';
import { simulatePhotosynthesis } from '../../domain/courses/photosynthesis';

export function CoursePhotosynthesisLab() {
  const [sunlightPct, setSunlightPct] = useState(80);
  const [co2Pct, setCo2Pct] = useState(70);
  const [stomataOpen, setStomataOpen] = useState(true);
  const [watered, setWatered] = useState(true);

  const state = simulatePhotosynthesis({ sunlightPct, co2Pct, stomataOpen, watered });
  const effectiveOpen = stomataOpen && watered;
  const bubbleCount = Math.min(6, Math.ceil(state.o2Rate / 18));
  const vaporCount = Math.min(5, Math.ceil(state.transpirationRate / 22));

  const statusTone =
    state.status === 'optimal'
      ? 'border-[var(--ok)] bg-[var(--ok-soft)] text-[var(--ok)]'
      : 'border-[var(--amber)] bg-[var(--amber-soft)] text-[var(--amber)]';

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-black text-[var(--ink)]">Lab Tương tác: Quang hợp &amp; Khí khổng</h2>
          <p className="text-xs text-[var(--muted)]">
            Thử kéo giảm ánh sáng, CO₂ hoặc đóng khí khổng để xem yếu tố giới hạn ảnh hưởng đến O₂ và thoát hơi nước.
          </p>
        </div>
        <span className={`rounded-full border px-3 py-1 text-xs font-extrabold ${statusTone}`}>
          {state.labelVi}
        </span>
      </div>

      {/* Live SVG Diagram */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 flex justify-center overflow-hidden">
        <svg viewBox="0 0 360 190" className="w-full max-w-md h-auto" role="img" aria-label="Mô phỏng lá cây quang hợp và khí khổng">
          <defs>
            <linearGradient id="leafGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={watered ? '#22c55e' : '#eab308'} />
              <stop offset="100%" stopColor={watered ? '#15803d' : '#a16207'} />
            </linearGradient>
          </defs>

          {/* Sun */}
          <circle cx="54" cy="40" r="22" fill="#f59e0b" opacity={0.18 + (sunlightPct / 100) * 0.82} />
          <circle cx="54" cy="40" r="14" fill="#fbbf24" opacity={0.25 + (sunlightPct / 100) * 0.75} />
          {sunlightPct > 10 && (
            <g stroke="#f59e0b" strokeWidth="2" strokeDasharray="4 4" opacity={sunlightPct / 100}>
              <line x1="76" y1="50" x2="145" y2="85" />
              <line x1="70" y1="62" x2="130" y2="105" />
            </g>
          )}
          <text x="54" y="76" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--muted)">
            Nắng {sunlightPct}%
          </text>

          {/* Leaf body */}
          <path d="M90 120 Q180 42 290 100 Q210 172 90 120 Z" fill="url(#leafGrad)" stroke="#14532d" strokeWidth="2.5" />
          <path d="M90 120 Q185 110 278 100" fill="none" stroke="#dcfce7" strokeWidth="2" />

          {/* Stomata pore on leaf underside */}
          <ellipse cx="190" cy="138" rx={effectiveOpen ? 16 : 12} ry={effectiveOpen ? 7 : 2} fill={effectiveOpen ? '#0f172a' : '#713f12'} />
          <text x="190" y="162" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--ink)">
            Khí khổng: {effectiveOpen ? 'MỞ' : 'ĐÓNG'}
          </text>

          {/* O2 Bubbles */}
          {Array.from({ length: bubbleCount }).map((_, i) => (
            <g key={`o2-${i}`}>
              <circle cx={190 + i * 18} cy={70 - (i % 3) * 14} r="6" fill="#bae6fd" stroke="#0284c7" strokeWidth="1.5" />
              <text x={190 + i * 18} y={73 - (i % 3) * 14} textAnchor="middle" fontSize="6" fontWeight="800" fill="#0369a1">
                O₂
              </text>
            </g>
          ))}

          {/* Water Vapor drops escaping */}
          {Array.from({ length: vaporCount }).map((_, i) => (
            <text key={`vap-${i}`} x={250 + i * 16} y={136 + (i % 2) * 12} fontSize="10" fill="#38bdf8" fontWeight="700">
              ~
            </text>
          ))}
          <text x="295" y="162" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0284c7">
            Hơi nước {state.transpirationRate}%
          </text>
        </svg>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <label className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-2">
          <div className="flex items-center justify-between font-bold text-[var(--ink)]">
            <span className="inline-flex items-center gap-1.5"><Sun size={14} className="text-[var(--amber)]" /> Cường độ ánh sáng</span>
            <span>{sunlightPct}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={sunlightPct}
            onChange={(e) => setSunlightPct(Number(e.target.value))}
            className="w-full accent-amber-500"
          />
        </label>

        <label className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-2">
          <div className="flex items-center justify-between font-bold text-[var(--ink)]">
            <span className="inline-flex items-center gap-1.5"><Wind size={14} className="text-[var(--primary)]" /> Nồng độ CO₂</span>
            <span>{co2Pct}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={co2Pct}
            onChange={(e) => setCo2Pct(Number(e.target.value))}
            className="w-full accent-blue-600"
          />
        </label>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setStomataOpen((v) => !v)}
          className={`rounded-xl border px-4 py-2 text-xs font-extrabold cursor-pointer ${
            stomataOpen
              ? 'border-[var(--ok)] bg-[var(--ok-soft)] text-[var(--ok)]'
              : 'border-[var(--bad)] bg-[var(--bad-soft)] text-[var(--bad)]'
          }`}
        >
          {stomataOpen ? 'Đóng khí khổng (Stomata)' : 'Mở khí khổng (Stomata)'}
        </button>

        <button
          type="button"
          onClick={() => setWatered((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-extrabold cursor-pointer ${
            watered
              ? 'border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]'
              : 'border-[var(--amber)] bg-[var(--amber-soft)] text-[var(--amber)]'
          }`}
        >
          <Droplets size={14} /> {watered ? 'Đất đủ nước (Tạo khô hạn)' : 'Đất khô hạn (Tưới nước lại)'}
        </button>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-3 gap-2.5 text-center">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
          <div className="text-[10px] font-bold text-[var(--muted)] uppercase">Tạo khí O₂</div>
          <div className="text-lg font-black text-[var(--primary)]">{state.o2Rate}%</div>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
          <div className="text-[10px] font-bold text-[var(--muted)] uppercase">Tạo Glucose</div>
          <div className="text-lg font-black text-[var(--ok)]">{state.glucoseRate}%</div>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
          <div className="text-[10px] font-bold text-[var(--muted)] uppercase">Thoát hơi nước</div>
          <div className="text-lg font-black text-[var(--cyan)]">{state.transpirationRate}%</div>
        </div>
      </div>

      <p className="rounded-xl bg-[var(--bg-soft)] p-3.5 text-xs text-[var(--ink-soft)] leading-relaxed">
        <strong>Kết luận khoa học:</strong> {state.explanationVi}
      </p>
    </div>
  );
}
