import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Bookmark, CheckCircle2, FileDown, Flag, Pause, Play, RotateCcw, X } from 'lucide-react';
import type { ExamAttempt, ExamMode, LabId, LangMode, Question, ScoringMode } from '../types';
import { getQuestionsForMode, STRANDS } from '../data';
import { getExamDraft, saveAttempt, saveBugReport, saveExamDraft } from '../lib/storage';

interface ExamViewProps {
  lang: LangMode;
  onOpenGlossary: (term: string) => void;
  onOpenLab: (lab: LabId) => void;
  onOpenReview: () => void;
  onAttemptSaved: () => void;
}

const SCORING_RULES: Record<ScoringMode, { name: string; right: number; blank: number; wrong: number; badge: string }> = {
  vanda: {
    name: 'Luật VANDA (Không trừ điểm sai)',
    right: 4,
    blank: 0,
    wrong: 0,
    badge: 'Đúng +4 · Bỏ trống 0 · Sai 0',
  },
  iksc: {
    name: 'Luật Kangaroo IKSC (Trừ điểm sai)',
    right: 3,
    blank: 0,
    wrong: -0.75,
    badge: 'Đúng +3 · Bỏ trống 0 · Sai −0,75',
  },
};

function renderStemWithGlossary(raw: string, onOpen: (t: string) => void) {
  const parts = raw.split(/(\[\[[^\]]+\]\])/g);
  return parts.map((part, i) => {
    const match = part.match(/^\[\[([^\]]+)\]\]$/);
    if (!match) return <span key={i}>{part}</span>;
    const term = match[1];
    return (
      <button
        key={i}
        type="button"
        onClick={() => onOpen(term)}
        className="gloss-term"
        title="Chạm để xem nghĩa, giải thích & nghe phát âm"
      >
        {term}
      </button>
    );
  });
}

export function ExamView({ lang, onOpenGlossary, onOpenLab, onOpenReview, onAttemptSaved }: ExamViewProps) {
  const [stage, setStage] = useState<'setup' | 'countdown' | 'running' | 'result'>('setup');
  const [examMode, setExamMode] = useState<ExamMode>('quick10');
  const [scoringMode, setScoringMode] = useState<ScoringMode>('iksc');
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

  const questions = useMemo(() => getQuestionsForMode(examMode), [examMode]);
  const rule = SCORING_RULES[scoringMode];

  // 3-2-1 breathing countdown before timer starts
  useEffect(() => {
    if (stage !== 'countdown') return;
    if (countdown <= 0) {
      setStage('running');
      return;
    }
    const id = window.setTimeout(() => setCountdown((c) => c - 1), 900);
    return () => window.clearTimeout(id);
  }, [stage, countdown]);

  // Exam timer
  useEffect(() => {
    if (stage !== 'running' || paused) return;
    const id = window.setInterval(() => {
      setTimeLeft((t) => (t > 0 ? t - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [stage, paused]);

  // Auto-save draft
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
    });
  }, [stage, examMode, scoringMode, questions, answers, flagged, timeLeft]);

  function startNewExam(mode: ExamMode, score: ScoringMode) {
    setExamMode(mode);
    setScoringMode(score);
    setAnswers({});
    setFlagged({});
    setTimeLeft(mode === 'quick10' ? 15 * 60 : 60 * 60);
    setPaused(false);
    setFilter('all');
    setCountdown(3);
    setStage('countdown');
  }

  function resumeDraft() {
    const d = getExamDraft();
    if (!d) return;
    setExamMode(d.examMode);
    setScoringMode(d.scoringMode);
    setAnswers(d.answers || {});
    setFlagged(d.flagged || {});
    setTimeLeft(d.timeLeft || 15 * 60);
    setPaused(false);
    setStage('running');
  }

  function selectAnswer(qId: string, key: 'A' | 'B' | 'C' | 'D') {
    if (stage !== 'running') return;
    setAnswers((prev) => ({ ...prev, [qId]: key }));
  }

  function clearAnswer(qId: string) {
    if (stage !== 'running') return;
    setAnswers((prev) => {
      const next = { ...prev };
      delete next[qId];
      return next;
    });
  }

  function toggleFlag(qId: string) {
    setFlagged((prev) => ({ ...prev, [qId]: !prev[qId] }));
  }

  function submitExam() {
    const total = questions.length;
    let correctCount = 0;
    let wrongCount = 0;
    let blankCount = 0;
    questions.forEach((q) => {
      const pick = answers[q.id];
      if (!pick) blankCount++;
      else if (pick === q.correct) correctCount++;
      else wrongCount++;
    });

    const rawScore = correctCount * rule.right + wrongCount * rule.wrong + blankCount * rule.blank;
    const score = Math.max(0, Math.round(rawScore * 100) / 100);
    const maxScore = total * rule.right;
    const fullTime = examMode === 'quick10' ? 15 * 60 : 60 * 60;

    const attempt: ExamAttempt = {
      id: `att-${Date.now()}`,
      createdAt: new Date().toISOString(),
      examMode,
      scoringMode,
      questionIds: questions.map((q) => q.id),
      answers: { ...answers },
      correctCount,
      wrongCount,
      blankCount,
      score,
      maxScore,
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
    const stars = bugCat === 'answer' ? 30 : bugCat === 'diagram' ? 20 : 10;
    saveBugReport({
      id: `bug-${Date.now()}`,
      questionId: bugTarget.id,
      category: bugCat,
      note: bugNote.trim(),
      createdAt: new Date().toISOString(),
      starsEarned: stars,
    });
    setBugToast(`Cảm ơn Thám tử Khoa học! Đã ghi nhận báo lỗi (+${stars} ★ thưởng dự kiến).`);
    setBugTarget(null);
    setBugNote('');
    onAttemptSaved();
    setTimeout(() => setBugToast(''), 4000);
  }

  function formatClock(sec: number) {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  // ---------- SETUP SCREEN ----------
  if (stage === 'setup') {
    return (
      <div className="space-y-5 animate-fade-in">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 sm:p-8 space-y-5">
          <div className="space-y-1.5">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--primary)]">
              Thi thử miễn phí · Không cần OTP / Đăng nhập
            </span>
            <h1 className="text-2xl font-black text-[var(--ink)]">Chọn cấu trúc đề &amp; luật chấm điểm</h1>
            <p className="text-xs sm:text-sm text-[var(--muted)]">
              Toàn bộ 30 câu hỏi Khối 4–5 đủ 5 trụ cột (Vật lý, Sinh học, Hóa học, Trái đất, Thiên văn), kèm hình vẽ vector và từ điển chạm-dịch phát âm.
            </p>
          </div>

          {hasDraft && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--amber)] bg-[var(--amber-soft)] p-3.5 text-xs">
              <span className="font-bold text-[var(--amber)]">Bạn đang có 1 bài làm dở đã được tự động lưu.</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={resumeDraft}
                  className="rounded-lg bg-[var(--amber)] px-3 py-1.5 font-extrabold text-white cursor-pointer"
                >
                  Làm tiếp bài dở
                </button>
                <button
                  type="button"
                  onClick={() => {
                    saveExamDraft(null);
                    setHasDraft(false);
                  }}
                  className="rounded-lg border border-[var(--amber)] px-3 py-1.5 font-bold text-[var(--amber)] cursor-pointer"
                >
                  Xóa nháp
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
              <h2 className="text-sm font-extrabold text-[var(--ink)]">1. Chọn độ dài đề thi</h2>
              <button
                type="button"
                onClick={() => setExamMode('quick10')}
                className={`w-full rounded-xl border p-3.5 text-left transition cursor-pointer ${
                  examMode === 'quick10'
                    ? 'border-[var(--primary)] bg-[var(--primary-soft)] ring-1 ring-[var(--primary)]'
                    : 'border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)]'
                }`}
              >
                <div className="text-sm font-extrabold text-[var(--ink)]">⚡ Chẩn đoán nhanh · 10 câu (15 phút)</div>
                <div className="text-xs text-[var(--muted)]">2 câu / trụ cột · Phù hợp kiểm tra nhanh trong 1 buổi tối.</div>
              </button>
              <button
                type="button"
                onClick={() => setExamMode('full30')}
                className={`w-full rounded-xl border p-3.5 text-left transition cursor-pointer ${
                  examMode === 'full30'
                    ? 'border-[var(--primary)] bg-[var(--primary-soft)] ring-1 ring-[var(--primary)]'
                    : 'border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)]'
                }`}
              >
                <div className="text-sm font-extrabold text-[var(--ink)]">🏆 Đề chuẩn kỳ thi · 30 câu (60 phút)</div>
                <div className="text-xs text-[var(--muted)]">6 câu / trụ cột · Đủ dạng bảng số liệu, HOTS, thí nghiệm công bằng.</div>
              </button>
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3">
              <h2 className="text-sm font-extrabold text-[var(--ink)]">2. Chọn luật chấm điểm thực tế</h2>
              {(['iksc', 'vanda'] as ScoringMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setScoringMode(m)}
                  className={`w-full rounded-xl border p-3.5 text-left transition cursor-pointer ${
                    scoringMode === m
                      ? 'border-[var(--primary)] bg-[var(--primary-soft)] ring-1 ring-[var(--primary)]'
                      : 'border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)]'
                  }`}
                >
                  <div className="text-sm font-extrabold text-[var(--ink)]">{SCORING_RULES[m].name}</div>
                  <div className="text-xs font-semibold text-[var(--primary)] mt-0.5">{SCORING_RULES[m].badge}</div>
                </button>
              ))}
              <p className="text-[11px] text-[var(--muted)]">
                * Có sẵn nút <strong>“Bỏ chọn”</strong> trên từng câu để học sinh không mất điểm oan trên đề có trừ điểm sai.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => startNewExam(examMode, scoringMode)}
            className="w-full sm:w-auto rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-3.5 text-sm font-extrabold text-white shadow-md hover:opacity-95 cursor-pointer"
          >
            Bắt đầu làm bài ngay →
          </button>
        </div>
      </div>
    );
  }

  // ---------- 3-2-1 COUNTDOWN ----------
  if (stage === 'countdown') {
    return (
      <div className="rounded-2xl border border-[var(--border)] bg-slate-950 px-6 py-20 text-center text-white space-y-4 animate-fade-in">
        <span className="text-xs font-bold uppercase tracking-widest text-blue-300">Chuẩn bị giấy nháp &amp; bút nhé!</span>
        <div className="text-7xl font-black text-amber-400 tabular-nums">{countdown > 0 ? countdown : 'GO!'}</div>
        <p className="text-sm text-slate-300">Hít thở thật sâu… Đồng hồ làm bài chỉ bắt đầu chạy sau khi đếm xong.</p>
        <button
          type="button"
          onClick={() => setStage('running')}
          className="mt-2 rounded-lg border border-slate-600 px-4 py-1.5 text-xs font-bold text-slate-200 hover:bg-slate-800 cursor-pointer"
        >
          Vào làm luôn (Bỏ qua)
        </button>
      </div>
    );
  }

  // ---------- RESULT RADAR ----------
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

  function renderRadar() {
    const cx = 140;
    const cy = 122;
    const rMax = 76;
    const angles = STRANDS.map((_, i) => ((-90 + i * 72) * Math.PI) / 180);
    const poly = (ratio: number) =>
      angles.map((a) => `${(cx + rMax * ratio * Math.cos(a)).toFixed(1)},${(cy + rMax * ratio * Math.sin(a)).toFixed(1)}`).join(' ');

    const scores = STRANDS.map((s) => {
      const list = questions.filter((q) => q.strandKey === s.key);
      const ok = list.filter((q) => answers[q.id] === q.correct).length;
      return { strand: s, ok, total: list.length, ratio: list.length ? ok / list.length : 0 };
    });

    const dataPts = angles
      .map((a, i) => {
        const r = Math.max(0.14, scores[i].ratio) * rMax;
        return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
      })
      .join(' ');

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        <div className="flex flex-col items-center">
          <svg viewBox="0 0 280 245" className="w-full max-w-[285px] h-auto" role="img" aria-label="Biểu đồ Radar năng lực 5 trụ cột">
            <polygon points={poly(1)} fill="none" stroke="var(--border-strong)" strokeWidth="1.3" />
            <polygon points={poly(0.8)} fill="none" stroke="var(--amber)" strokeDasharray="4 3" strokeWidth="1.4" />
            <polygon points={poly(0.5)} fill="none" stroke="var(--border)" strokeDasharray="3 3" strokeWidth="1" />
            {angles.map((a, i) => (
              <line key={i} x1={cx} y1={cy} x2={cx + rMax * Math.cos(a)} y2={cy + rMax * Math.sin(a)} stroke="var(--border)" />
            ))}
            <polygon points={dataPts} fill="var(--ok)" fillOpacity="0.25" stroke="var(--ok)" strokeWidth="2.4" />
            {angles.map((a, i) => (
              <text
                key={i}
                x={cx + (rMax + 29) * Math.cos(a)}
                y={cy + (rMax + 22) * Math.sin(a)}
                textAnchor="middle"
                fill="var(--ink)"
                fontSize="12"
                fontWeight="bold"
              >
                {scores[i].strand.label}
              </text>
            ))}
          </svg>
          <div className="flex gap-4 text-[11px] font-semibold text-[var(--muted)]">
            <span className="text-[var(--ok)]">● Hiện tại</span>
            <span className="text-[var(--amber)]">┄ Mục tiêu 80%</span>
          </div>
        </div>

        <div className="space-y-3">
          {scores.map((sc) => {
            const pct = Math.round(sc.ratio * 100);
            return (
              <div key={sc.strand.key} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-bold text-[var(--ink)]">
                    {sc.strand.label} ({sc.strand.en})
                  </span>
                  <span
                    className={`font-extrabold ${
                      pct >= 80 ? 'text-[var(--ok)]' : pct >= 50 ? 'text-[var(--amber)]' : 'text-[var(--bad)]'
                    }`}
                  >
                    {sc.ok}/{sc.total} ({pct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full border border-[var(--border)] bg-[var(--bg-soft)]">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${Math.max(8, pct)}%`, background: `var(${sc.strand.colorVar})` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fade-in">
      {bugToast && (
        <div className="rounded-xl border border-[var(--ok)] bg-[var(--ok-soft)] px-4 py-2.5 text-xs font-bold text-[var(--ok)]">
          {bugToast}
        </div>
      )}

      {/* Sticky Progress / Timer Bar */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 space-y-3 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--primary)]">
              {examMode === 'quick10' ? 'Đề chẩn đoán 10 câu' : 'Đề chuẩn kỳ thi 30 câu'} · {rule.badge}
            </span>
            <p className="text-xs text-[var(--muted)]">
              Đã trả lời: <strong>{Object.keys(answers).length}/{questions.length}</strong> · Chạm từ gạch chân để dịch &amp; nghe phát âm (đã tự động lưu).
            </p>
          </div>
          {!isResult && (
            <div className="flex items-center gap-2">
              <span className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 font-mono text-xs font-extrabold tabular-nums">
                ⏱ {formatClock(timeLeft)}
              </span>
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-xs font-bold cursor-pointer hover:border-[var(--primary)]"
              >
                {paused ? <Play size={13} /> : <Pause size={13} />}
              </button>
              <button
                type="button"
                onClick={submitExam}
                className="rounded-lg bg-[var(--primary)] px-4 py-1.5 text-xs font-extrabold text-white cursor-pointer hover:opacity-95"
              >
                Nộp bài →
              </button>
            </div>
          )}
        </div>

        {/* Staircase Question Palette */}
        <div className="flex flex-wrap gap-1.5">
          {questions.map((q, idx) => {
            const pick = answers[q.id];
            const isFlg = flagged[q.id];
            let cls = 'border-[var(--border)] bg-[var(--bg)] text-[var(--muted)]';
            if (isResult) {
              cls =
                pick === q.correct
                  ? 'border-[var(--ok)] bg-[var(--ok-soft)] text-[var(--ok)]'
                  : pick
                    ? 'border-[var(--bad)] bg-[var(--bad-soft)] text-[var(--bad)]'
                    : 'border-[var(--border-strong)] bg-[var(--bg-soft)] text-[var(--muted)]';
            } else if (isFlg) {
              cls = 'border-[var(--amber)] bg-[var(--amber-soft)] text-[var(--amber)]';
            } else if (pick) {
              cls = 'border-[var(--primary)] bg-[var(--primary)] text-white';
            }
            return (
              <a
                key={q.id}
                href={`#q-${q.id}`}
                className={`inline-flex h-7 w-7 items-center justify-center rounded-md border text-xs font-bold ${cls}`}
              >
                {idx + 1}
              </a>
            );
          })}
        </div>
      </div>

      {/* Result Summary Hero */}
      {isResult && lastAttempt && (
        <div className="rounded-2xl border-2 border-[var(--primary)] bg-[var(--card)] p-6 space-y-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-4">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--primary)]">
                Kết quả chấm theo {SCORING_RULES[lastAttempt.scoringMode].name}
              </span>
              <h2 className="text-2xl font-black text-[var(--ink)]">
                {lastAttempt.score} / {lastAttempt.maxScore} điểm
              </h2>
              <p className="text-xs text-[var(--muted)]">
                Đúng <strong className="text-[var(--ok)]">{lastAttempt.correctCount}</strong> · Sai{' '}
                <strong className="text-[var(--bad)]">{lastAttempt.wrongCount}</strong> · Bỏ trống{' '}
                <strong>{lastAttempt.blankCount}</strong> · Thời gian {formatClock(lastAttempt.durationSec)}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onOpenReview}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-xs font-extrabold text-white cursor-pointer hover:opacity-95"
              >
                <FileDown size={15} /> In Phiếu Câu Làm Sai (A4)
              </button>
              <button
                type="button"
                onClick={() => setStage('setup')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-xs font-bold text-[var(--ink)] cursor-pointer hover:border-[var(--primary)]"
              >
                <RotateCcw size={14} /> Làm đề khác
              </button>
            </div>
          </div>

          {renderRadar()}

          {/* Filter Pills */}
          <div className="flex flex-wrap gap-2 pt-2">
            {(
              [
                ['all', `Tất cả (${questions.length})`],
                ['correct', `Đúng (${lastAttempt.correctCount})`],
                ['wrong', `Sai (${lastAttempt.wrongCount})`],
                ['blank', `Bỏ trống (${lastAttempt.blankCount})`],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setFilter(k)}
                className={`rounded-full border px-3 py-1 text-xs font-bold cursor-pointer ${
                  filter === k
                    ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                    : 'border-[var(--border)] bg-[var(--bg)] text-[var(--muted)]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Question List */}
      <div className="space-y-4">
        {displayedQuestions.map((q) => {
          const originalIdx = questions.findIndex((item) => item.id === q.id);
          const pick = answers[q.id];
          const isCorrect = isResult && pick === q.correct;
          const borderCls = isResult
            ? isCorrect
              ? 'border-[var(--ok)]'
              : pick
                ? 'border-[var(--bad)]'
                : 'border-[var(--border-strong)]'
            : flagged[q.id]
              ? 'border-[var(--amber)]'
              : 'border-[var(--border)]';

          return (
            <article
              key={q.id}
              id={`q-${q.id}`}
              className={`scroll-mt-36 rounded-2xl border ${borderCls} bg-[var(--card)] p-5 space-y-3 shadow-2xs`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-0.5 text-xs font-extrabold">
                    Câu {originalIdx + 1}/{questions.length}
                  </span>
                  <span className="text-xs font-bold text-[var(--primary)]">{q.strandLabel}</span>
                  <span className="rounded bg-[var(--bg-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--muted)]">
                    {rule.badge}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {q.labTarget && (
                    <button
                      type="button"
                      onClick={() => onOpenLab(q.labTarget!)}
                      className="rounded-lg border border-[var(--cyan)] bg-[var(--cyan-soft)] px-2.5 py-1 text-xs font-bold text-[var(--cyan)] cursor-pointer hover:opacity-90"
                    >
                      {q.labBtnLabel}
                    </button>
                  )}
                  {!isResult && (
                    <>
                      {pick && (
                        <button
                          type="button"
                          onClick={() => clearAnswer(q.id)}
                          className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-xs font-bold text-[var(--muted)] hover:text-[var(--bad)] cursor-pointer"
                          title="Xóa lựa chọn để không bị trừ điểm sai"
                        >
                          Bỏ chọn
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => toggleFlag(q.id)}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold cursor-pointer ${
                          flagged[q.id]
                            ? 'border-[var(--amber)] bg-[var(--amber-soft)] text-[var(--amber)]'
                            : 'border-[var(--border)] bg-[var(--bg)] text-[var(--muted)]'
                        }`}
                      >
                        <Bookmark size={12} /> {flagged[q.id] ? 'Đã đánh dấu' : 'Để sau'}
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Bilingual Stem */}
              <div className="space-y-2">
                {lang !== 'vi' && (
                  <p className="text-[15px] font-semibold leading-relaxed text-[var(--ink)]">
                    {renderStemWithGlossary(q.enHtml, onOpenGlossary)}
                  </p>
                )}
                {lang === 'vi' && <p className="text-[15px] font-semibold leading-relaxed text-[var(--ink)]">{q.viText}</p>}
                {lang === 'both' && (
                  <div className="rounded-lg border-l-4 border-[var(--primary)] bg-[var(--bg-soft)] px-3 py-2 text-xs text-[var(--ink-soft)]">
                    <strong>Tiếng Việt:</strong> {q.viText}
                  </div>
                )}
              </div>

              {/* Inline SVG Diagram */}
              <div
                className="flex justify-center rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5 [&>svg]:w-full [&>svg]:max-w-md [&>svg]:h-auto"
                dangerouslySetInnerHTML={{ __html: q.svg }}
              />

              {/* Options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {q.options.map((opt) => {
                  const selected = pick === opt.key;
                  let optCls = 'border-[var(--border)] bg-[var(--bg)] hover:border-[var(--primary)]';
                  let keyCls = 'border-[var(--border-strong)] bg-[var(--card)] text-[var(--ink)]';
                  if (!isResult && selected) {
                    optCls = 'border-[var(--primary)] bg-[var(--primary-soft)] ring-1 ring-[var(--primary)]';
                    keyCls = 'border-[var(--primary)] bg-[var(--primary)] text-white';
                  } else if (isResult) {
                    if (opt.key === q.correct) {
                      optCls = 'border-[var(--ok)] bg-[var(--ok-soft)]';
                      keyCls = 'border-[var(--ok)] bg-[var(--ok)] text-white';
                    } else if (selected && opt.key !== q.correct) {
                      optCls = 'border-[var(--bad)] bg-[var(--bad-soft)]';
                      keyCls = 'border-[var(--bad)] bg-[var(--bad)] text-white';
                    }
                  }
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => selectAnswer(q.id, opt.key)}
                      className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition cursor-pointer ${optCls}`}
                    >
                      <span className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-extrabold ${keyCls}`}>
                        {isResult && opt.key === q.correct ? '✓' : opt.key}
                      </span>
                      <span className="text-xs leading-relaxed">
                        <span className="block font-semibold text-[var(--ink)]">{lang === 'vi' ? opt.vi : opt.en}</span>
                        {lang === 'both' && <span className="block text-[var(--muted)] mt-0.5">{opt.vi}</span>}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Post-submit Detailed Explanation & Bug Bounty */}
              {isResult && (
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 text-xs space-y-2">
                  <div className={`font-extrabold flex items-center gap-1.5 ${isCorrect ? 'text-[var(--ok)]' : 'text-[var(--bad)]'}`}>
                    {isCorrect ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />}
                    {isCorrect ? 'Chính xác!' : pick ? `Bạn chọn ${pick} — Đáp án đúng: ${q.correct}` : `Bỏ trống — Đáp án đúng: ${q.correct}`}
                  </div>
                  <div className="space-y-1">
                    {(['A', 'B', 'C', 'D'] as const).map((k) => (
                      <div key={k} className={k === q.correct ? 'font-semibold text-[var(--ink)]' : 'text-[var(--muted)]'}>
                        <strong>{k}:</strong> {q.distractors[k]}
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-[var(--border-strong)] pt-2 text-[var(--muted)]">
                    <span>📌 {q.audit} · Skill: {q.skillNode}</span>
                    <button
                      type="button"
                      onClick={() => setBugTarget(q)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2.5 py-1 font-bold text-[var(--ink)] hover:border-[var(--amber)] cursor-pointer"
                    >
                      <Flag size={12} className="text-[var(--amber)]" /> Thám tử báo lỗi (+★)
                    </button>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {!isResult && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
          <span className="text-xs text-[var(--muted)]">
            Đã trả lời <strong>{Object.keys(answers).length}/{questions.length}</strong> câu. Bấm nộp để xem Radar 5 mảng &amp; Phiếu lỗi sai A4.
          </span>
          <button
            type="button"
            onClick={submitExam}
            className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-2.5 text-sm font-extrabold text-white shadow-md hover:opacity-95 cursor-pointer"
          >
            Nộp bài &amp; Chấm điểm →
          </button>
        </div>
      )}

      {/* Bug Bounty Modal (only unlocked after submit!) */}
      {bugTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <form onSubmit={handleBugSubmit} className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-3.5 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--amber)]">🕵️ Thám tử Khoa học</span>
                <h3 className="text-base font-extrabold text-[var(--ink)]">Báo lỗi câu {bugTarget.id.toUpperCase()}</h3>
              </div>
              <button type="button" onClick={() => setBugTarget(null)} className="rounded-lg p-1 text-[var(--muted)] cursor-pointer">
                <X size={16} />
              </button>
            </div>
            <select
              value={bugCat}
              onChange={(e) => setBugCat(e.target.value as 'answer' | 'typo' | 'diagram' | 'other')}
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--ink)]"
            >
              <option value="answer">Sai đáp án / giải thích khoa học (+30 ★)</option>
              <option value="diagram">Hình vẽ minh họa khó nhìn / lỗi (+20 ★)</option>
              <option value="typo">Lỗi chính tả / dịch thuật (+10 ★)</option>
              <option value="other">Góp ý khác (+10 ★)</option>
            </select>
            <textarea
              required
              rows={3}
              placeholder="Mô tả ngắn chỗ cần sửa để thầy cô kiểm tra nhanh nhất..."
              value={bugNote}
              onChange={(e) => setBugNote(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--ink)]"
            />
            <button type="submit" className="w-full rounded-xl bg-[var(--primary)] py-2.5 text-xs font-extrabold text-white cursor-pointer">
              Gửi báo lỗi &amp; Nhận sao thưởng
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
