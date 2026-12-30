import type { LabId } from '../../types';
import { CircuitLab } from './CircuitLab';
import { LeverLab } from './LeverLab';
import { EclipseLab } from './EclipseLab';

interface LabsViewProps {
  activeLab: LabId;
  onSelectLab: (lab: LabId) => void;
}

export function LabsView({ activeLab, onSelectLab }: LabsViewProps) {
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
              onClick={() => onSelectLab(id)}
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

      {activeLab === 'circuit' && <CircuitLab />}
      {activeLab === 'lever' && <LeverLab />}
      {activeLab === 'eclipse' && <EclipseLab />}
    </div>
  );
}
