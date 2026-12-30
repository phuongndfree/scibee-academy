import { useState } from 'react';
import { bulbCount, describe, simulate, type BulbState } from '../../domain/courses/circuit';
import type { CircuitId } from '../../domain/courses/types';

const NAMES: Record<CircuitId, string> = {
  simple: 'Mạch một đèn',
  series: 'Hai đèn nối tiếp',
  parallel: 'Hai đèn song song',
};
const fresh = (id: CircuitId) => Array.from({ length: bulbCount(id) }, () => ({ installed: true, bypassed: false }));
const WIRE = { flowing: '#d97706', idle: '#94a3b8', short: '#dc2626' };

function readout(b: BulbState): string {
  if (!b.installed && !b.bypassed) return 'Đã tháo';
  if (b.bypassed) return 'Bị nối tắt';
  return b.power ? `${b.current}A · ${b.voltage}V · ${b.power}W` : 'Tắt';
}

function Bulb({ x, y, index, bulb }: { x: number; y: number; index: number; bulb: BulbState }) {
  const bright = bulb.power / 3.6;
  return (
    <g>
      {bulb.bypassed && (
        <path d={`M ${x - 38} ${y} Q ${x} ${y - 64} ${x + 38} ${y}`} fill="none" stroke={WIRE.short} strokeWidth={3.5} strokeDasharray="6 4" />
      )}
      {bright > 0 && <circle cx={x} cy={y} r={24 + bright * 16} fill="#facc15" opacity={0.2 + bright * 0.3} />}
      <circle
        cx={x}
        cy={y}
        r={20}
        fill={!bulb.installed ? '#f1f5f9' : bright > 0.9 ? '#fde047' : bright > 0 ? '#fef9c3' : '#ffffff'}
        stroke={bulb.installed ? '#334155' : '#94a3b8'}
        strokeWidth={2.5}
        strokeDasharray={bulb.installed ? undefined : '5 4'}
      />
      {bulb.installed && <path d={`M ${x - 8} ${y + 7} l 4 -11 l 4 7 l 4 -7 l 4 11`} fill="none" stroke="#64748b" strokeWidth={2.2} />}
      <text x={x} y={y + 56} textAnchor="middle" fontSize={14} fontWeight={700} fill="#1e293b">Đèn {index + 1}</text>
      <text x={x} y={y + 73} textAnchor="middle" fontSize={13} fill="#475569">{readout(bulb)}</text>
    </g>
  );
}

export function CourseCircuit({ id, onChange }: { id: CircuitId; onChange: (id: CircuitId) => void }) {
  const [shown, setShown] = useState(id);
  const [closed, setClosed] = useState(true);
  const [bulbs, setBulbs] = useState(() => fresh(id));

  function reset(next: CircuitId) {
    setShown(next);
    setClosed(true);
    setBulbs(fresh(next));
  }
  if (shown !== id) reset(id);

  const s = simulate(shown, closed, bulbs);
  const parallel = shown === 'parallel';
  const bottom = parallel ? 300 : 180;
  const mid = (70 + bottom) / 2;
  const main = s.status === 'short' ? WIRE.short : s.current ? WIRE.flowing : WIRE.idle;
  const branch = (i: number) =>
    s.status === 'short' ? (s.bulbs[i].bypassed ? WIRE.short : WIRE.idle) : s.bulbs[i].current ? WIRE.flowing : WIRE.idle;
  const flip = (i: number, key: 'installed' | 'bypassed') =>
    setBulbs(bulbs.map((b, j) => (j === i ? { ...b, [key]: !b[key] } : b)));

  return (
    <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-4">
      <div role="group" aria-label="Chọn mạch" className="flex flex-wrap gap-2">
        {(Object.keys(NAMES) as CircuitId[]).map((k) => (
          <button
            key={k}
            type="button"
            aria-pressed={k === shown}
            onClick={() => onChange(k)}
            className={`rounded-lg border px-3 py-2 text-xs font-bold cursor-pointer ${
              k === shown ? 'border-[var(--primary)] bg-[var(--primary)] text-white' : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-soft)]'
            }`}
          >
            {NAMES[k]}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-[#fffaf0] p-2">
        <svg viewBox={`0 0 340 ${bottom + 34}`} className="mx-auto w-full max-w-[520px]" role="img" aria-label={NAMES[shown]}>
          <g fill="none" stroke={main} strokeWidth={3}>
            <path d={`M 40 ${mid - 14} V 70 H ${parallel ? 100 : 320}`} />
            <path d={`M 40 ${mid + 14} V ${bottom} H 130`} />
            <path d={`M 200 ${bottom} H 320 V 70 ${parallel ? 'H 290' : ''}`} />
          </g>
          {parallel &&
            [0, 1].map((i) => (
              <path key={i} d={i === 0 ? 'M 100 70 H 290' : 'M 100 70 V 200 H 290 V 70'} fill="none" stroke={branch(i)} strokeWidth={3} />
            ))}
          <line x1={22} x2={58} y1={mid - 14} y2={mid - 14} stroke="#0f172a" strokeWidth={4} />
          <line x1={30} x2={50} y1={mid + 14} y2={mid + 14} stroke="#0f172a" strokeWidth={4} />
          <text x={6} y={mid - 20} fontSize={16} fontWeight={700} fill="#b91c1c">+</text>
          <text x={6} y={mid + 30} fontSize={16} fontWeight={700} fill="#334155">−</text>
          <text x={56} y={mid + 32} fontSize={14} fontWeight={700} fill="#0f172a">6V</text>
          <line x1={130} y1={bottom} x2={closed ? 200 : 190} y2={closed ? bottom : bottom - 28} stroke={closed ? '#15803d' : '#b91c1c'} strokeWidth={4} />
          <circle cx={130} cy={bottom} r={5} fill="#0f172a" />
          <circle cx={200} cy={bottom} r={5} fill="#0f172a" />
          <text x={165} y={bottom + 24} textAnchor="middle" fontSize={14} fontWeight={600} fill="#334155">
            Công tắc {closed ? 'đóng' : 'mở'}
          </text>
          {s.bulbs.map((b, i) => (
            <Bulb key={i} index={i} bulb={b} x={parallel ? 195 : s.bulbs.length === 1 ? 180 : 134 + i * 124} y={parallel ? 70 + i * 130 : 70} />
          ))}
        </svg>
      </div>

      <p
        role="status"
        className={`rounded-xl p-3 text-xs font-bold ${
          s.status === 'short' ? 'bg-[var(--bad-soft)] text-[var(--bad)]' : 'bg-[var(--primary-soft)] text-[var(--ink)]'
        }`}
      >
        {describe(shown, closed, s)}
        {s.current !== null && <span className="block font-normal mt-0.5">Dòng điện rời pin: {s.current}A</span>}
      </p>

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setClosed(!closed)} className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-bold cursor-pointer">
          {closed ? 'Mở công tắc' : 'Đóng công tắc'}
        </button>
        {bulbs.map((b, i) => (
          <span key={i} className="contents">
            <button type="button" onClick={() => flip(i, 'installed')} className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-bold cursor-pointer">
              {b.installed ? 'Tháo' : 'Lắp'} đèn {i + 1}
            </button>
            <button type="button" onClick={() => flip(i, 'bypassed')} className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-bold cursor-pointer">
              {b.bypassed ? 'Bỏ nối tắt' : 'Nối tắt'} đèn {i + 1}
            </button>
          </span>
        ))}
        <button type="button" onClick={() => reset(shown)} className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-bold cursor-pointer">
          Đặt lại
        </button>
      </div>
      <p className="text-[11px] text-[var(--muted)]">Mô hình lý tưởng: pin 6V, mỗi đèn 10Ω, dây dẫn không có điện trở.</p>
    </section>
  );
}
