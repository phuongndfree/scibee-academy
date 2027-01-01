import { useMemo, useState } from 'react';
import { CheckSquare, Printer } from 'lucide-react';
import type { ExamGradeBand, ExamMode, Question, ScoringMode, SiteConfig, StrandKey } from '../../types';
import { STRANDS } from '../../data';
import { countQuestionsByGradeBand, SCORING_RULES, selectQuestionsForMode } from '../../domain/scoring';
import { buildPaperCode, parsePaperCode } from '../../domain/paperExam';
import { PaperPrintSheet } from './PaperPrintSheet';
import { PaperGraderPanel } from './PaperGraderPanel';

interface PaperExamViewProps {
  config: SiteConfig;
  questionsCatalog: Question[];
  onAttemptSaved: () => void;
  onOpenParent: () => void;
}

const GRADE_BANDS: { id: ExamGradeBand; label: string }[] = [
  { id: 'g4-5', label: 'Khối 4–5' },
  { id: 'g2-3', label: 'Khối 2–3' },
  { id: 'g6-7', label: 'Khối 6–7' },
  { id: 'all', label: 'Tất cả' },
];

export function PaperExamView({
  config,
  questionsCatalog,
  onAttemptSaved,
  onOpenParent,
}: PaperExamViewProps) {
  const [viewMode, setViewMode] = useState<'print' | 'grade'>('print');
  const [gradeBand, setGradeBand] = useState<ExamGradeBand>('g4-5');
  const [examMode, setExamMode] = useState<ExamMode>('quick10');
  const [strandFilter, setStrandFilter] = useState<StrandKey>('physics');
  const [scoringMode, setScoringMode] = useState<ScoringMode>('iksc');

  const [codeInput, setCodeInput] = useState('');

  const gradeCounts = useMemo(() => countQuestionsByGradeBand(questionsCatalog), [questionsCatalog]);
  const questions = useMemo(
    () => selectQuestionsForMode(questionsCatalog, examMode, strandFilter, gradeBand),
    [questionsCatalog, examMode, strandFilter, gradeBand]
  );

  const paperCode = useMemo(
    () => buildPaperCode({ gradeBand, examMode, strand: strandFilter, scoringMode }, questions),
    [gradeBand, examMode, strandFilter, scoringMode, questions]
  );
  const typedCode = codeInput.trim().toUpperCase();
  const codeMismatch = typedCode !== '' && typedCode !== paperCode;

  function handleCodeInput(value: string) {
    setCodeInput(value);
    const setup = parsePaperCode(value);
    if (!setup) return;
    setGradeBand(setup.gradeBand);
    setExamMode(setup.examMode);
    setStrandFilter(setup.strand);
    setScoringMode(setup.scoringMode);
  }

  const bandLabel = GRADE_BANDS.find((b) => b.id === gradeBand)?.label ?? 'Tổng hợp';
  const modeLabel =
    examMode === 'quick10'
      ? 'Đề nhanh'
      : examMode === 'strand_practice'
        ? `Chuyên đề ${STRANDS.find((s) => s.key === strandFilter)?.label ?? ''}`
        : 'Đề chuẩn';
  const paperTitle = `${modeLabel} · ${bandLabel} (${questions.length} câu)`;

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="no-print rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--primary)]">
              Học trên giấy · Chấm điểm số hóa
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-[var(--ink)]">In Đề Giấy A4 &amp; Chấm Đề Giấy</h1>
            <p className="text-xs text-[var(--muted)] mt-0.5">
              Cùng 1 đề được chọn sẽ dùng đồng nhất khi in A4 và khi nhập chuỗi đáp án để chấm điểm &amp; xuất Phiếu câu sai.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setViewMode('print')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold cursor-pointer ${
                viewMode === 'print'
                  ? 'bg-[var(--primary)] text-white'
                  : 'border border-[var(--border)] bg-[var(--bg)] text-[var(--ink-soft)]'
              }`}
            >
              <Printer size={14} /> 1. In Đề Giấy A4
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grade')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold cursor-pointer ${
                viewMode === 'grade'
                  ? 'bg-[var(--primary)] text-white'
                  : 'border border-[var(--border)] bg-[var(--bg)] text-[var(--ink-soft)]'
              }`}
            >
              <CheckSquare size={14} /> 2. Chấm Đề Giấy
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="space-y-1.5">
            <div className="font-extrabold text-[var(--ink)]">Khối lớp</div>
            <div className="flex flex-wrap gap-1.5">
              {GRADE_BANDS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setGradeBand(b.id)}
                  className={`rounded-lg border px-2.5 py-1.5 font-bold cursor-pointer ${
                    gradeBand === b.id
                      ? 'border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]'
                      : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-soft)]'
                  }`}
                >
                  {b.label} ({gradeCounts[b.id]})
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="font-extrabold text-[var(--ink)]">Cấu trúc đề</div>
            <div className="flex flex-wrap gap-1.5">
              {([
                ['quick10', '10 câu'],
                ['full30', 'Tối đa 30 câu'],
                ['strand_practice', 'Chuyên đề'],
              ] as const).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setExamMode(id)}
                  className={`rounded-lg border px-2.5 py-1.5 font-bold cursor-pointer ${
                    examMode === id
                      ? 'border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]'
                      : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-soft)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            {examMode === 'strand_practice' && (
              <div className="flex flex-wrap gap-1 pt-1">
                {STRANDS.map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => setStrandFilter(s.key)}
                    className={`rounded border px-2 py-0.5 text-[11px] font-bold cursor-pointer ${
                      strandFilter === s.key
                        ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                        : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-soft)]'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="font-extrabold text-[var(--ink)]">Luật chấm điểm</div>
            <div className="flex flex-wrap gap-1.5">
              {(['iksc', 'vanda', 'hkiso', 'pimso'] as ScoringMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setScoringMode(m)}
                  title={SCORING_RULES[m].badge}
                  className={`rounded-lg border px-2.5 py-1.5 font-bold uppercase cursor-pointer ${
                    scoringMode === m
                      ? 'border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]'
                      : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-soft)]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
            <div className="text-[11px] text-[var(--muted)]">{SCORING_RULES[scoringMode].badge}</div>
          </div>
        </div>
      </div>

      {viewMode === 'print' ? (
        <PaperPrintSheet config={config} title={paperTitle} paperCode={paperCode} questions={questions} scoringMode={scoringMode} />
      ) : (
        <>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-2 text-xs">
            <label htmlFor="paper-code-input" className="font-extrabold text-[var(--ink)]">
              Mã đề in trên giấy (nên nhập để chấm đúng đề con đã làm)
            </label>
            <input
              id="paper-code-input"
              value={codeInput}
              onChange={(e) => handleCodeInput(e.target.value)}
              placeholder={`VD: ${paperCode}`}
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 font-mono text-sm font-bold uppercase text-[var(--ink)] outline-none focus:border-[var(--primary)]"
            />
            {codeMismatch ? (
              <p role="alert" className="font-semibold text-[var(--bad)]">
                {parsePaperCode(typedCode)
                  ? 'Mã này không khớp với đề đang chọn. Nếu vừa nhập đúng mã trên giấy thì kho câu đã thay đổi từ lúc in: hãy dò bằng trang đáp án đã in, hoặc in đề mới.'
                  : 'Mã đề chưa đúng dạng. Ba mẹ xem lại mã ở góc phải đầu tờ đề.'}
              </p>
            ) : (
              <p className="text-[var(--muted)]">
                {typedCode ? '✓ Khớp với tờ đề đã in.' : `Chưa nhập mã: đang chấm theo đề chọn ở trên (${paperCode}).`}
              </p>
            )}
          </div>
          <PaperGraderPanel
            key={paperCode.slice(-8)}
            locked={codeMismatch}
            title={paperTitle}
            questions={questions}
            scoringMode={scoringMode}
            onAttemptSaved={onAttemptSaved}
            onOpenParent={onOpenParent}
          />
        </>
      )}
    </div>
  );
}
