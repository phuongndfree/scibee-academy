import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { MATERIALS, solveCircuit } from '../../domain/physics';

export function CircuitLab() {
  const [cMode, setCMode] = useState<'series' | 'parallel'>('parallel');
  const [voltage, setVoltage] = useState(6);
  const [switchOn, setSwitchOn] = useState(true);
  const [b1Ok, setB1Ok] = useState(true);
  const [b2Ok, setB2Ok] = useState(true);
  const [matKey, setMatKey] = useState('copper');
  const [ch1Msg, setCh1Msg] = useState('');

  const mat = MATERIALS[matKey] ?? MATERIALS.copper;
  const { iTotal, i1, i2, p1, p2, vBranch } = solveCircuit({
    mode: cMode,
    voltage,
    switchOn,
    b1Ok,
    b2Ok,
    matKey,
  });

  const speedFor = (c: number) => (c > 0.01 ? `${Math.max(0.28, Math.min(2.2, 1.2 / c)).toFixed(2)}s` : '0s');
  const matStroke = mat.conductor ? (mat.r === 0 ? 'var(--ok)' : 'var(--amber)') : 'var(--bad)';

  function renderBulb(
    x: number,
    y: number,
    label: string,
    intact: boolean,
    power: number,
    toggle: () => void,
    labelSide: 'bottom' | 'right' = 'bottom'
  ) {
    const ratio = power > 0.01 ? Math.min(1, power / 13.5) : 0;
    const glowR = 26 + 24 * ratio;
    const glowOp = 0.2 + 0.7 * ratio;
    const tx = labelSide === 'right' ? x + 32 : x;
    const ty1 = labelSide === 'right' ? y - 3 : y + 42;
    const ty2 = labelSide === 'right' ? y + 13 : y + 57;
    const anchor = labelSide === 'right' ? 'start' : 'middle';
    return (
      <g style={{ cursor: 'pointer' }} onClick={toggle}>
        {intact && power > 0.01 && <circle cx={x} cy={y} r={glowR} fill="url(#sbBulbGlow)" opacity={glowOp} />}
        <circle cx={x} cy={y} r={23} fill="var(--card)" stroke={intact ? (power > 0.01 ? 'var(--amber)' : 'var(--ink)') : 'var(--bad)'} strokeWidth={2.6} />
        {intact ? (
          <path d={`M${x - 9} ${y + 6} L${x - 4} ${y - 6} L${x} ${y + 2} L${x + 4} ${y - 6} L${x + 9} ${y + 6}`} fill="none" stroke={power > 0.01 ? 'var(--amber)' : 'var(--muted)'} strokeWidth={2.4} strokeLinejoin="round" />
        ) : (
          <>
            <line x1={x - 9} y1={y - 9} x2={x + 9} y2={y + 9} stroke="var(--bad)" strokeWidth={3} />
            <line x1={x + 9} y1={y - 9} x2={x - 9} y2={y + 9} stroke="var(--bad)" strokeWidth={3} />
          </>
        )}
        <text x={tx} y={ty1} textAnchor={anchor} fill={intact ? 'var(--ink)' : 'var(--bad)'} fontSize="12" fontWeight="bold">
          {label}{intact ? '' : ' (Đứt)'}
        </text>
        <text x={tx} y={ty2} textAnchor={anchor} fill="var(--muted)" fontSize="11">
          {intact ? `${power.toFixed(2)} W` : 'Bấm để sửa'}
        </text>
      </g>
    );
  }

  return (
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
                  <path className="wire-flow" style={{ '--flow-speed': speedFor(iTotal) } as React.CSSProperties} d="M80 140 L80 62 L540 62 L540 266 L80 266 L80 190" fill="none" stroke="var(--primary)" strokeWidth={4} />
                )}
                {renderBulb(225, 62, 'B1 (6Ω)', b1Ok, p1, () => setB1Ok((v) => !v))}
                {renderBulb(410, 62, 'B2 (6Ω)', b2Ok, p2, () => setB2Ok((v) => !v))}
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
                    <path className="wire-flow" style={{ '--flow-speed': speedFor(iTotal) } as React.CSSProperties} d="M80 140 L80 62 L310 62" fill="none" stroke="var(--primary)" strokeWidth={4} />
                    <path className="wire-flow" style={{ '--flow-speed': speedFor(iTotal) } as React.CSSProperties} d="M310 266 L80 266 L80 190" fill="none" stroke="var(--primary)" strokeWidth={4} />
                  </>
                )}
                {i1 > 0.01 && <path className="wire-flow" style={{ '--flow-speed': speedFor(i1) } as React.CSSProperties} d="M310 62 L310 266" fill="none" stroke="var(--primary)" strokeWidth={3.6} />}
                {i2 > 0.01 && <path className="wire-flow" style={{ '--flow-speed': speedFor(i2) } as React.CSSProperties} d="M515 62 L515 266" fill="none" stroke="var(--primary)" strokeWidth={3.6} />}
                {renderBulb(310, 154, 'B1 (6Ω)', b1Ok, p1, () => setB1Ok((v) => !v), 'right')}
                {renderBulb(515, 154, 'B2 (6Ω)', b2Ok, p2, () => setB2Ok((v) => !v), 'right')}
                <text x="320" y="26" textAnchor="middle" fill="var(--muted)" fontSize="12" fontWeight="bold">
                  MẠCH SONG SONG (PARALLEL) · Bấm trực tiếp lên đèn để làm đứt/sửa
                </text>
              </>
            )}

            <line x1="80" y1="62" x2="80" y2="140" stroke="var(--ink)" strokeWidth={3} />
            <line x1="80" y1="190" x2="80" y2="266" stroke="var(--ink)" strokeWidth={3} />
            <line x1="56" y1="140" x2="104" y2="140" stroke="var(--primary)" strokeWidth={5} />
            <line x1="66" y1="156" x2="94" y2="156" stroke="var(--ink)" strokeWidth={3} />
            <line x1="56" y1="172" x2="104" y2="172" stroke="var(--primary)" strokeWidth={5} />
            <line x1="66" y1="190" x2="94" y2="190" stroke="var(--ink)" strokeWidth={3} />
            <text x="14" y="162" fill="var(--ink)" fontSize="13" fontWeight="bold">{voltage.toFixed(1)} V</text>
            <text x="16" y="179" fill="var(--muted)" fontSize="12">Nguồn</text>

            <g style={{ cursor: 'pointer' }} onClick={() => setSwitchOn((v) => !v)}>
              <circle cx="155" cy="266" r={5} fill="var(--ink)" />
              <circle cx="205" cy="266" r={5} fill="var(--ink)" />
              <line x1="155" y1="266" x2={switchOn ? 205 : 194} y2={switchOn ? 266 : 240} stroke={switchOn ? 'var(--ok)' : 'var(--bad)'} strokeWidth={4.2} strokeLinecap="round" />
              <text x="180" y="294" textAnchor="middle" fill={switchOn ? 'var(--ok)' : 'var(--bad)'} fontSize="12" fontWeight="bold">
                S0 ({switchOn ? 'ĐÓNG' : 'MỞ'})
              </text>
            </g>

            <rect x="252" y="248" width="126" height="36" rx={8} fill="var(--card)" stroke={matStroke} strokeWidth={2.5} />
            <text x="315" y="270" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="bold">{mat.short}</text>
          </svg>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5"><div className="text-[11px] font-bold text-[var(--muted)]">HIỆU ĐIỆN THẾ</div><div className="font-mono text-sm font-black">{voltage.toFixed(1)} V</div></div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5"><div className="text-[11px] font-bold text-[var(--muted)]">DÒNG TỔNG (I)</div><div className="font-mono text-sm font-black text-[var(--primary)]">{iTotal.toFixed(2)} A</div></div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5"><div className="text-[11px] font-bold text-[var(--muted)]">CÔNG SUẤT B1</div><div className="font-mono text-sm font-black">{b1Ok ? `${p1.toFixed(2)} W` : 'Hở mạch'}</div></div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5"><div className="text-[11px] font-bold text-[var(--muted)]">CÔNG SUẤT B2</div><div className="font-mono text-sm font-black">{b2Ok ? `${p2.toFixed(2)} W` : 'Hở mạch'}</div></div>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-soft)] p-3 text-xs">
          {!switchOn ? (
            <strong>🔴 Công tắc S0 đang mở → Không có vòng kín (I = 0.00 A).</strong>
          ) : !mat.conductor ? (
            <strong>🔴 {mat.label} là chất cách điện → Chặn dòng điện (I = 0.00 A).</strong>
          ) : cMode === 'series' && (!b1Ok || !b2Ok) ? (
            <strong>🔴 Đứt 1 bóng trong mạch nối tiếp → Cả hai bóng đều tắt!</strong>
          ) : cMode === 'parallel' && (!b1Ok || !b2Ok) && (b1Ok || b2Ok) ? (
            <strong>🟢 Đứt {b1Ok ? 'B2' : 'B1'} trong mạch song song → {b1Ok ? 'B1' : 'B2'} VẪN SÁNG {matKey === 'copper' ? 'nguyên độ sáng!' : `(${(b1Ok ? p1 : p2).toFixed(2)} W)!`}</strong>
          ) : (
            <strong>🟢 Mạch {cMode === 'series' ? 'nối tiếp' : 'song song'} đang chạy · U nhánh = {vBranch.toFixed(2)} V · I tổng = {iTotal.toFixed(2)} A.</strong>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--primary)]">Bảng điều khiển</span>
          <button type="button" onClick={() => { setCMode('parallel'); setVoltage(6); setSwitchOn(true); setB1Ok(true); setB2Ok(true); setMatKey('copper'); setCh1Msg(''); }} className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-xs font-bold cursor-pointer">
            <RotateCcw size={12} /> Đặt lại
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => setCMode('series')} className={`rounded-lg border py-2 text-xs font-bold cursor-pointer ${cMode === 'series' ? 'border-[var(--primary)] bg-[var(--primary)] text-white' : 'border-[var(--border)] bg-[var(--bg)]'}`}>Nối tiếp</button>
          <button type="button" onClick={() => setCMode('parallel')} className={`rounded-lg border py-2 text-xs font-bold cursor-pointer ${cMode === 'parallel' ? 'border-[var(--primary)] bg-[var(--primary)] text-white' : 'border-[var(--border)] bg-[var(--bg)]'}`}>Song song</button>
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-xs font-bold"><span>Nguồn pin (U)</span><span className="font-mono text-[var(--primary)]">{voltage.toFixed(1)} V</span></div>
          <input type="range" min={1.5} max={9} step={1.5} value={voltage} onChange={(e) => setVoltage(parseFloat(e.target.value))} className="w-full accent-blue-600" />
        </div>
        <div className="space-y-2 text-xs">
          <button type="button" onClick={() => setSwitchOn((v) => !v)} className="flex w-full justify-between rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 font-bold cursor-pointer"><span>Công tắc S0</span><span className={switchOn ? 'text-[var(--ok)]' : 'text-[var(--bad)]'}>{switchOn ? 'BẬT' : 'TẮT'}</span></button>
          <button type="button" onClick={() => setB1Ok((v) => !v)} className="flex w-full justify-between rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 font-bold cursor-pointer"><span>Bóng B1</span><span className={b1Ok ? 'text-[var(--ok)]' : 'text-[var(--bad)]'}>{b1Ok ? 'Bình thường' : 'Đứt dây tóc'}</span></button>
          <button type="button" onClick={() => setB2Ok((v) => !v)} className="flex w-full justify-between rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 font-bold cursor-pointer"><span>Bóng B2</span><span className={b2Ok ? 'text-[var(--ok)]' : 'text-[var(--bad)]'}>{b2Ok ? 'Bình thường' : 'Đứt dây tóc'}</span></button>
        </div>
        <label className="block space-y-1 text-xs font-bold">
          Vật mẫu trên dây chính
          <select value={matKey} onChange={(e) => setMatKey(e.target.value)} className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--ink)]">
            {Object.entries(MATERIALS).map(([k, m]) => <option key={k} value={k}>{m.label}</option>)}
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
  );
}
