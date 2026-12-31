import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Pause, Play } from 'lucide-react';
import type { ExamAttempt, ExamMode, GlossaryEntry, LabId, Question, ScoringMode, SingleGradeFilter, StrandKey } from '../../types';
import { ALL_QUESTIONS } from '../../data';
import {
  canSubmitBugReport,
  getExamDraft,
  saveAttempt,
  saveBugReport,
  saveExamDraft,
  saveExamSetReviewCache,
} from '../../lib/storage';
import type { ExamSetPayload, ExamSetSummary } from '../../lib/examSetsService';
import {
  countQuestionsBySingleGrade,
  gradeExam,
  scoringModeForCertification,
  SCORING_RULES,
  selectQuestionsForMode,
} from '../../domain/scoring';
import { ExamSetup } from './ExamSetup';
import { PurchasedExamSetsPanel } from './PurchasedExamSetsPanel';
import { ExamResultSummary } from './ExamResultSummary';
import { ExamQuestionCard } from './ExamQuestionCard';
import { ExamBugModal } from './ExamBugModal';

interface ExamViewProps {
  questionsCatalog?: Question[];
  glossaryKeys?: string[];
  highlightKeywords?: boolean;
  onToggleKeywords?: () => void;
  initialScoringMode?: ScoringMode;
  onOpenGlossary: (term: string) => void;
  onMergeGlossary?: (extra: Record<string, GlossaryEntry>) => void;
  onCachePurchasedQuestions?: (qs: Question[]) => void;
  onOpenLab: (lab: LabId) => void;
  onOpenReview: () => void;
  onOpenParent?: () => void;
  onOpenQr?: () => void;
  onOpenDiagnostic?: () => void;
  onAttemptSaved: () => void;
}

function formatClock(sec: number) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export function ExamView({
  questionsCatalog = ALL_QUESTIONS,
  glossaryKeys = [],
  highlightKeywords = true,
  onToggleKeywords,
  initialScoringMode,
  onOpenGlossary,
  onMergeGlossary,
  onCachePurchasedQuestions,
  onOpenLab,
  onOpenReview,
  onOpenParent,
  onOpenQr,
  onOpenDiagnostic,
  onAttemptSaved,
}: ExamViewProps) {
  const [stage, setStage] = useState<'setup' | 'countdown' | 'running' | 'result'>('setup');
  const [examMode, setExamMode] = useState<ExamMode>('quick10');
  const [scoringMode, setScoringMode] = useState<ScoringMode>(initialScoringMode ?? 'iksc');
  const [strandFilter, setStrandFilter] = useState<StrandKey>('physics');
  const [gradeBand, setGradeBand] = useState<SingleGradeFilter>('g4');
  const [activeExamSet, setActiveExamSet] = useState<{ meta: ExamSetSummary; questions: Question[] } | null>(null);
  const [countdown, setCountdown] = useState(3);
  const [answers, setAnswers] = useState<Record<string, 'A' | 'B' | 'C' | 'D'>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [timeLeft, setTimeLeft] = useState(15 * 60);
  const [paused, setPaused] = useState(false);
  const [filter, setFilter] = useState<'all' | 'correct' | 'wrong' | 'blank'>('all');
  const [bugTarget, setBugTarget] = useState<Question | null>(null);
  const [bugCat, setBugCat] = useState<'answer' | 'typo' | 'diagram' | 'other'>('typo');
  const [bugNote, setBugNote] = useState('');
  const [bugToast, setBugToast] = useState('');
  const [lastAttempt, setLastAttempt] = useState<ExamAttempt | null>(null);
  const [hasDraft, setHasDraft] = useState(() => Boolean(getExamDraft()));

  const gradeCounts = useMemo(
    () => countQuestionsBySingleGrade(questionsCatalog),
    [questionsCatalog]
  );

  const effectiveGradeBand: SingleGradeFilter =
    gradeBand !== 'all' && gradeCounts[gradeBand] === 0 ? 'all' : gradeBand;

  const questions = useMemo(
    () =>
      activeExamSet
        ? activeExamSet.questions
        : selectQuestionsForMode(questionsCatalog, examMode, strandFilter, effectiveGradeBand),
    [activeExamSet, questionsCatalog, examMode, strandFilter, effectiveGradeBand]
  );
  const rule = SCORING_RULES[scoringMode];

  useEffect(() => {
    if (stage === 'setup' && initialScoringMode) {
      setScoringMode(initialScoringMode);
    }
  }, [initialScoringMode, stage]);

  useEffect(() => {
    if (stage !== 'countdown') return;
    if (countdown <= 0) {
      setStage('running');
      return;
    }
    const id = window.setTimeout(() => setCountdown((c) => c - 1), 900);
    return () => window.clearTimeout(id);
  }, [stage, countdown]);

  useEffect(() => {
    if (stage !== 'running' || paused) return;
    const id = window.setInterval(() => setTimeLeft((t) => (t > 0 ? t - 1 : 0)), 1000);
    return () => window.clearInterval(id);
  }, [stage, paused]);

  useEffect(() => {
    if (stage !== 'running') return;
    saveExamDraft({
      examMode,
      scoringMode,
      questionIds: questions.map((q) => q.id),
      answers,
      flagged,
      timeLeft,
      updatedAt: Date.now(),
      ...(activeExamSet
        ? { examSetMeta: activeExamSet.meta, examSetQuestions: activeExamSet.questions }
        : {}),
    });
  }, [stage, activeExamSet, examMode, scoringMode, questions, answers, flagged, timeLeft]);

  function startNewExam() {
    setActiveExamSet(null);
    setAnswers({});
    setFlagged({});
    setTimeLeft(examMode === 'quick10' ? 15 * 60 : examMode === 'strand_practice' ? 12 * 60 : 60 * 60);
    setPaused(false);
    setFilter('all');
    setCountdown(3);
    setStage('countdown');
  }

  function startExamSet(meta: ExamSetSummary, payload: ExamSetPayload) {
    if (onMergeGlossary && Object.keys(payload.glossary).length > 0) {
      onMergeGlossary(payload.glossary);
    }
    saveExamSetReviewCache(payload.questions);
    onCachePurchasedQuestions?.(payload.questions);
    setActiveExamSet({ meta, questions: payload.questions });
    setScoringMode(scoringModeForCertification(meta.certificationId));
    setAnswers({});
    setFlagged({});
    setTimeLeft((meta.durationMinutes ?? 60) * 60);
    setPaused(false);
    setFilter('all');
    setCountdown(3);
    setStage('countdown');
  }

  function resumeDraft() {
    const d = getExamDraft();
    if (!d) return;
    if (d.examSetMeta && Array.isArray(d.examSetQuestions) && d.examSetQuestions.length > 0) {
      saveExamSetReviewCache(d.examSetQuestions);
      onCachePurchasedQuestions?.(d.examSetQuestions);
      setActiveExamSet({ meta: d.examSetMeta, questions: d.examSetQuestions });
    } else {
      setActiveExamSet(null);
    }
    setExamMode(d.examMode);
    setScoringMode(d.scoringMode);
    setAnswers(d.answers || {});
    setFlagged(d.flagged || {});
    setTimeLeft(d.timeLeft || 15 * 60);
    setPaused(false);
    setStage('running');
  }

  function submitExam() {
    const graded = gradeExam(questions, answers, scoringMode);
    const fullTime = activeExamSet
      ? (activeExamSet.meta.durationMinutes ?? 60) * 60
      : examMode === 'quick10'
        ? 15 * 60
        : examMode === 'strand_practice'
          ? 12 * 60
          : 60 * 60;
    const attempt: ExamAttempt = {
      id: `att-${Date.now()}`,
      createdAt: new Date().toISOString(),
      examMode: activeExamSet ? `set:${activeExamSet.meta.name}` : examMode,
      scoringMode,
      questionIds: questions.map((q) => q.id),
      answers: { ...answers },
      correctCount: graded.correctCount,
      wrongCount: graded.wrongCount,
      blankCount: graded.blankCount,
      score: graded.score,
      maxScore: graded.maxScore,
      durationSec: Math.max(1, fullTime - timeLeft),
    };
    saveAttempt(attempt);
    saveExamDraft(null);
    setHasDraft(false);
    setLastAttempt(attempt);
    setStage('result');
    onAttemptSaved();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleBugSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!bugTarget || !bugNote.trim()) return;
    const gate = canSubmitBugReport(bugTarget.id);
    if (!gate.allowed) {
      setBugToast(gate.reason || 'Bạn đã đạt giới hạn báo lỗi hôm nay.');
      setBugTarget(null);
      setTimeout(() => setBugToast(''), 4000);
      return;
    }
    const stars = bugCat === 'answer' ? 30 : bugCat === 'diagram' ? 20 : 10;
    saveBugReport({
      id: `bug-${Date.now()}`,
      questionId: bugTarget.id,
      category: bugCat,
      note: bugNote.trim(),
      createdAt: new Date().toISOString(),
      starsEarned: 0,
    });
    setBugToast(`Cảm ơn Thám tử Khoa học! Đã ghi nhận báo lỗi (+${stars} ★ thưởng sau khi giáo viên duyệt).`);
    setBugTarget(null);
    setBugNote('');
    onAttemptSaved();
    setTimeout(() => setBugToast(''), 4000);
  }

  if (stage === 'setup') {
    return (
      <div className="space-y-5">
        <ExamSetup
          examMode={examMode}
          scoringMode={scoringMode}
          strandFilter={strandFilter}
          gradeBand={effectiveGradeBand}
          gradeCounts={gradeCounts}
          totalQuestions={questionsCatalog.length}
          hasDraft={hasDraft}
          onSelectMode={setExamMode}
          onSelectScoring={setScoringMode}
          onSelectStrand={setStrandFilter}
          onSelectGradeBand={setGradeBand}
          onResumeDraft={resumeDraft}
          onDiscardDraft={() => { saveExamDraft(null); setHasDraft(false); }}
          onStart={startNewExam}
          onOpenDiagnostic={onOpenDiagnostic}
        />
        <PurchasedExamSetsPanel
          onStartSet={startExamSet}
          onOpenParent={() => onOpenParent?.()}
          onOpenQr={() => onOpenQr?.()}
        />
      </div>
    );
  }

  if (stage === 'countdown') {
    return (
      <div className="rounded-2xl border border-[var(--border)] bg-slate-950 px-6 py-20 text-center text-white space-y-4 animate-fade-in">
        <span className="text-xs font-bold uppercase tracking-widest text-blue-300">Chuẩn bị giấy nháp &amp; bút nhé!</span>
        <div className="text-7xl font-black text-amber-400 tabular-nums">{countdown > 0 ? countdown : 'GO!'}</div>
        <p className="text-sm text-slate-300">Hít thở thật sâu… Đồng hồ làm bài chỉ bắt đầu chạy sau khi đếm xong.</p>
        <button type="button" onClick={() => setStage('running')} className="mt-2 rounded-lg border border-slate-600 px-4 py-1.5 text-xs font-bold text-slate-200 hover:bg-slate-800 cursor-pointer">
          Vào làm luôn (Bỏ qua)
        </button>
      </div>
    );
  }

  const isResult = stage === 'result';
  const displayedQuestions = isResult
    ? questions.filter((q) => {
        const pick = answers[q.id];
        if (filter === 'correct') return pick === q.correct;
        if (filter === 'wrong') return Boolean(pick) && pick !== q.correct;
        if (filter === 'blank') return !pick;
        return true;
      })
    : questions;

  return (
    <div className="space-y-4 animate-fade-in">
      {bugToast && <div className="rounded-xl border border-[var(--ok)] bg-[var(--ok-soft)] px-4 py-2.5 text-xs font-bold text-[var(--ok)]">{bugToast}</div>}

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 space-y-3 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--primary)]">
              {activeExamSet
                ? `${activeExamSet.meta.name} (${questions.length} câu)`
                : examMode === 'quick10'
                  ? 'Đề chẩn đoán 10 câu'
                  : examMode === 'strand_practice'
                    ? `Bài tập chuyên đề (${questions.length} câu)`
                    : `Đề chuẩn kỳ thi ${questions.length} câu`}{' '}
              · {rule.badge}
            </span>
            <p className="text-xs text-[var(--muted)]">
              Đã trả lời: <strong>{Object.keys(answers).length}/{questions.length}</strong> · Chạm từ chuyên ngành nổi bật để tra nghĩa &amp; nghe phát âm (đã tự động lưu).
            </p>
          </div>
          {!isResult && (
            <div className="flex flex-wrap items-center gap-2">
              {onToggleKeywords && (
                <button
                  type="button"
                  onClick={onToggleKeywords}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-bold cursor-pointer transition ${
                    highlightKeywords
                      ? 'border-[var(--amber)] bg-[var(--amber-soft)] text-[var(--amber)]'
                      : 'border-[var(--border)] bg-[var(--bg)] text-[var(--muted)]'
                  }`}
                  title="Bật hoặc tắt tô sáng từ chuyên ngành tiếng Anh"
                >
                  <BookOpen size={13} /> KEYWORD: {highlightKeywords ? 'BẬT' : 'TẮT'}
                </button>
              )}
              <span className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 font-mono text-xs font-extrabold tabular-nums">⏱ {formatClock(timeLeft)}</span>
              <button type="button" onClick={() => setPaused((p) => !p)} className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-xs font-bold cursor-pointer">
                {paused ? <Play size={13} /> : <Pause size={13} />}
              </button>
              <button type="button" onClick={submitExam} className="rounded-lg bg-[var(--primary)] px-4 py-1.5 text-xs font-extrabold text-white cursor-pointer hover:opacity-95">
                Nộp bài →
              </button>
            </div>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {questions.map((q, idx) => {
            const pick = answers[q.id];
            const cls = isResult
              ? pick === q.correct
                ? 'border-[var(--ok)] bg-[var(--ok-soft)] text-[var(--ok)]'
                : pick
                  ? 'border-[var(--bad)] bg-[var(--bad-soft)] text-[var(--bad)]'
                  : 'border-[var(--border-strong)] bg-[var(--bg-soft)] text-[var(--muted)]'
              : flagged[q.id]
                ? 'border-[var(--amber)] bg-[var(--amber-soft)] text-[var(--amber)]'
                : pick
                  ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                  : 'border-[var(--border)] bg-[var(--bg)] text-[var(--muted)]';
            return <a key={q.id} href={`#q-${q.id}`} className={`inline-flex h-7 w-7 items-center justify-center rounded-md border text-xs font-bold ${cls}`}>{idx + 1}</a>;
          })}
        </div>
      </div>

      {isResult && lastAttempt && (
        <ExamResultSummary
          attempt={lastAttempt}
          questions={questions}
          answers={answers}
          filter={filter}
          formatClock={formatClock}
          onFilter={setFilter}
          onOpenReview={onOpenReview}
          onRestart={() => setStage('setup')}
        />
      )}

      <div className="space-y-4">
        {displayedQuestions.map((q) => (
          <ExamQuestionCard
            key={q.id}
            question={q}
            index={questions.findIndex((item) => item.id === q.id)}
            total={questions.length}
            ruleBadge={rule.badge}
            glossaryKeys={glossaryKeys}
            highlightKeywords={highlightKeywords}
            selected={answers[q.id]}
            isFlagged={Boolean(flagged[q.id])}
            isResult={isResult}
            onSelect={(key) => { if (!isResult) setAnswers((prev) => ({ ...prev, [q.id]: key })); }}
            onClear={() => {
              if (isResult) return;
              setAnswers((prev) => { const next = { ...prev }; delete next[q.id]; return next; });
            }}
            onToggleFlag={() => setFlagged((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
            onOpenGlossary={onOpenGlossary}
            onOpenLab={onOpenLab}
            onOpenBug={() => setBugTarget(q)}
          />
        ))}
      </div>

      {!isResult && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
          <span className="text-xs text-[var(--muted)]">
            Đã trả lời <strong>{Object.keys(answers).length}/{questions.length}</strong> câu. Bấm nộp để xem Radar 5 mảng &amp; Phiếu lỗi sai A4.
          </span>
          <button type="button" onClick={submitExam} className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-2.5 text-sm font-extrabold text-white shadow-md hover:opacity-95 cursor-pointer">
            Nộp bài &amp; Chấm điểm →
          </button>
        </div>
      )}

      <ExamBugModal
        question={bugTarget}
        category={bugCat}
        note={bugNote}
        onCategoryChange={setBugCat}
        onNoteChange={setBugNote}
        onSubmit={handleBugSubmit}
        onClose={() => setBugTarget(null)}
      />
    </div>
  );
}
