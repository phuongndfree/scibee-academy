import { useState } from 'react';
import { BookOpen, Lock, PlayCircle, Sparkles } from 'lucide-react';
import type { Course, CourseContent } from '../../domain/courses/types';
import { isCourseUnlocked, type UserAccess } from '../../lib/entitlementGate';
import { FREE_DEFAULT_ACCESS } from '../../lib/pricingCatalogService';
import sampleCircuitRaw from '../../data/course_circuit_sample.json';
import bioPhotosynthesisRaw from '../../data/courses/bio_photosynthesis_g45.json';
import phyLeverRaw from '../../data/courses/phy_lever_g45.json';
import spaEclipseRaw from '../../data/courses/spa_eclipse_g45.json';
import cheMixturesRaw from '../../data/courses/che_mixtures_g45.json';
import earWaterCycleRaw from '../../data/courses/ear_water_cycle_g45.json';
import phyOpticsRaw from '../../data/courses/phy_optics_g45.json';
import bioHumanBodyRaw from '../../data/courses/bio_human_body_g45.json';
import { CoursePlayer } from './CoursePlayer';

const AVAILABLE_COURSES: Course[] = [
  { id: 'mach-dien-co-ban', ...(sampleCircuitRaw as unknown as CourseContent) },
  { id: 'quang-hop-thoat-hoi-nuoc', ...(bioPhotosynthesisRaw as unknown as CourseContent) },
  { id: 'luc-don-bay-archimedes', ...(phyLeverRaw as unknown as CourseContent) },
  { id: 'he-mat-troi-nhat-thuc-pha-trang', ...(spaEclipseRaw as unknown as CourseContent) },
  { id: 'hon-hop-hoa-tan-tach-chat', ...(cheMixturesRaw as unknown as CourseContent) },
  { id: 'vong-tuan-hoan-nuoc-khi-hau', ...(earWaterCycleRaw as unknown as CourseContent) },
  { id: 'anh-sang-phan-xa-khuc-xa', ...(phyOpticsRaw as unknown as CourseContent) },
  { id: 'he-tuan-hoan-ho-hap-nguoi', ...(bioHumanBodyRaw as unknown as CourseContent) },
].sort((a, b) => a.position - b.position);

const UPCOMING_COURSES = [
  { title: 'Điện từ & Nam châm điện IMSO', strand: 'Vật lý', grades: 'Lớp 5–7', wave: 'Giai đoạn 2 · Mở rộng IMSO' },
  { title: 'Di truyền & Vi sinh học THCS', strand: 'Sinh học', grades: 'Lớp 6–8', wave: 'Giai đoạn 2 · Mở rộng IMSO' },
];

export function CoursesView({ access = FREE_DEFAULT_ACCESS, onOpenPricing }: { access?: UserAccess; onOpenPricing?: () => void }) {
  const [selected, setSelected] = useState<Course | null>(null);

  if (selected) {
    return <CoursePlayer course={selected} onBack={() => setSelected(null)} />;
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 space-y-2">
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--primary)]">
          Học theo chu trình 4 bước: Chẩn đoán → Lab → Luyện tập → Phiếu lỗi sai
        </span>
        <h1 className="text-2xl font-black text-[var(--ink)]">Khóa học Khoa học Tương tác</h1>
        <p className="text-xs sm:text-sm text-[var(--muted)]">
          Mỗi khóa tập trung vào 1 chủ đề lõi, kèm từ điển chạm-dịch và phân tích đúng chỗ con đang hiểu sai.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {AVAILABLE_COURSES.map((course, idx) => {
          const unlocked = isCourseUnlocked(idx, access);
          return (
            <article
              key={course.id}
              data-course-id={course.id}
              className={`rounded-2xl border-2 ${unlocked ? 'border-[var(--primary)]' : 'border-[var(--border)]'} bg-[var(--card)] p-5 space-y-3 shadow-sm flex flex-col justify-between`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  {idx === 0 ? (
                    <span className="rounded-full bg-[var(--ok-soft)] px-2.5 py-0.5 text-[11px] font-extrabold text-[var(--ok)]">
                      MIỄN PHÍ · HỌC NGAY
                    </span>
                  ) : unlocked ? (
                    <span className="rounded-full bg-[var(--ok-soft)] px-2.5 py-0.5 text-[11px] font-extrabold text-[var(--ok)]">
                      ANBEE PRO · ĐÃ MỞ KHÓA
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 dark:bg-indigo-950 px-2.5 py-0.5 text-[11px] font-extrabold text-indigo-700 dark:text-indigo-300">
                      <Lock size={11} /> ANBEE PRO
                    </span>
                  )}
                  <span className="text-xs font-bold text-[var(--muted)]">{course.strand} · {course.grades}</span>
                </div>
                <div>
                  <h2 className="text-lg font-black text-[var(--ink)]">{course.title_vi}</h2>
                  <p className="text-xs text-[var(--muted)]" lang="en">{course.title_en}</p>
                </div>
                <p className="text-xs leading-relaxed text-[var(--ink-soft)]">{course.summary}</p>
                <div className="flex flex-wrap gap-3 text-[11px] font-semibold text-[var(--muted)]">
                  <span className="inline-flex items-center gap-1"><BookOpen size={12} /> {course.terms.length} thuật ngữ</span>
                  <span>{course.questions.length} câu hỏi có bẫy hiểu sai</span>
                  <span>{course.lab === 'none' ? 'Tóm tắt khái niệm' : '1 Lab tương tác'}</span>
                </div>
              </div>
              {unlocked ? (
                <button
                  type="button"
                  onClick={() => setSelected(course)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] py-2.5 text-sm font-extrabold text-white cursor-pointer hover:opacity-95"
                >
                  <PlayCircle size={16} /> {idx === 0 ? 'Vào học miễn phí →' : 'Vào học ngay →'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onOpenPricing?.()}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 py-2.5 text-sm font-extrabold text-white cursor-pointer hover:opacity-95"
                >
                  <Sparkles size={15} /> Mở khóa với ANBEE Pro · 249.000đ/năm
                </button>
              )}
            </article>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {UPCOMING_COURSES.map((c) => (
          <div key={c.title} className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 flex items-center justify-between gap-3">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">{c.strand} · {c.grades}</div>
              <div className="text-sm font-extrabold text-[var(--ink)]">{c.title}</div>
              <div className="text-[11px] text-[var(--primary)] font-semibold">{c.wave}</div>
            </div>
            <Lock size={16} className="text-[var(--muted)] shrink-0" />
          </div>
        ))}
      </div>
    </div>
  );
}
