import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { solveEclipse } from '../../domain/physics';

export function EclipseLab() {
  const [angle, setAngle] = useState(180);
  const [playing, setPlaying] = useState(false);
  const rafRef = useRef<number | null>(null);
  const lastRef = useRef(0);

  useEffect(() => {
    if (!playing) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }
    lastRef.current = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(60, now - lastRef.current);
      lastRef.current = now;
      setAngle((a) => (a + dt * 0.032) % 360);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [playing]);

  const { normAngle, rad, illumination: illum, eclipseType } = solveEclipse(angle);
  const ex = 265;
  const ey = 140;
  const mx = ex + 96 * Math.cos(rad);
  const my = ey + 96 * Math.sin(rad);
  const isSolar = eclipseType === 'solar';
  const isLunar = eclipseType === 'lunar';
  const litW = Math.max(0, illum * 76);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="lg:col-span-2 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 space-y-3">
        <div className="overflow-x-auto rounded-xl bg-slate-950 p-2">
          <svg viewBox="0 0 640 280" className="w-full min-w-[320px] h-auto" role="img" aria-label="Quỹ đạo Nhật thực Nguyệt thực">
            <rect x="6" y="6" width="446" height="268" rx={12} fill="#0f172a" />
            <circle cx="42" cy="140" r={38} fill="#f59e0b" opacity="0.28" />
            <circle cx="42" cy="140" r={24} fill="#fbbf24" />
            <text x="42" y="198" textAnchor="middle" fill="#fde68a" fontSize="11" fontWeight="bold">Mặt Trời</text>
            <polygon points={`${ex},${ey - 22} 446,${ey - 10} 446,${ey + 10} ${ex},${ey + 22}`} fill="#020617" opacity="0.72" />
            <circle cx={ex} cy={ey} r={96} fill="none" stroke="#475569" strokeDasharray="5 5" strokeWidth={1.5} />
            <circle cx={ex} cy={ey} r={22} fill="#2563eb" />
            <path d={`M${ex - 22} ${ey} A22 22 0 0 1 ${ex} ${ey - 22} L${ex} ${ey + 22} A22 22 0 0 1 ${ex - 22} ${ey}`} fill="#60a5fa" opacity="0.75" />
            <text x={ex} y={ey + 40} textAnchor="middle" fill="#cbd5e1" fontSize="11" fontWeight="bold">Trái Đất</text>
            {isSolar && <polygon points={`${mx},${my - 11} ${ex},${ey - 4} ${ex},${ey + 4} ${mx},${my + 11}`} fill="#000" opacity="0.82" />}
            <circle cx={mx} cy={my} r={12} fill={isLunar ? '#991b1b' : '#cbd5e1'} stroke={isSolar ? '#fbbf24' : '#f8fafc'} strokeWidth={1.8} />
            <text x={mx} y={my + 26} textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="bold">Mặt Trăng</text>

            <rect x="466" y="6" width="168" height="268" rx={12} fill="#0f172a" />
            <text x="550" y="34" textAnchor="middle" fill="#cbd5e1" fontSize="12" fontWeight="bold">Góc nhìn từ Trái Đất</text>
            {isSolar ? (
              <>
                <circle cx="550" cy="136" r={46} fill="#fbbf24" opacity="0.4" />
                <circle cx="550" cy="136" r={38} fill="#fef08a" />
                <circle cx="550" cy="136" r={35} fill="#020617" />
                <text x="550" y="214" textAnchor="middle" fill="#fde047" fontSize="12" fontWeight="bold">NHẬT THỰC!</text>
                <text x="550" y="232" textAnchor="middle" fill="#94a3b8" fontSize="11">Nhật hoa (Corona)</text>
              </>
            ) : (
              <>
                <circle cx="550" cy="136" r={38} fill="#1e293b" stroke="#475569" strokeWidth={1.5} />
                <clipPath id="sbMoonClip"><circle cx="550" cy="136" r={38} /></clipPath>
                <rect x={550 - litW / 2} y={98} width={litW} height={76} fill={isLunar ? '#dc2626' : '#f8fafc'} clipPath="url(#sbMoonClip)" />
                <text x="550" y="214" textAnchor="middle" fill="#f1f5f9" fontSize="12" fontWeight="bold">
                  {isLunar ? 'NGUYỆT THỰC' : `${Math.round(illum * 100)}% sáng`}
                </text>
                <text x="550" y="232" textAnchor="middle" fill="#94a3b8" fontSize="11">Góc: {Math.round(normAngle)}°</text>
              </>
            )}
          </svg>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-soft)] p-3 text-xs">
          <strong>
            {isSolar
              ? '🌑 Nhật thực (Solar Eclipse · New Moon): Mặt Trăng nằm thẳng hàng giữa Mặt Trời và Trái Đất!'
              : isLunar
                ? '🌕 Nguyệt thực (Lunar Eclipse · Full Moon): Trái Đất chắn nắng đổ bóng lên Mặt Trăng!'
                : `🌓 Pha Mặt Trăng hiện tại: ${Math.round(illum * 100)}% phần hướng về Trái Đất được chiếu sáng.`}
          </strong>
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 space-y-4">
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--primary)]">Điều khiển quỹ đạo</span>
        <div className="space-y-1">
          <div className="flex justify-between text-xs font-bold">
            <span>Góc quỹ đạo</span>
            <span className="font-mono text-[var(--primary)]">{Math.round(normAngle)}°</span>
          </div>
          <input type="range" min={0} max={360} step={1} value={Math.round(normAngle)} onChange={(e) => setAngle(parseFloat(e.target.value))} className="w-full accent-blue-600" />
        </div>
        <button type="button" onClick={() => setPlaying((p) => !p)} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] py-2.5 text-xs font-extrabold text-white cursor-pointer">
          {playing ? <Pause size={14} /> : <Play size={14} />}
          {playing ? 'Tạm dừng quỹ đạo' : 'Tự động quay (Play)'}
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => { setPlaying(false); setAngle(180); }} className="rounded-lg border border-[var(--border)] bg-[var(--bg)] py-2 text-xs font-bold cursor-pointer">🌑 Nhật thực 180°</button>
          <button type="button" onClick={() => { setPlaying(false); setAngle(0); }} className="rounded-lg border border-[var(--border)] bg-[var(--bg)] py-2 text-xs font-bold cursor-pointer">🌕 Nguyệt thực 0°</button>
          <button type="button" onClick={() => { setPlaying(false); setAngle(90); }} className="rounded-lg border border-[var(--border)] bg-[var(--bg)] py-2 text-xs font-bold cursor-pointer">🌓 Bán nguyệt 90°</button>
          <button type="button" onClick={() => { setPlaying(false); setAngle(270); }} className="rounded-lg border border-[var(--border)] bg-[var(--bg)] py-2 text-xs font-bold cursor-pointer">🌗 Cuối kỳ 270°</button>
        </div>
      </div>
    </div>
  );
}
