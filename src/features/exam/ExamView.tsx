import { useEffect, useMemo, useState } from 'react';
import type { ExamAttempt, ExamMode, GlossaryEntry, LabId, LangMode, Question, ScoringMode, StrandKey } from '../../types';
import { ALL_QUESTIONS } from '../../data';
import { canSubmitBugReport, saveAttempt, saveBugReport } from '../../lib/storage';
import type { ExamSetPayload, ExamSetSummary } from '../../lib/examSetsService';
import { gradeExam, resolveScoringModeForCertification, SCORING_RULES, selectQuestionsForMode } from '../../domain/scoring';
import { ExamSetup } from './ExamSetup';
import { PurchasedExamSetsPanel } from './PurchasedExamSetsPanel';
import { ExamSetDraftBanner } from './ExamSetDraftBanner';
import { buildExamHeaderTitle, ExamRunnerHeader } from './ExamRunnerHeader';
import { ExamResultSummary } from './ExamResultSummary';
import { ExamQuestionCard } from './ExamQuestionCard';
import { ExamBugModal } from './ExamBugModal';
import { useExamDrafts, type ActiveExamSetState } from './useExamDrafts';

interface ExamViewProps {
  questionsCatalog?: Question[];
  lang: LangMode;
  initialScoringMode?: ScoringMode;
  onOpenGlossary: (term: string) => void;
  onMergeGlossary?: (extra: Record<string, GlossaryEntry>) => void;
  onOpenLab: (lab: LabId) => void;
  onOpenReview: () => void;
  onOpenParent?: () => void;
  onOpenQr?: () => void;
  onAttemptSaved: () => void;
}

function formatClock(sec: number) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export function ExamView({
  questionsCatalog = ALL_QUESTIONS,
  lang,
  initialScoringMode,
  onOpenGlossary,
  onMergeGlossary,
  onOpenLab,
  onOpenReview,
  onOpenParent,
  onOpenQr,
  onAttemptSaved,
}: ExamViewProps) {
  const [stage, setStage] = useState<'setup' | 'countdown' | 'running' | 'result'>('setup');
  const [examMode, setExamMode] = useState<ExamMode>('quick10');
  const [scoringMode, setScoringMode] = useState<ScoringMode>(initialScoringMode ?? 'iksc');
  const [activeExamSet, setActiveExamSet] = useState<ActiveExamSetState | null>(null);
  const [strandFilter, setStrandFilter] = useState<StrandKey>('physics');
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

  const questions = useMemo(
    () => (activeExamSet ? activeExamSet.questions : selectQuestionsForMode(questionsCatalog, examMode, strandFilter)),
    [activeExamSet, questionsCatalog, examMode, strandFilter]
  );
  const rule = SCORING_RULES[scoringMode];

  const drafts = useExamDrafts({
    stage,
    activeExamSet,
    examMode,
    scoringMode,
    strandFilter,
    questions,
    answers,
    flagged,
    timeLeft,
    onMergeGlossary,
  });

  useEffect(() => {
    if (stage === 'setup' && initialScoringMode) setScoringMode(initialScoringMode);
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
    if (onMergeGlossary && Object.keys(payload.glossary).length > 0) onMergeGlossary(payload.glossary);
    const resolved = resolveScoringModeForCertification(meta.certificationId);
    setActiveExamSet({ meta, questions: payload.questions, exactScoring: resolved.exact });
    setScoringMode(resolved.mode);
    setAnswers({});
    setFlagged({});
    setTimeLeft((meta.durationMinutes ?? 60) * 60);
    setPaused(false);
    setFilter('all');
    setCountdown(3);
    setStage('countdown');
  }

  function resumeDraft() {
    const d = drafts.loadFreeDraft();
    if (!d) return;
    setActiveExamSet(null);
    setExamMode(d.examMode);
    setScoringMode(d.scoringMode);
    if (d.strandFilter) setStrandFilter(d.strandFilter);
    setAnswers(d.answers || {});
    setFlagged(d.flagged || {});
    setTimeLeft(d.timeLeft || 15 * 60);
    setPaused(false);
    setStage('running');
  }

  async function resumeExamSetDraft() {
    const restored = await drafts.resumeExamSet();
    if (!restored) return;
    setActiveExamSet(restored.activeSet);
    setScoringMode(restored.scoringMode);
    setAnswers(restored.answers);
    setFlagged(restored.flagged);
    setTimeLeft(restored.timeLeft);
    setPaused(false);
    setStage('running');
  }

  function submitExam() {
    const graded = gradeExam(questions, answers, scoringMode);
    const fullTime = activeExamSet
      ? (activeExamSet.meta.durationMinutes ?? 60) * 60
      : examMode === 'quick10' ? 15 * 60 : examMode === 'strand_practice' ? 12 * 60 : 60 * 60;
    const attempt: ExamAttempt = {
      id: `att-${Date.now()}`,
      createdAt: new Date().toISOString(),
      examMode: activeExamSet ? 'full30' : examMode,
      scoringMode,
      questionIds: questions.map((q) => q.id),
      answers: { ...answers },
      correctCount: graded.correctCount,
      wrongCount: graded.wrongCount,
      blankCount: graded.blankCount,
      score: graded.score,
      maxScore: graded.maxScore,
      durationSec: Math.max(1, fullTime - timeLeft),
      examSetId: activeExamSet?.meta.id,
      examSetName: activeExamSet?.meta.name,
    };
    saveAttempt(attempt);
    if (activeExamSet) drafts.clearExamSetDraft();
    else drafts.clearFreeDraft();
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
    saveBugReport({ id: `bug-${Date.now()}`, questionId: bugTarget.id, category: bugCat, note: bugNote.trim(), createdAt: new Date().toISOString(), starsEarned: 0 });
    setBugToast(`Cảm ơn Thám tử Khoa học! Đã ghi nhận báo lỗi (+${stars} ★ thưởng sau khi giáo viên duyệt).`);
    setBugTarget(null);
    setBugNote('');
    onAttemptSaved();
    setTimeout(() => setBugToast(''), 4000);
  }

  if (stage === 'setup') {
    return (
      <div className="space-y-6">
        {drafts.examSetDraft && (
          <ExamSetDraftBanner
            draft={drafts.examSetDraft}
            loading={drafts.resumingSet}
            error={drafts.resumeError}
            onResume={() => void resumeExamSetDraft()}
            onDiscard={drafts.clearExamSetDraft}
          />
        )}
        <ExamSetup examMode={examMode} scoringMode={scoringMode} strandFilter={strandFilter} totalQuestions={questionsCatalog.length} hasDraft={drafts.hasDraft} onSelectMode={setExamMode} onSelectScoring={setScoringMode} onSelectStrand={setStrandFilter} onResumeDraft={resumeDraft} onDiscardDraft={drafts.clearFreeDraft} onStart={startNewExam} />
        <PurchasedExamSetsPanel onStartSet={startExamSet} onOpenParent={onOpenParent ?? onOpenReview} onOpenQr={onOpenQr ?? (() => {})} />
      </div>
    );
  }

  if (stage === 'countdown') {
    return (
      <div className="rounded-2xl border border-[var(--border)] bg-slate-950 px-6 py-20 text-center text-white space-y-4 animate-fade-in">
        <span className="text-xs font-bold uppercase tracking-widest text-blue-300">Chuẩn bị giấy nháp &amp; bút nhé!</span>
        <div className="text-7xl font-black text-amber-400 tabular-nums">{countdown > 0 ? countdown : 'GO!'}</div>
        <p className="text-sm text-slate-300">Hít thở thật sâu… Đồng hồ làm bài chỉ bắt đầu chạy sau khi đếm xong.</p>
        <button type="button" onClick={() => setStage('running')} className="mt-2 rounded-lg border border-slate-600 px-4 py-1.5 text-xs font-bold text-slate-200 hover:bg-slate-800 cursor-pointer">Vào làm luôn (Bỏ qua)</button>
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
      <ExamRunnerHeader
        title={buildExamHeaderTitle(activeExamSet?.meta ?? null, examMode, questions.length)}
        ruleBadge={rule.badge}
        unmappedCertification={activeExamSet && !activeExamSet.exactScoring ? activeExamSet.meta.certification : undefined}
        answeredCount={Object.keys(answers).length}
        questions={questions}
        answers={answers}
        flagged={flagged}
        isResult={isResult}
        timeLeft={timeLeft}
        paused={paused}
        formatClock={formatClock}
        onTogglePause={() => setPaused((p) => !p)}
        onSubmit={submitExam}
      />
      {isResult && lastAttempt && (
        <ExamResultSummary attempt={lastAttempt} questions={questions} answers={answers} filter={filter} formatClock={formatClock} onFilter={setFilter} onOpenReview={onOpenReview} onRestart={() => { setActiveExamSet(null); setStage('setup'); }} />
      )}
      <div className="space-y-4">
        {displayedQuestions.map((q) => (
          <ExamQuestionCard key={q.id} question={q} index={questions.findIndex((item) => item.id === q.id)} total={questions.length} lang={lang} ruleBadge={rule.badge} selected={answers[q.id]} isFlagged={Boolean(flagged[q.id])} isResult={isResult} onSelect={(key) => { if (!isResult) setAnswers((prev) => ({ ...prev, [q.id]: key })); }} onClear={() => { if (!isResult) setAnswers((prev) => { const next = { ...prev }; delete next[q.id]; return next; }); }} onToggleFlag={() => setFlagged((prev) => ({ ...prev, [q.id]: !prev[q.id] }))} onOpenGlossary={onOpenGlossary} onOpenLab={onOpenLab} onOpenBug={() => setBugTarget(q)} />
        ))}
      </div>
      {!isResult && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
          <span className="text-xs text-[var(--muted)]">Đã trả lời <strong>{Object.keys(answers).length}/{questions.length}</strong> câu. Bấm nộp để xem Radar 5 mảng &amp; Phiếu lỗi sai A4.</span>
          <button type="button" onClick={submitExam} className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-2.5 text-sm font-extrabold text-white shadow-md hover:opacity-95 cursor-pointer">Nộp bài &amp; Chấm điểm →</button>
        </div>
      )}
      <ExamBugModal question={bugTarget} category={bugCat} note={bugNote} onCategoryChange={setBugCat} onNoteChange={setBugNote} onSubmit={handleBugSubmit} onClose={() => setBugTarget(null)} />
    </div>
  );
}
