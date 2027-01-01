import { useState } from 'react';
import {
  MEDIUM_LABELS,
  simulateReflection,
  simulateRefraction,
  simulateShadow,
  type MediumId,
  type OpticsMode,
} from '../../domain/courses/optics';

export function CourseOpticsLab() {
  const [mode, setMode] = useState<OpticsMode>('reflection');
  const [angle, setAngle] = useState(40);
  const [pair, setPair] = useState<[MediumId, MediumId]>(['air', 'water']);
  const [objDist, setObjDist] = useState(25);

  const refl = simulateReflection(angle);
  const refr = simulateRefraction(angle, pair[0], pair[1]);
  const shad = simulateShadow(objDist, 60, 10);

  const objX = 32 + objDist * 4;
  const screenX = 340;
  const rawHalfShadowPx = (20 * (screenX - 32)) / (objX - 32);
  const halfShadowPx = Math.min(62, rawHalfShadowPx);

  const cx = 190;
  const cy = 95;
  const len = 75;
  const iRad = (angle * Math.PI) / 180;
  const inX = cx - Math.sin(iRad) * len;
  const inY = cy - Math.cos(iRad) * len;

  const rRad = ((refr.refractedDeg ?? angle) * Math.PI) / 180;
  const outX = cx + Math.sin(rRad) * len;
  const outY = refr.totalInternalReflection ? cy - Math.cos(iRad) * len : cy + Math.cos(rRad) * len;
  const reflX = cx + Math.sin(iRad) * len;
  const reflY = cy - Math.cos(iRad) * len;

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-black text-[var(--ink)]">Lab Quang học: Phản xạ, Khúc xạ &amp; Bóng tối</h2>
          <p className="text-xs text-[var(--muted)]">Tính toán trực tiếp bằng định luật phản xạ, định luật Snell và tam giác đồng dạng.</p>
        </div>
        <div className="flex flex-wrap gap-1.5 text-xs">
          {(
            [
              ['reflection', 'Phản xạ gương'],
              ['refraction', 'Khúc xạ ánh sáng'],
              ['shadow', 'Độ lớn bóng tối'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setMode(id)}
              className={`rounded-lg border px-2.5 py-1.5 font-bold cursor-pointer ${
                mode === id ? 'border-[var(--primary)] bg-[var(--primary)] text-white' : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-soft)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-slate-950 p-3 flex justify-center">
        {mode === 'shadow' ? (
          <svg viewBox="0 0 380 150" className="w-full max-w-md h-auto" role="img" aria-label="Mô phỏng độ lớn bóng tối">
            <circle cx="32" cy="75" r="14" fill="#fbbf24" />
            <text x="32" y="106" textAnchor="middle" fill="#fde68a" fontSize="9">Đèn pin</text>
            <line x1="32" y1="75" x2={screenX} y2={75 - halfShadowPx} stroke="#fde047" strokeWidth="1.5" strokeDasharray="4 4" />
            <line x1="32" y1="75" x2={screenX} y2={75 + halfShadowPx} stroke="#fde047" strokeWidth="1.5" strokeDasharray="4 4" />
            <rect x={objX} y="55" width="12" height="40" rx="2" fill="#38bdf8" />
            <text x={objX + 6} y="112" textAnchor="middle" fill="#7dd3fc" fontSize="9">{objDist} cm</text>
            <rect x={screenX} y="10" width="8" height="130" fill="#e2e8f0" />
            <rect x="336" y={75 - halfShadowPx} width="6" height={halfShadowPx * 2} fill="#020617" />
            <text x="315" y="140" textAnchor="end" fill="#f8fafc" fontSize="10" fontWeight="700">Bóng: {shad.shadowHeightCm} cm ({shad.magnification}×)</text>
          </svg>
        ) : (
          <svg viewBox="0 0 380 185" className="w-full max-w-md h-auto" role="img" aria-label="Sơ đồ tia sáng quang học">
            {mode === 'refraction' && (
              <>
                <rect x="10" y="10" width="360" height="85" fill={pair[0] === 'air' ? '#0f172a' : '#1e3a8a'} />
                <rect x="10" y="95" width="360" height="80" fill={pair[1] === 'water' ? '#0369a1' : pair[1] === 'glass' ? '#334155' : '#0f172a'} />
                <text x="20" y="26" fill="#94a3b8" fontSize="10">{MEDIUM_LABELS[pair[0]]}</text>
                <text x="20" y="168" fill="#bae6fd" fontSize="10">{MEDIUM_LABELS[pair[1]]}</text>
              </>
            )}
            {mode === 'reflection' && <rect x="40" y="95" width="300" height="10" fill="#94a3b8" rx="3" />}
            <line x1={cx} y1="15" x2={cx} y2="170" stroke="#64748b" strokeWidth="1.5" strokeDasharray="4 4" />
            <text x={cx + 6} y="24" fill="#cbd5e1" fontSize="9">Pháp tuyến</text>
            <line x1={inX} y1={inY} x2={cx} y2={cy} stroke="#fbbf24" strokeWidth="3" />
            <text x={inX} y={inY - 6} textAnchor="middle" fill="#fde047" fontSize="10" fontWeight="700">Tia tới {angle}°</text>
            {mode === 'reflection' ? (
              <>
                <line x1={cx} y1={cy} x2={reflX} y2={reflY} stroke="#38bdf8" strokeWidth="3" />
                <text x={reflX} y={reflY - 6} textAnchor="middle" fill="#7dd3fc" fontSize="10" fontWeight="700">Phản xạ {refl.reflectedDeg}°</text>
              </>
            ) : (
              <>
                <line x1={cx} y1={cy} x2={outX} y2={outY} stroke={refr.totalInternalReflection ? '#f87171' : '#34d399'} strokeWidth="3" />
                <text x={outX} y={refr.totalInternalReflection ? outY - 8 : outY + 12} textAnchor="middle" fill={refr.totalInternalReflection ? '#fca5a5' : '#6ee7b7'} fontSize="10" fontWeight="700">
                  {refr.totalInternalReflection ? 'Phản xạ toàn phần!' : `Khúc xạ ${refr.refractedDeg}°`}
                </text>
              </>
            )}
          </svg>
        )}
      </div>

      {mode === 'shadow' ? (
        <label className="block rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-xs space-y-1.5">
          <span className="flex justify-between font-bold"><span>Khoảng cách từ đèn tới vật</span><strong>{objDist} cm</strong></span>
          <input type="range" min={10} max={50} value={objDist} onChange={(e) => setObjDist(Number(e.target.value))} className="w-full accent-amber-500" />
        </label>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <label className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 space-y-1.5">
            <span className="flex justify-between font-bold"><span>Góc tới (so với pháp tuyến)</span><strong>{angle}°</strong></span>
            <input type="range" min={10} max={75} value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="w-full accent-blue-600" />
          </label>
          {mode === 'refraction' && (
            <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
              {(
                [
                  [['air', 'water'], 'Khí → Nước'],
                  [['air', 'glass'], 'Khí → Thủy tinh'],
                  [['glass', 'air'], 'Thủy tinh → Khí'],
                ] as const
              ).map(([p, label]) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => setPair([p[0], p[1]])}
                  className={`rounded-lg border px-2.5 py-1 font-bold cursor-pointer ${
                    pair[0] === p[0] && pair[1] === p[1] ? 'border-[var(--cyan)] bg-[var(--cyan-soft)] text-[var(--cyan)]' : 'border-[var(--border)] bg-[var(--card)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <p className="rounded-xl bg-[var(--bg-soft)] p-3 text-xs text-[var(--ink-soft)]">
        <strong>Kết luận khoa học:</strong>{' '}
        {mode === 'reflection' ? refl.summaryVi : mode === 'refraction' ? refr.explanationVi : shad.explanationVi}
      </p>
    </div>
  );
}
