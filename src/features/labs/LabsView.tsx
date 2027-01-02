import { Lock, Sparkles } from 'lucide-react';
import type { LabId } from '../../types';
import { isLabUnlocked, type UserAccess } from '../../lib/entitlementGate';
import { FREE_DEFAULT_ACCESS } from '../../lib/pricingCatalogService';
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
  access?: UserAccess;
  onOpenPricing?: () => void;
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

export function LabsView({ activeLab, onSelectLab, access = FREE_DEFAULT_ACCESS, onOpenPricing }: LabsViewProps) {
  const unlocked = isLabUnlocked(activeLab, access);
  return (
    <div className="space-y-4 animate-fade-in">
      <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--primary)]">
            Mô phỏng Khoa học tương tác thời gian thực
          </span>
          <h1 className="text-xl font-black text-[var(--ink)]">{LAB_TABS.length} Lab Khoa học Đủ 5 Trụ Cột — Hiểu bản chất thật</h1>
          <p className="text-xs text-[var(--muted)]">
            Tính toán trực tiếp bằng công thức vật lý, sinh học, hóa học, trái đất &amp; thiên văn. Lab Đòn bẩy mở miễn phí dùng thử; gói ANBEE Pro mở trọn bộ {LAB_TABS.length} Lab.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {LAB_TABS.map(({ id, label }) => {
            const tabUnlocked = isLabUnlocked(id, access);
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectLab(id)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold cursor-pointer transition ${
                  activeLab === id
                    ? 'border-[var(--primary)] bg-[var(--primary)] text-white shadow-xs'
                    : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-soft)] hover:border-[var(--primary)]'
                }`}
              >
                {label}
                {!tabUnlocked && <Lock size={11} className="opacity-75" />}
              </button>
            );
          })}
        </div>
      </div>

      {!unlocked ? (
        <div className="rounded-2xl border-2 border-indigo-300 dark:border-indigo-800 bg-[var(--card)] p-8 text-center space-y-4 shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600">
            <Lock size={22} />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h2 className="text-lg font-black text-[var(--ink)]">Lab mô phỏng dành cho gói ANBEE Pro</h2>
            <p className="text-xs text-[var(--muted)]">
              Lab Đòn bẩy đang mở miễn phí để con trải nghiệm. Nâng cấp <strong>ANBEE Pro (249.000đ/365 ngày)</strong> để mở trọn bộ {LAB_TABS.length} Lab tương tác và 8 Khóa học 4 bước.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={() => onSelectLab('lever')}
              className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-4 py-2.5 text-xs font-bold text-[var(--ink)] cursor-pointer hover:border-[var(--primary)]"
            >
              Thử Lab Đòn bẩy miễn phí
            </button>
            {onOpenPricing && (
              <button
                type="button"
                onClick={onOpenPricing}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-sm cursor-pointer hover:opacity-95"
              >
                <Sparkles size={14} /> Mở khóa ANBEE Pro · 249.000đ/năm
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          {activeLab === 'circuit' && <CircuitLab />}
          {activeLab === 'lever' && <LeverLab />}
          {activeLab === 'eclipse' && <EclipseLab />}
          {activeLab === 'photosynthesis' && <CoursePhotosynthesisLab />}
          {activeLab === 'separation' && <CourseSeparationLab />}
          {activeLab === 'water_cycle' && <CourseWaterCycleLab />}
          {activeLab === 'optics' && <CourseOpticsLab />}
          {activeLab === 'human_body' && <CourseHumanBodyLab />}
        </>
      )}
    </div>
  );
}
