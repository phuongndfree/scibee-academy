import type { LabId } from '../../types';
import { CircuitLab } from './CircuitLab';
import { LeverLab } from './LeverLab';
import { EclipseLab } from './EclipseLab';
import { CoursePhotosynthesisLab } from '../courses/CoursePhotosynthesisLab';
import { CourseSeparationLab } from '../courses/CourseSeparationLab';
import { CourseWaterCycleLab } from '../courses/CourseWaterCycleLab';
import { CourseOpticsLab } from '../courses/CourseOpticsLab';
import { CourseHumanBodyLab } from '../courses/CourseHumanBodyLab';

interface LabsViewProps {
  activeLab: LabId;
  onSelectLab: (lab: LabId) => void;
}

const LAB_TABS: { id: LabId; label: string }[] = [
  { id: 'circuit', label: '⚡ 1. Mạch điện (Lý)' },
  { id: 'lever', label: '⚖ 2. Đòn bẩy (Lý)' },
  { id: 'eclipse', label: '🌑 3. Nhật thực (Thiên văn)' },
  { id: 'photosynthesis', label: '🌿 4. Quang hợp (Sinh)' },
  { id: 'separation', label: '🧪 5. Tách hỗn hợp (Hóa)' },
  { id: 'water_cycle', label: '💧 6. Vòng tuần hoàn Nước (Trái đất)' },
  { id: 'optics', label: '🔦 7. Quang học (Lý)' },
  { id: 'human_body', label: '🫀 8. Tim & Phổi (Sinh)' },
];

export function LabsView({ activeLab, onSelectLab }: LabsViewProps) {
  return (
    <div className="space-y-4 animate-fade-in">
      <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--primary)]">
            Mô phỏng Khoa học tương tác thời gian thực
          </span>
          <h1 className="text-xl font-black text-[var(--ink)]">8 Lab Khoa học Đủ 5 Trụ Cột — Hiểu bản chất thật</h1>
          <p className="text-xs text-[var(--muted)]">
            Tính toán trực tiếp bằng công thức vật lý, sinh học, hóa học, trái đất &amp; thiên văn (Ohm, Mô-men, Quang học, Tuần hoàn, Quang hợp, Tách chất, Tuần hoàn nước, Bóng tối).
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {LAB_TABS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => onSelectLab(id)}
              className={`rounded-xl border px-3 py-2 text-xs font-bold cursor-pointer transition ${
                activeLab === id
                  ? 'border-[var(--primary)] bg-[var(--primary)] text-white shadow-xs'
                  : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-soft)] hover:border-[var(--primary)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {activeLab === 'circuit' && <CircuitLab />}
      {activeLab === 'lever' && <LeverLab />}
      {activeLab === 'eclipse' && <EclipseLab />}
      {activeLab === 'photosynthesis' && <CoursePhotosynthesisLab />}
      {activeLab === 'separation' && <CourseSeparationLab />}
      {activeLab === 'water_cycle' && <CourseWaterCycleLab />}
      {activeLab === 'optics' && <CourseOpticsLab />}
      {activeLab === 'human_body' && <CourseHumanBodyLab />}
    </div>
  );
}
