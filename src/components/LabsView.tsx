import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import type { LabId } from '../types';

interface LabsViewProps {
  activeLab: LabId;
  onSelectLab: (lab: LabId) => void;
}

const R_BULB = 6;
const MATERIALS: Record<string, { label: string; short: string; r: number; conductor: boolean }> = {
  copper: { label: 'Dây đồng — Copper (0 Ω)', short: 'Đồng 0Ω', r: 0, conductor: true },
  graphite: { label: 'Than chì — Graphite (3 Ω)', short: 'Than 3Ω', r: 3, conductor: true },
  saltwater: { label: 'Nước muối — Salt water (6 Ω)', short: 'N.muối 6Ω', r: 6, conductor: true },
  plastic: { label: 'Nhựa — Plastic (Cách điện)', short: 'Nhựa (∞)', r: Infinity, conductor: false },
  wood: { label: 'Gỗ khô — Dry wood (Cách điện)', short: 'Gỗ (∞)', r: Infinity, conductor: false },
};

export function LabsView({ activeLab, onSelectLab }: LabsViewProps) {
  // Lab 1: Circuit
  const [cMode, setCMode] = useState<'series' | 'parallel'>('parallel');
  const [voltage, setVoltage] = useState(6);
  const [switchOn, setSwitchOn] = useState(true);
  const [b1Ok, setB1Ok] = useState(true);
  const [b2Ok, setB2Ok] = useState(true);
  const [matKey, setMatKey] = useState('copper');
  const [ch1Msg, setCh1Msg] = useState('');

  // Lab 2: Lever
  const [m1, setM1] = useState(6);
  const [d1, setD1] = useState(2);
  const [m2, setM2] = useState(3);
  const [d2, setD2] = useState(4);

  // Lab 3: Eclipse
  const [angle, setAngle] = useState(180);
  const [playing, setPlaying] = useState(false);
  const rafRef = useRef<number | null>(null);
  const lastRef = useRef(0);

  useEffect(() => {
    if (!playing || activeLab !== 'eclipse') {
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
  }, [playing, activeLab]);

  // Physics calculations for Circuit
  const mat = MATERIALS[matKey];
  let iTotal = 0;
  let i1 = 0;
  let i2 = 0;
  let p1 = 0;
  let p2 = 0;
  let vBranch = 0;
  if (switchOn && mat.conductor) {
    if (cMode === 'series') {
      if (b1Ok && b2Ok) {
        const I = voltage / (mat.r + R_BULB * 2);
        iTotal = I;
        i1 = I;
        i2 = I;
        p1 = I * I * R_BULB;
        p2 = p1;
        vBranch = I * R_BULB;
      }
    } else {
      const n = (b1Ok ? 1 : 0) + (b2Ok ? 1 : 0);
      if (n > 0) {
        const rPar = n === 2 ? R_BULB / 2 : R_BULB;
        iTotal = voltage / (mat.r + rPar);
        vBranch = iTotal * rPar;
        i1 = b1Ok ? vBranch / R_BULB : 0;
        i2 = b2Ok ? vBranch / R_BULB : 0;
        p1 = i1 * i1 * R_BULB;
        p2 = i2 * i2 * R_BULB;
      }
    }
  }

  const speedFor = (c: number) => (c > 0.01 ? `${Math.max(0.28, Math.min(2.2, 1.2 / c)).toFixed(2)}s` : '0s');
  const matStroke = mat.conductor ? (mat.r === 0 ? 'var(--ok)' : 'var(--amber)') : 'var(--bad)';

  function renderBulb(x: number, y: number, label: string, intact: boolean, power: number, toggle: () => void) {
    const ratio = power > 0.01 ? Math.min(1, power / 13.5) : 0;
    const glowR = 26 + 24 * ratio;
    const glowOp = 0.2 + 0.7 * ratio;
    return (
      <g style={{ cursor: 'pointer' }} onClick={toggle}>
        {intact && power > 0.01 && <circle cx={x} cy={y} r={glowR} fill="url(#sbBulbGlow)" opacity={glowOp} />}
        <circle
          cx={x}
          cy={y}
          r={23}
          fill="var(--card)"
          stroke={intact ? (power > 0.01 ? 'var(--amber)' : 'var(--ink)') : 'var(--bad)'}
          strokeWidth={2.6}
        />
        {intact ? (
          <path
            d={`M${x - 9} ${y + 6} L${x - 4} ${y - 6} L${x} ${y + 2} L${x + 4} ${y - 6} L${x + 9} ${y + 6}`}
            fill="none"
            stroke={power > 0.01 ? 'var(--amber)' : 'var(--muted)'}
            strokeWidth={2.4}
            strokeLinejoin="round"
          />
        ) : (
          <>
            <line x1={x - 9} y1={y - 9} x2={x + 9} y2={y + 9} stroke="var(--bad)" strokeWidth={3} />
            <line x1={x + 9} y1={y - 9} x2={x - 9} y2={y + 9} stroke="var(--bad)" strokeWidth={3} />
          </>
        )}
        <text x={x} y={y + 42} textAnchor="middle" fill={intact ? 'var(--ink)' : 'var(--bad)'} fontSize="12" fontWeight="bold">
          {label}
          {intact ? '' : ' (Đứt)'}
        </text>
        <text x={x} y={y + 57} textAnchor="middle" fill="var(--muted)" fontSize="11">
          {intact ? `${power.toFixed(2)} W` : 'Bấm để sửa'}
        </text>
      </g>
    );
  }

  // Torque calculations for Lever
  const tLeft = m1 * 10 * d1;
  const tRight = m2 * 10 * d2;
  const tDiff = tRight - tLeft;
  const tiltDeg = Math.max(-16, Math.min(16, tDiff * 0.08));
  const balanced = Math.abs(tDiff) < 0.01;

  // Eclipse calculations
  const normAngle = ((angle % 360) + 360) % 360;
  const rad = (normAngle * Math.PI) / 180;
  const ex = 265;
  const ey = 140;
  const mx = ex + 96 * Math.cos(rad);
  const my = ey + 96 * Math.sin(rad);
  const isSolar = Math.abs(normAngle - 180) <= 12;
  const isLunar = normAngle <= 12 || normAngle >= 348;
  const illum = (1 + Math.cos(rad)) / 2;
  const litW = Math.max(0, illum * 76);

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--primary)]">
            Mô phỏng Khoa học tương tác thời gian thực
          </span>
          <h1 className="text-xl font-black text-[var(--ink)]">3 Lab Vật lý &amp; Thiên văn — Hiểu bản chất thật</h1>
          <p className="text-xs text-[var(--muted)]">Tính toán trực tiếp bằng công thức vật lý (Định luật Ohm, Mô-men lực, Hình học bóng tối).</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(
            [
              ['circuit', '⚡ 1. Mạch điện (Ohm)'],
              ['lever', '⚖ 2. Đòn bẩy (Torque)'],
              ['eclipse', '🌑 3. Nhật thực & Pha Trăng'],
            ] as const
          ).map(([id, lbl]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                if (id !== 'eclipse') setPlaying(false);
                onSelectLab(id);
              }}
              className={`rounded-xl border px-3.5 py-2 text-xs font-bold cursor-pointer transition ${
                activeLab === id
                  ? 'border-[var(--primary)] bg-[var(--primary)] text-white shadow-xs'
                  : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-soft)] hover:border-[var(--primary)]'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      {/* LAB 1: CIRCUIT */}
      {activeLab === 'circuit' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 space-y-3">
            <div className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2">
              <svg viewBox="0 0 640 318" className="w-full min-w-[320px] h-auto" role="img" aria-label="Sơ đồ mạch điện định luật Ohm">
                <defs>
                  <radialGradient id="sbBulbGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#fde047" stopOpacity="0.95" />
                    <stop offset="60%" stopColor="#f59e0b" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                  </radialGradient>
                </defs>
                {cMode === 'series' ? (
                  <>
                    <rect x="80" y="62" width="460" height="204" fill="none" stroke="var(--ink)" strokeWidth={3} rx={6} />
                    {iTotal > 0.01 && (
                      <path
                        className="wire-flow"
                        style={{ '--flow-speed': speedFor(iTotal) } as React.CSSProperties}
                        d="M80 140 L80 62 L540 62 L540 266 L80 266 L80 190"
                        fill="none"
                        stroke="var(--primary)"
                        strokeWidth={4}
                      />
                    )}
                    {renderBulb(240, 62, 'B1 (6Ω)', b1Ok, p1, () => setB1Ok((v) => !v))}
                    {renderBulb(420, 62, 'B2 (6Ω)', b2Ok, p2, () => setB2Ok((v) => !v))}
                    <text x="320" y="26" textAnchor="middle" fill="var(--muted)" fontSize="12" fontWeight="bold">
                      MẠCH NỐI TIẾP (SERIES) · Bấm trực tiếp lên đèn để làm đứt/sửa
                    </text>
                  </>
                ) : (
                  <>
                    <path d="M80 140 L80 62 L515 62 L515 266 L80 266 L80 190" fill="none" stroke="var(--ink)" strokeWidth={3} />
                    <line x1="310" y1="62" x2="310" y2="266" stroke="var(--ink)" strokeWidth={3} />
                    {iTotal > 0.01 && (
                      <>
                        <path
                          className="wire-flow"
                          style={{ '--flow-speed': speedFor(iTotal) } as React.CSSProperties}
                          d="M80 140 L80 62 L310 62"
                          fill="none"
                          stroke="var(--primary)"
                          strokeWidth={4}
                        />
                        <path
                          className="wire-flow"
                          style={{ '--flow-speed': speedFor(iTotal) } as React.CSSProperties}
                          d="M310 266 L80 266 L80 190"
                          fill="none"
                          stroke="var(--primary)"
                          strokeWidth={4}
                        />
                      </>
                    )}
                    {i1 > 0.01 && (
                      <path
                        className="wire-flow"
                        style={{ '--flow-speed': speedFor(i1) } as React.CSSProperties}
                        d="M310 62 L310 266"
                        fill="none"
                        stroke="var(--primary)"
                        strokeWidth={3.6}
                      />
                    )}
                    {i2 > 0.01 && (
                      <path
                        className="wire-flow"
                        style={{ '--flow-speed': speedFor(i2) } as React.CSSProperties}
                        d="M515 62 L515 266"
                        fill="none"
                        stroke="var(--primary)"
                        strokeWidth={3.6}
                      />
                    )}
                    {renderBulb(310, 154, 'B1 (6Ω)', b1Ok, p1, () => setB1Ok((v) => !v))}
                    {renderBulb(515, 154, 'B2 (6Ω)', b2Ok, p2, () => setB2Ok((v) => !v))}
                    <text x="320" y="26" textAnchor="middle" fill="var(--muted)" fontSize="12" fontWeight="bold">
                      MẠCH SONG SONG (PARALLEL) · Bấm trực tiếp lên đèn để làm đứt/sửa
                    </text>
                  </>
                )}

                {/* Battery */}
                <line x1="80" y1="62" x2="80" y2="140" stroke="var(--ink)" strokeWidth={3} />
                <line x1="80" y1="190" x2="80" y2="266" stroke="var(--ink)" strokeWidth={3} />
                <line x1="56" y1="140" x2="104" y2="140" stroke="var(--primary)" strokeWidth={5} />
                <line x1="66" y1="156" x2="94" y2="156" stroke="var(--ink)" strokeWidth={3} />
                <line x1="56" y1="172" x2="104" y2="172" stroke="var(--primary)" strokeWidth={5} />
                <line x1="66" y1="190" x2="94" y2="190" stroke="var(--ink)" strokeWidth={3} />
                <text x="14" y="162" fill="var(--ink)" fontSize="13" fontWeight="bold">{voltage.toFixed(1)} V</text>
                <text x="16" y="179" fill="var(--muted)" fontSize="12">Nguồn</text>

                {/* Switch */}
                <g style={{ cursor: 'pointer' }} onClick={() => setSwitchOn((v) => !v)}>
                  <circle cx="155" cy="266" r={5} fill="var(--ink)" />
                  <circle cx="205" cy="266" r={5} fill="var(--ink)" />
                  <line
                    x1="155"
                    y1="266"
                    x2={switchOn ? 205 : 194}
                    y2={switchOn ? 266 : 240}
                    stroke={switchOn ? 'var(--ok)' : 'var(--bad)'}
                    strokeWidth={4.2}
                    strokeLinecap="round"
                  />
                  <text x="180" y="294" textAnchor="middle" fill={switchOn ? 'var(--ok)' : 'var(--bad)'} fontSize="12" fontWeight="bold">
                    S0 ({switchOn ? 'ĐÓNG' : 'MỞ'})
                  </text>
                </g>

                {/* Material slot */}
                <rect x="252" y="248" width="126" height="36" rx={8} fill="var(--card)" stroke={matStroke} strokeWidth={2.5} />
                <text x="315" y="270" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="bold">{mat.short}</text>
              </svg>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5">
                <div className="text-[11px] font-bold text-[var(--muted)]">HIỆU ĐIỆN THẾ</div>
                <div className="font-mono text-sm font-black">{voltage.toFixed(1)} V</div>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5">
                <div className="text-[11px] font-bold text-[var(--muted)]">DÒNG TỔNG (I)</div>
                <div className="font-mono text-sm font-black text-[var(--primary)]">{iTotal.toFixed(2)} A</div>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5">
                <div className="text-[11px] font-bold text-[var(--muted)]">CÔNG SUẤT B1</div>
                <div className="font-mono text-sm font-black">{b1Ok ? `${p1.toFixed(2)} W` : 'Hở mạch'}</div>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5">
                <div className="text-[11px] font-bold text-[var(--muted)]">CÔNG SUẤT B2</div>
                <div className="font-mono text-sm font-black">{b2Ok ? `${p2.toFixed(2)} W` : 'Hở mạch'}</div>
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-soft)] p-3 text-xs">
              {!switchOn ? (
                <strong>🔴 Công tắc S0 đang mở → Không có vòng kín (I = 0.00 A).</strong>
              ) : !mat.conductor ? (
                <strong>🔴 {mat.label} là chất cách điện → Chặn dòng điện (I = 0.00 A).</strong>
              ) : cMode === 'series' && (!b1Ok || !b2Ok) ? (
                <strong>🔴 Đứt 1 bóng trong mạch nối tiếp → Cả hai bóng đều tắt!</strong>
              ) : cMode === 'parallel' && (!b1Ok || !b2Ok) && (b1Ok || b2Ok) ? (
                <strong>
                  🟢 Đứt {b1Ok ? 'B2' : 'B1'} trong mạch song song → {b1Ok ? 'B1' : 'B2'} VẪN SÁNG{' '}
                  {matKey === 'copper' ? 'nguyên độ sáng!' : `(${(b1Ok ? p1 : p2).toFixed(2)} W)!`}
                </strong>
              ) : (
                <strong>
                  🟢 Mạch {cMode === 'series' ? 'nối tiếp' : 'song song'} đang chạy · U nhánh = {vBranch.toFixed(2)} V · I tổng = {iTotal.toFixed(2)} A.
                </strong>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--primary)]">Bảng điều khiển</span>
              <button
                type="button"
                onClick={() => {
                  setCMode('parallel');
                  setVoltage(6);
                  setSwitchOn(true);
                  setB1Ok(true);
                  setB2Ok(true);
                  setMatKey('copper');
                  setCh1Msg('');
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-xs font-bold cursor-pointer"
              >
                <RotateCcw size={12} /> Đặt lại
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setCMode('series')}
                className={`rounded-lg border py-2 text-xs font-bold cursor-pointer ${
                  cMode === 'series' ? 'border-[var(--primary)] bg-[var(--primary)] text-white' : 'border-[var(--border)] bg-[var(--bg)]'
                }`}
              >
                Nối tiếp
              </button>
              <button
                type="button"
                onClick={() => setCMode('parallel')}
                className={`rounded-lg border py-2 text-xs font-bold cursor-pointer ${
                  cMode === 'parallel' ? 'border-[var(--primary)] bg-[var(--primary)] text-white' : 'border-[var(--border)] bg-[var(--bg)]'
                }`}
              >
                Song song
              </button>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold">
                <span>Nguồn pin (U)</span>
                <span className="font-mono text-[var(--primary)]">{voltage.toFixed(1)} V</span>
              </div>
              <input type="range" min={1.5} max={9} step={1.5} value={voltage} onChange={(e) => setVoltage(parseFloat(e.target.value))} className="w-full accent-blue-600" />
            </div>
            <div className="space-y-2 text-xs">
              <button type="button" onClick={() => setSwitchOn((v) => !v)} className="flex w-full justify-between rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 font-bold cursor-pointer">
                <span>Công tắc S0</span>
                <span className={switchOn ? 'text-[var(--ok)]' : 'text-[var(--bad)]'}>{switchOn ? 'BẬT' : 'TẮT'}</span>
              </button>
              <button type="button" onClick={() => setB1Ok((v) => !v)} className="flex w-full justify-between rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 font-bold cursor-pointer">
                <span>Bóng B1</span>
                <span className={b1Ok ? 'text-[var(--ok)]' : 'text-[var(--bad)]'}>{b1Ok ? 'Bình thường' : 'Đứt dây tóc'}</span>
              </button>
              <button type="button" onClick={() => setB2Ok((v) => !v)} className="flex w-full justify-between rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 font-bold cursor-pointer">
                <span>Bóng B2</span>
                <span className={b2Ok ? 'text-[var(--ok)]' : 'text-[var(--bad)]'}>{b2Ok ? 'Bình thường' : 'Đứt dây tóc'}</span>
              </button>
            </div>
            <label className="block space-y-1 text-xs font-bold">
              Vật mẫu trên dây chính
              <select value={matKey} onChange={(e) => setMatKey(e.target.value)} className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--ink)]">
                {Object.entries(MATERIALS).map(([k, m]) => (
                  <option key={k} value={k}>{m.label}</option>
                ))}
              </select>
            </label>
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-soft)] p-3 text-xs space-y-2">
              <div className="font-bold">Thử thách nhanh: Đứt B1 ở mạch Song song (Đồng) thì B2 thế nào?</div>
              <div className="flex flex-wrap gap-1.5">
                <button type="button" onClick={() => setCh1Msg('✓ Đúng! Công suất B2 giữ nguyên 6.00 W.')} className="rounded border border-[var(--border)] bg-[var(--card)] px-2 py-1 font-semibold cursor-pointer">Không đổi</button>
                <button type="button" onClick={() => setCh1Msg('✕ Chưa đúng — hãy bấm đứt B1 để xem!')} className="rounded border border-[var(--border)] bg-[var(--card)] px-2 py-1 font-semibold cursor-pointer">Tắt theo</button>
              </div>
              {ch1Msg && <div className="font-bold text-[var(--primary)]">{ch1Msg}</div>}
            </div>
          </div>
        </div>
      )}

      {/* LAB 2: LEVER */}
      {activeLab === 'lever' && (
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
      )}

      {/* LAB 3: ECLIPSE */}
      {activeLab === 'eclipse' && (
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
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] py-2.5 text-xs font-extrabold text-white cursor-pointer"
            >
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
      )}
    </div>
  );
}
