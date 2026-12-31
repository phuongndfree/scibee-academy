import { useEffect, useState } from 'react';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import type { CircuitId, Course, CourseQuestion, CourseTerm } from '../../domain/courses/types';
import { buildReport, shuffle } from '../../domain/courses/report';
import { splitByTerms } from '../../domain/courses/terms';
import { onFamilyAuthChange } from '../../lib/accountService';
import { loadCourseProgress, syncCourseProgress, type CourseSyncStatus } from '../../lib/courseProgressService';
import { getActiveStudent, getCourseProgress, type CourseProgress } from '../../lib/storage';
import { CourseCircuit } from './CourseCircuit';
import { CoursePhotosynthesisLab } from './CoursePhotosynthesisLab';
import { CourseLeverLab } from './CourseLeverLab';
import { CourseSeparationLab } from './CourseSeparationLab';
import { CourseWaterCycleLab } from './CourseWaterCycleLab';
import { EclipseLab } from '../labs/EclipseLab';

const STEPS = [
  { id: 'diagnostic', label: 'Chẩn đoán' },
  { id: 'lab', label: 'Lab' },
  { id: 'practice', label: 'Luyện tập' },
  { id: 'report', label: 'Phiếu lỗi sai' },
] as const;
type Step = (typeof STEPS)[number]['id'] | 'terms';

function TermText({ text, terms, onTerm }: { text: string; terms: CourseTerm[]; onTerm: (t: CourseTerm) => void }) {
  return (
    <>
      {splitByTerms(text, terms).map((part, i) =>
        part.term ? (
          <button key={i} type="button" onClick={() => onTerm(part.term!)} className="gloss-term">
            {part.text}
          </button>
        ) : (
          <span key={i}>{part.text}</span>
        )
      )}
    </>
  );
}

export function CoursePlayer({ course, onBack }: { course: Course; onBack: () => void }) {
  const [studentName, setStudentName] = useState<string | null>(() => getActiveStudent()?.name ?? null);
  const [studentId, setStudentId] = useState<string | null>(() => getActiveStudent()?.id ?? null);
  const [progress, setProgress] = useState<CourseProgress>(() => getCourseProgress(course.id));
  const [syncStatus, setSyncStatus] = useState<CourseSyncStatus>('local');
  const [step, setStep] = useState<Step>('diagnostic');
  const [circuit, setCircuit] = useState<CircuitId>('simple');
  const [activeTerm, setActiveTerm] = useState<CourseTerm | null>(null);

  useEffect(() => {
    const syncStudent = () => {
      const s = getActiveStudent();
      setStudentId(s?.id ?? null);
      setStudentName(s?.name ?? null);
    };
    return onFamilyAuthChange(syncStudent);
  }, []);

  useEffect(() => {
    let cancelled = false;
    void loadCourseProgress(course.id).then((loaded) => {
      if (!cancelled) {
        setProgress(loaded.progress);
        setSyncStatus(loaded.syncStatus);
      }
    });
    return () => { cancelled = true; };
  }, [course.id, studentId]);

  function save(next: CourseProgress) {
    setProgress(next);
    void syncCourseProgress(course.id, next).then((res) => {
      setSyncStatus(res.status);
    });
  }

  function go(next: Step) {
    setStep(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderStage(stage: CourseQuestion['stage'], next: Step, nextLabel: string) {
    const qs = course.questions.filter((q) => q.stage === stage);
    const left = qs.filter((q) => !progress.answers[q.question_id]).length;
    return (
      <div className="space-y-4">
        {qs.map((q, idx) => {
          const picked = progress.answers[q.question_id];
          const opts = shuffle(q.options, progress.seed + q.question_id);
          return (
            <article key={q.question_id} className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-extrabold text-[var(--primary)]">Câu {idx + 1}/{qs.length}</span>
                {course.lab === 'circuit' && q.lab_preset_id && (
                  <button
                    type="button"
                    onClick={() => { setCircuit(q.lab_preset_id!); go('lab'); }}
                    className="rounded-lg border border-[var(--cyan)] bg-[var(--cyan-soft)] px-2.5 py-1 font-bold text-[var(--cyan)] cursor-pointer"
                  >
                    ⚡ Mở Lab kiểm chứng
                  </button>
                )}
              </div>
              <p className="text-sm font-semibold text-[var(--ink)]" lang="en">
                <TermText text={q.stem_en} terms={course.terms} onTerm={setActiveTerm} />
              </p>
              <p className="text-xs text-[var(--muted)]">{q.stem_vi_hint}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {opts.map((o) => {
                  const chosen = picked === o.id;
                  const cls = !picked
                    ? 'border-[var(--border)] bg-[var(--bg)] hover:border-[var(--primary)]'
                    : o.is_correct
                      ? 'border-[var(--ok)] bg-[var(--ok-soft)]'
                      : chosen
                        ? 'border-[var(--bad)] bg-[var(--bad-soft)]'
                        : 'border-[var(--border)] bg-[var(--bg)] opacity-60';
                  return (
                    <button
                      key={o.id}
                      type="button"
                      disabled={Boolean(picked)}
                      onClick={() => save({ ...progress, answers: { ...progress.answers, [q.question_id]: o.id } })}
                      className={`rounded-xl border p-3 text-left text-xs font-semibold cursor-pointer disabled:cursor-default ${cls}`}
                    >
                      {o.text_en}
                    </button>
                  );
                })}
              </div>
              {picked && (
                <div className="rounded-xl bg-[var(--bg-soft)] p-3 text-xs text-[var(--ink-soft)]">
                  <strong>Giải thích:</strong> {q.explanation_vi}
                </div>
              )}
            </article>
          );
        })}
        <button
          type="button"
          onClick={() => go(next)}
          className="rounded-xl bg-[var(--primary)] px-5 py-2.5 text-xs font-extrabold text-white cursor-pointer"
        >
          {left > 0 ? `Bỏ qua (${left} câu chưa làm) → ${nextLabel}` : `${nextLabel} →`}
        </button>
      </div>
    );
  }

  const report = buildReport(course, progress.answers);

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button type="button" onClick={onBack} className="inline-flex items-center gap-1 text-xs font-bold text-[var(--primary)] hover:underline cursor-pointer">
            <ArrowLeft size={14} /> Danh sách khóa học
          </button>
          <button
            type="button"
            onClick={() => save({ seed: `seed-${Date.now()}`, answers: {} })}
            className="inline-flex items-center gap-1 text-xs font-bold text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
          >
            <RotateCcw size={12} /> Làm lại từ đầu
          </button>
        </div>
        <div>
          <h1 className="text-2xl font-black text-[var(--ink)]">{course.title_vi}</h1>
          <p className="text-xs text-[var(--muted)]" lang="en">{course.title_en} · {course.strand} · {course.grades}</p>
          {studentName && syncStatus === 'synced' && (
            <p className="mt-1 text-[11px] font-bold text-[var(--ok)]">
              Đã đồng bộ tiến độ theo hồ sơ con: {studentName}
            </p>
          )}
          {studentName && syncStatus === 'error' && (
            <p className="mt-1 text-[11px] font-bold text-[var(--amber)]">
              Chưa đồng bộ được lên máy chủ (đã lưu tạm trên máy cho {studentName})
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Các bước của khóa học">
          {STEPS.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => go(s.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
                step === s.id ? 'bg-[var(--primary)] text-white' : 'border border-[var(--border)] bg-[var(--bg)] text-[var(--ink-soft)]'
              }`}
            >
              {i + 1}. {s.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => go('terms')}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
              step === 'terms' ? 'bg-[var(--primary)] text-white' : 'border border-[var(--border)] bg-[var(--bg)] text-[var(--ink-soft)]'
            }`}
          >
            Từ điển ({course.terms.length})
          </button>
        </div>
      </div>

      {step === 'diagnostic' && renderStage('diagnostic', 'lab', 'Sang bước 2: Lab')}
      {step === 'lab' && (
        <div className="space-y-4">
          {course.lab === 'circuit' && <CourseCircuit id={circuit} onChange={setCircuit} />}
          {course.lab === 'photosynthesis' && <CoursePhotosynthesisLab />}
          {course.lab === 'lever' && <CourseLeverLab />}
          {course.lab === 'eclipse' && <EclipseLab />}
          {course.lab === 'separation' && <CourseSeparationLab />}
          {course.lab === 'water_cycle' && <CourseWaterCycleLab />}
          {course.lab === 'none' && (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-3">
              <h2 className="text-lg font-black text-[var(--ink)]">Tóm tắt các khái niệm cốt lõi</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {course.concepts.map((c) => (
                  <div key={c.concept_id} className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-xs">
                    <div className="font-extrabold text-[var(--ink)]">{c.topic_vi}</div>
                    <div className="text-[var(--muted)]" lang="en">{c.topic}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
          <button type="button" onClick={() => go('practice')} className="rounded-xl bg-[var(--primary)] px-5 py-2.5 text-xs font-extrabold text-white cursor-pointer">
            Sang bước 3: Luyện tập →
          </button>
        </div>
      )}
      {step === 'practice' && renderStage('practice', 'report', 'Xem Phiếu lỗi sai')}
      {step === 'report' && (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-4">
          <h2 className="text-lg font-black text-[var(--ink)]">
            Kết quả: {report.correct}/{report.answered} câu đúng
          </h2>
          {report.groups.length === 0 ? (
            <p className="text-xs text-[var(--muted)]">Tuyệt vời! Chưa phát hiện lỗi hiểu sai nào trong lần làm đầu tiên.</p>
          ) : (
            <div className="space-y-2.5">
              {report.groups.map(({ misconception: m, count }) => (
                <div key={m.misconception_id} className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs space-y-1">
                  <div className="font-extrabold text-amber-800">{m.label_vi} ({count} lần)</div>
                  <p className="text-[var(--ink-soft)]">{m.fix_vi}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      {step === 'terms' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {course.terms.map((t) => (
            <div key={t.term_id} className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 text-xs space-y-1">
              <div className="font-black text-[var(--ink)]">{t.term_en} <span className="font-mono font-normal text-[var(--muted)]">{t.ipa}</span></div>
              <div className="font-bold text-[var(--primary)]">{t.term_vi}</div>
              <p className="text-[var(--ink-soft)]">{t.def_vi_simple}</p>
              <p className="italic text-[var(--muted)]" lang="en">{t.example_en}</p>
            </div>
          ))}
        </div>
      )}

      {activeTerm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4" onClick={(e) => { if (e.target === e.currentTarget) setActiveTerm(null); }}>
          <div className="w-full max-w-sm rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-2 text-xs shadow-2xl">
            <h3 className="text-base font-black text-[var(--ink)]">{activeTerm.term_en}</h3>
            <p className="font-mono text-[var(--muted)]">{activeTerm.ipa}</p>
            <div className="font-bold text-sm text-[var(--primary)]">{activeTerm.term_vi}</div>
            <p className="text-[var(--ink-soft)]">{activeTerm.def_vi_simple}</p>
            <button type="button" onClick={() => setActiveTerm(null)} className="mt-2 rounded-lg bg-[var(--primary)] px-4 py-1.5 font-bold text-white cursor-pointer">Đóng</button>
          </div>
        </div>
      )}
    </div>
  );
}
