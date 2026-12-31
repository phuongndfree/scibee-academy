import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Compass, RotateCcw, Sparkles, Target } from 'lucide-react';
import type { AppTab, Question } from '../../types';
import type { ExamSlug } from '../../domain/exams/types';
import {
  evaluateDiagnostic,
  selectDiagnosticQuestions,
  STRAND_DISPLAY_VI,
  type DiagnosticGradeBand,
  type DiagnosticTier,
} from '../../domain/diagnostic';
import { countQuestionsByGradeBand } from '../../domain/scoring';
import { stripGlossaryBrackets, tokenizeScienceTerms } from '../../domain/highlightTerms';

interface QuickDiagnosticViewProps {
  questionsCatalog: Question[];
  glossaryKeys: string[];
  highlightKeywords: boolean;
  onOpenGlossary: (term: string) => void;
  onOpenExamHub: (slug: ExamSlug) => void;
  onNavigate: (tab: AppTab) => void;
  onOpenQr: () => void;
}

const BAND_OPTIONS: { id: DiagnosticGradeBand; label: string; desc: string }[] = [
  { id: 'g2-3', label: 'Khối 2–3', desc: 'IKSC Pre-Ecolier/Ecolier · HKISO P2–P3' },
  { id: 'g4-5', label: 'Khối 4–5', desc: 'VANDA G4–G5 · IKSC · HKISO P4–P5' },
  { id: 'g6-7', label: 'Khối 6–7', desc: 'HKISO P6/Sec · VANDA · IMSO' },
];

const TIER_STYLE: Record<DiagnosticTier, { badge: string; border: string; bg: string }> = {
  foundation: {
    badge: 'bg-[var(--amber-soft)] text-[var(--amber)] border-[var(--amber)]',
    border: 'border-[var(--amber)]',
    bg: 'bg-[var(--amber-soft)]/30',
  },
  ready_mock: {
    badge: 'bg-[var(--primary-soft)] text-[var(--primary)] border-[var(--primary)]',
    border: 'border-[var(--primary)]',
    bg: 'bg-[var(--primary-soft)]/30',
  },
  olympiad_ready: {
    badge: 'bg-[var(--ok-soft)] text-[var(--ok)] border-[var(--ok)]',
    border: 'border-[var(--ok)]',
    bg: 'bg-[var(--ok-soft)]/30',
  },
};

function renderStem(
  raw: string,
  vocabKeys: string[],
  glossaryKeys: string[],
  highlightKeywords: boolean,
  onOpen: (term: string) => void
) {
  if (!highlightKeywords) return stripGlossaryBrackets(raw);
  return tokenizeScienceTerms(raw, vocabKeys, glossaryKeys).map((seg, i) => {
    if (!seg.termKey) return <span key={i}>{seg.text}</span>;
    return (
      <button
        key={i}
        type="button"
        onClick={() => onOpen(seg.termKey!)}
        className="gloss-term"
        title="Chạm để xem nghĩa chuyên ngành & nghe phát âm"
      >
        {seg.text}
      </button>
    );
  });
}

function extractOptionTerms(
  raw: string,
  vocabKeys: string[],
  glossaryKeys: string[]
): Array<{ text: string; termKey: string }> {
  const seen = new Set<string>();
  const out: Array<{ text: string; termKey: string }> = [];
  for (const seg of tokenizeScienceTerms(raw, vocabKeys, glossaryKeys)) {
    if (seg.termKey && !seen.has(seg.termKey)) {
      seen.add(seg.termKey);
      out.push({ text: seg.text, termKey: seg.termKey });
    }
  }
  return out;
}

export function QuickDiagnosticView({
  questionsCatalog,
  glossaryKeys,
  highlightKeywords,
  onOpenGlossary,
  onOpenExamHub,
  onNavigate,
  onOpenQr,
}: QuickDiagnosticViewProps) {
  const [stage, setStage] = useState<'intro' | 'quiz' | 'result'>('intro');
  const [gradeBand, setGradeBand] = useState<DiagnosticGradeBand>('g4-5');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, 'A' | 'B' | 'C' | 'D'>>({});

  const gradeCounts = useMemo(() => countQuestionsByGradeBand(questionsCatalog), [questionsCatalog]);

  const result = useMemo(
    () => (stage === 'result' ? evaluateDiagnostic(questions, answers, gradeBand) : null),
    [stage, questions, answers, gradeBand]
  );

  function startDiagnostic() {
    const picked = selectDiagnosticQuestions(questionsCatalog, gradeBand, 6);
    setQuestions(picked);
    setAnswers({});
    setCurrentIndex(0);
    setStage('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetDiagnostic() {
    setStage('intro');
    setQuestions([]);
    setAnswers({});
    setCurrentIndex(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (stage === 'intro') {
    return (
      <div className="mx-auto max-w-3xl space-y-5 animate-fade-in">
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 sm:p-8 space-y-5 shadow-2xs">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--primary)] bg-[var(--primary-soft)] px-3 py-1 text-[11px] font-extrabold text-[var(--primary)]">
              <Sparkles size={13} /> Test nhanh 5 phút · Không cần đăng nhập
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-[var(--ink)]">
              Chẩn đoán nhanh năng lực Khoa học Quốc tế (6 câu)
            </h1>
            <p className="text-xs sm:text-sm leading-relaxed text-[var(--muted)]">
              Gồm 6 câu phủ đủ 5 trụ cột (Vật lý, Sinh học, Hóa học, Trái Đất, Thiên văn) xếp từ dễ đến suy luận. Làm xong nhận ngay{' '}
              <strong>mức năng lực (3 bậc)</strong>, kỳ thi phù hợp, lộ trình luyện đề và <strong>2 đầu sách ANBEE Books</strong> nên đọc trước.
            </p>
          </div>

          <div className="space-y-2.5">
            <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--ink)]">
              Chọn khối lớp của con
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {BAND_OPTIONS.map((opt) => {
                const active = gradeBand === opt.id;
                const count = gradeCounts[opt.id];
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setGradeBand(opt.id)}
                    className={`rounded-xl border p-4 text-left transition cursor-pointer ${
                      active
                        ? 'border-[var(--primary)] bg-[var(--primary-soft)] ring-1 ring-[var(--primary)]'
                        : 'border-[var(--border)] bg-[var(--bg)] hover:border-[var(--primary)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-black text-[var(--ink)]">{opt.label}</span>
                      <span className="rounded-full bg-[var(--card)] px-2 py-0.5 text-[10px] font-bold text-[var(--muted)]">
                        {count > 0 ? `${count} câu` : 'Bộ mẫu'}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-[var(--muted)]">{opt.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('exam')}
              className="text-xs font-bold text-[var(--muted)] hover:text-[var(--primary)] underline cursor-pointer"
            >
              Hoặc vào thẳng Thi thử 10/30 câu
            </button>
            <button
              type="button"
              onClick={startDiagnostic}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3 text-sm font-extrabold text-white shadow-md hover:opacity-95 cursor-pointer"
            >
              Bắt đầu Test nhanh 6 câu <ArrowRight size={16} />
            </button>
          </div>
        </section>
      </div>
    );
  }

  if (stage === 'quiz' && questions.length > 0) {
    const q = questions[currentIndex];
    const picked = answers[q.id];
    const answeredCount = Object.keys(answers).length;
    const progressPct = Math.round(((currentIndex + 1) / questions.length) * 100);
    const isLast = currentIndex === questions.length - 1;

    return (
      <div className="mx-auto max-w-3xl space-y-4 animate-fade-in">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
            <span className="text-[var(--primary)]">
              Câu {currentIndex + 1} / {questions.length} · {q.strandLabel} ({q.level})
            </span>
            <span className="text-[var(--muted)]">Đã chọn: {answeredCount}/{questions.length}</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-soft)]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-500 transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <article className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6 space-y-4 shadow-2xs">
          <p className="text-[15px] sm:text-base font-semibold leading-relaxed text-[var(--ink)]">
            {renderStem(q.enHtml, q.vocabKeys, glossaryKeys, highlightKeywords, onOpenGlossary)}
          </p>

          {q.svg && (
            <div
              className="flex justify-center rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 [&>svg]:w-full [&>svg]:max-w-md [&>svg]:h-auto"
              dangerouslySetInnerHTML={{ __html: q.svg }}
            />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {q.options.map((opt) => {
              const active = picked === opt.key;
              const optionTerms = highlightKeywords
                ? extractOptionTerms(opt.en, q.vocabKeys, glossaryKeys)
                : [];
              return (
                <button
                  key={opt.key}
                  type="button"
                  data-option-key={opt.key}
                  onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt.key }))}
                  className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-left transition cursor-pointer ${
                    active
                      ? 'border-[var(--primary)] bg-[var(--primary-soft)] ring-1 ring-[var(--primary)]'
                      : 'border-[var(--border)] bg-[var(--bg)] hover:border-[var(--primary)]'
                  }`}
                >
                  <span
                    className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-extrabold ${
                      active
                        ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                        : 'border-[var(--border-strong)] bg-[var(--card)] text-[var(--ink)]'
                    }`}
                  >
                    {opt.key}
                  </span>
                  <span className="min-w-0 flex-1 space-y-1.5">
                    <span className="block text-xs sm:text-sm font-semibold leading-relaxed text-[var(--ink)]">
                      {stripGlossaryBrackets(opt.en)}
                    </span>
                    {optionTerms.length > 0 && (
                      <span className="flex flex-wrap items-center gap-1">
                        {optionTerms.map((t) => (
                          <span
                            key={t.termKey}
                            role="button"
                            tabIndex={0}
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenGlossary(t.termKey);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                e.stopPropagation();
                                onOpenGlossary(t.termKey);
                              }
                            }}
                            className="gloss-term text-[11px]"
                            title="Tra nghĩa từ chuyên ngành"
                          >
                            {t.text}
                          </span>
                        ))}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border)]">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-xs font-bold text-[var(--ink)] disabled:opacity-40 cursor-pointer"
            >
              <ArrowLeft size={14} /> Câu trước
            </button>

            {isLast ? (
              <button
                type="button"
                onClick={() => {
                  setStage('result');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-sm hover:opacity-95 cursor-pointer"
              >
                Xem kết quả chẩn đoán <ArrowRight size={14} />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--primary)] px-5 py-2.5 text-xs font-extrabold text-white hover:opacity-95 cursor-pointer"
              >
                Câu tiếp theo <ArrowRight size={14} />
              </button>
            )}
          </div>
        </article>
      </div>
    );
  }

  if (stage === 'result' && result) {
    const style = TIER_STYLE[result.tier];
    return (
      <div className="mx-auto max-w-4xl space-y-5 animate-fade-in">
        {/* Diagnosis Summary */}
        <section className={`rounded-2xl border-2 ${style.border} ${style.bg} p-6 sm:p-8 space-y-4`}>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-extrabold ${style.badge}`}>
                <Target size={13} /> Kết quả chẩn đoán nhanh
              </span>
              <h1 className="text-xl sm:text-2xl font-black text-[var(--ink)]">{result.tierLabel}</h1>
              <p className="text-xs sm:text-sm leading-relaxed text-[var(--ink-soft)]">{result.tierSummary}</p>
            </div>
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] px-5 py-3 text-center shrink-0">
              <div className="text-3xl font-black text-[var(--primary)]">
                {result.correctCount}/{result.total}
              </div>
              <div className="text-xs font-bold text-[var(--muted)]">{result.accuracyPct}% chính xác</div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {(['physics', 'biology', 'chemistry', 'earth', 'space'] as const).map((k) => {
              const s = result.strandStats[k];
              if (s.total === 0) return null;
              return (
                <span
                  key={k}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--card)] px-3 py-1 text-xs font-bold text-[var(--ink)]"
                >
                  <span>{STRAND_DISPLAY_VI[k]}:</span>
                  <strong className={s.pct >= 100 ? 'text-[var(--ok)]' : 'text-[var(--amber)]'}>
                    {s.correct}/{s.total}
                  </strong>
                </span>
              );
            })}
          </div>
        </section>

        {/* Recommended Exams & Package */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-3">
            <h2 className="inline-flex items-center gap-1.5 text-sm font-black text-[var(--ink)]">
              <Compass size={16} className="text-[var(--primary)]" /> Kỳ thi phù hợp nhất
            </h2>
            <div className="space-y-2.5">
              {result.recommendedExams.map((exam) => (
                <div
                  key={exam.slug}
                  className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-2"
                >
                  <div className="text-sm font-extrabold text-[var(--ink)]">{exam.label}</div>
                  <p className="text-xs text-[var(--muted)]">{exam.reason}</p>
                  <button
                    type="button"
                    onClick={() => onOpenExamHub(exam.slug)}
                    className="inline-flex items-center gap-1 text-xs font-extrabold text-[var(--primary)] hover:underline cursor-pointer"
                  >
                    Xem trang {exam.slug.toUpperCase()} <ArrowRight size={13} />
                  </button>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <h2 className="inline-flex items-center gap-1.5 text-sm font-black text-[var(--ink)]">
                <CheckCircle2 size={16} className="text-[var(--ok)]" /> Lộ trình 7 ngày tiếp theo
              </h2>
              <ul className="space-y-2 text-xs leading-relaxed text-[var(--ink-soft)]">
                {result.actionPlan.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--primary-soft)] text-[10px] font-black text-[var(--primary)]">
                      {idx + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-[var(--primary)] bg-[var(--primary-soft)]/50 p-4 space-y-2">
              <div className="text-xs font-black text-[var(--ink)]">{result.recommendedPackage.title}</div>
              <p className="text-[11px] text-[var(--muted)]">{result.recommendedPackage.subtitle}</p>
              <button
                type="button"
                onClick={() =>
                  result.recommendedPackage.action === 'vietqr' ? onOpenQr() : onNavigate('courses')
                }
                className="w-full rounded-xl bg-[var(--primary)] py-2.5 text-xs font-extrabold text-white hover:opacity-95 cursor-pointer"
              >
                {result.recommendedPackage.ctaLabel}
              </button>
            </div>
          </section>
        </div>

        {/* Recommended ANBEE Books */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-3">
          <h2 className="inline-flex items-center gap-1.5 text-sm font-black text-[var(--ink)]">
            <BookOpen size={16} className="text-[var(--amber)]" /> Sách gợi ý nên đọc trước (ANBEE Books)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {result.recommendedBooks.map((book) => (
              <article key={book.title} className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-1.5">
                <div className="text-sm font-extrabold text-[var(--ink)]">{book.title}</div>
                <div className="text-[11px] font-bold text-[var(--primary)]">{book.suitability}</div>
                <p className="text-xs leading-relaxed text-[var(--ink-soft)]">{book.why}</p>
                <div className="text-[10px] text-[var(--muted)] pt-1">{book.publisherNote}</div>
              </article>
            ))}
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={resetDiagnostic}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-2.5 text-xs font-bold text-[var(--ink)] hover:border-[var(--primary)] cursor-pointer"
          >
            <RotateCcw size={14} /> Làm lại Test nhanh
          </button>
          <button
            type="button"
            onClick={() => onNavigate('exam')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-sm hover:opacity-95 cursor-pointer"
          >
            Vào Thi thử 10/30 câu <ArrowRight size={14} />
          </button>
        </div>
      </div>
    );
  }

  return null;
}
