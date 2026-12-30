import { useState } from 'react';
import { BookOpen, Lock, PlayCircle } from 'lucide-react';
import type { Course, CourseContent } from '../../domain/courses/types';
import sampleCircuitRaw from '../../data/course_circuit_sample.json';
import { CoursePlayer } from './CoursePlayer';

const CIRCUIT_COURSE: Course = {
  id: 'mach-dien-co-ban',
  ...(sampleCircuitRaw as unknown as CourseContent),
};

const UPCOMING_COURSES = [
  { title: 'Lực & Đòn bẩy Archimedes', strand: 'Vật lý', grades: 'Lớp 4–6', wave: 'Đợt 2 · 01/03/2027' },
  { title: 'Hệ Mặt Trời, Nhật thực & Pha Trăng', strand: 'Thiên văn', grades: 'Lớp 4–6', wave: 'Đợt 2 · 01/03/2027' },
  { title: 'Quang hợp & Chuỗi thức ăn', strand: 'Sinh học', grades: 'Lớp 4–5', wave: 'Đợt 3 · 15/03/2027' },
];

export function CoursesView() {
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
        <div className="rounded-2xl border-2 border-[var(--primary)] bg-[var(--card)] p-5 space-y-3 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-[var(--ok-soft)] px-2.5 py-0.5 text-[11px] font-extrabold text-[var(--ok)]">
              MIỄN PHÍ · HỌC NGAY
            </span>
            <span className="text-xs font-bold text-[var(--muted)]">{CIRCUIT_COURSE.strand} · {CIRCUIT_COURSE.grades}</span>
          </div>
          <div>
            <h2 className="text-lg font-black text-[var(--ink)]">{CIRCUIT_COURSE.title_vi}</h2>
            <p className="text-xs text-[var(--muted)]" lang="en">{CIRCUIT_COURSE.title_en}</p>
          </div>
          <p className="text-xs leading-relaxed text-[var(--ink-soft)]">{CIRCUIT_COURSE.summary}</p>
          <div className="flex flex-wrap gap-3 text-[11px] font-semibold text-[var(--muted)]">
            <span className="inline-flex items-center gap-1"><BookOpen size={12} /> {CIRCUIT_COURSE.terms.length} thuật ngữ</span>
            <span>{CIRCUIT_COURSE.questions.length} câu hỏi có bẫy hiểu sai</span>
            <span>1 Lab tương tác</span>
          </div>
          <button
            type="button"
            onClick={() => setSelected(CIRCUIT_COURSE)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] py-2.5 text-sm font-extrabold text-white cursor-pointer hover:opacity-95"
          >
            <PlayCircle size={16} /> Vào học miễn phí →
          </button>
        </div>

        <div className="space-y-3">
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
    </div>
  );
}
