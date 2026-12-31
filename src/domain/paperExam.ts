import type { ExamAttempt, ExamGradeBand, ExamMode, Question, ScoringMode, StrandKey } from '../types';
import { gradeExam, type GradeResult } from './scoring';

export type AnswerLetter = 'A' | 'B' | 'C' | 'D';

const VALID_LETTERS = new Set<string>(['A', 'B', 'C', 'D']);
const BLANK_TOKENS = new Set<string>(['-', '_', '.', '?', '0', 'X']);

export interface PaperAnswerParseResult {
  answers: Record<string, AnswerLetter>;
  orderedPicks: Array<AnswerLetter | undefined>;
  answeredCount: number;
  blankCount: number;
  invalidTokens: string[];
  extraCount: number;
}

export interface PaperGradingResult {
  parsed: PaperAnswerParseResult;
  graded: GradeResult;
  attempt: ExamAttempt;
  wrongQuestions: Question[];
}

/**
 * Strips inline glossary markers (`[[term]]` or `[[term|label]]`) so printed A4
 * exam stems read cleanly without bracket artifacts.
 */
export function stripGlossaryMarkup(input: string): string {
  return (input || '')
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2')
    .replace(/\[\[([^\]]+)\]\]/g, '$1');
}

function normalizeSinglePick(ch: string): { kind: 'letter'; value: AnswerLetter } | { kind: 'blank' } | { kind: 'invalid' } {
  const upper = ch.toUpperCase();
  if (VALID_LETTERS.has(upper)) return { kind: 'letter', value: upper as AnswerLetter };
  if (BLANK_TOKENS.has(upper)) return { kind: 'blank' };
  return { kind: 'invalid' };
}

/** `1A`, `1. A`, `2:b`, `3-` — a question number, an optional separator, then one pick. */
const NUMBERED_PICK = /(\d+)\s*(?:[:.)=-]\s*)?([A-Za-z]|[-_.?])/g;

/**
 * Parses a student's paper answer sheet entered in any convenient format:
 * - Continuous or grouped string: `"ABCD-AB.D"`, `"ABCDA BCDAB"`
 * - Delimited picks: `"A B - D, C; A"`
 * - Numbered entries: `"1A 2B 3- 4D"`, `"1. A 2. B"`, `"1 A 2 B"`, `"1A2B"`
 *
 * Any digit 1–9 switches to numbered mode, so a question number is never mistaken for a pick.
 * Text that cannot be placed on a question goes to `invalidTokens`; callers must not grade it.
 */
export function parsePaperAnswerInput(raw: string, questionIds: string[]): PaperAnswerParseResult {
  const orderedPicks: Array<AnswerLetter | undefined> = new Array(questionIds.length).fill(undefined);
  const invalidTokens: string[] = [];
  let extraCount = 0;

  const text = (raw || '').normalize('NFC').replace(/(?:câu|cau)\s*(?=\d)/gi, ' ');

  if (/[1-9]/.test(text)) {
    const seen = new Set<number>();
    const leftover = text.replace(NUMBERED_PICK, (match: string, num: string, ch: string) => {
      const index = Number(num) - 1;
      const norm = normalizeSinglePick(ch);
      if (index >= questionIds.length) {
        extraCount += 1;
      } else if (index < 0 || norm.kind === 'invalid' || seen.has(index)) {
        invalidTokens.push(match.trim());
      } else {
        seen.add(index);
        orderedPicks[index] = norm.kind === 'letter' ? norm.value : undefined;
      }
      return ' ';
    });
    invalidTokens.push(...leftover.split(/[\s,;|]+/).filter((t) => /[^\-_.:)=?]/.test(t)));
  } else {
    [...text.replace(/[\s,;|]+/g, '')].forEach((ch, idx) => {
      if (idx >= questionIds.length) {
        extraCount += 1;
        return;
      }
      const norm = normalizeSinglePick(ch);
      if (norm.kind === 'letter') orderedPicks[idx] = norm.value;
      else if (norm.kind === 'invalid') invalidTokens.push(ch);
    });
  }

  const answers: Record<string, AnswerLetter> = {};
  let answeredCount = 0;
  for (let i = 0; i < questionIds.length; i++) {
    const pick = orderedPicks[i];
    if (pick) {
      answers[questionIds[i]] = pick;
      answeredCount += 1;
    }
  }

  return {
    answers,
    orderedPicks,
    answeredCount,
    blankCount: questionIds.length - answeredCount,
    invalidTokens,
    extraCount,
  };
}

/**
 * Serializes grid picks back to a compact space-separated string for 2-way input sync.
 */
export function formatOrderedPicks(orderedPicks: Array<AnswerLetter | undefined>): string {
  return orderedPicks.map((p) => p ?? '-').join(' ');
}

/**
 * Grades a paper-exam submission using the existing 4 Olympiad scoring rules in `scoring.ts`
 * and returns a compatible `ExamAttempt` ready for `saveAttempt()` and `WrongAnswerSheet`.
 */
export function gradePaperSubmission(params: {
  questions: Question[];
  rawInput: string;
  scoringMode: ScoringMode;
  title: string;
  now?: Date;
}): PaperGradingResult {
  const { questions, rawInput, scoringMode, title, now = new Date() } = params;
  const questionIds = questions.map((q) => q.id);
  const parsed = parsePaperAnswerInput(rawInput, questionIds);
  const graded = gradeExam(questions, parsed.answers, scoringMode);
  const wrongQuestions = questions.filter((q) => parsed.answers[q.id] !== q.correct);
  const cleanTitle = (title || 'Đề tổng hợp').trim().slice(0, 60);

  const attempt: ExamAttempt = {
    id: `paper-${now.getTime()}`,
    createdAt: now.toISOString(),
    examMode: `set:Đề giấy A4 · ${cleanTitle}`,
    scoringMode,
    questionIds,
    answers: { ...parsed.answers },
    correctCount: graded.correctCount,
    wrongCount: graded.wrongCount,
    blankCount: graded.blankCount,
    score: graded.score,
    maxScore: graded.maxScore,
    durationSec: 0,
  };

  return { parsed, graded, attempt, wrongQuestions };
}

export interface PaperSetup {
  gradeBand: ExamGradeBand;
  examMode: ExamMode;
  strand: StrandKey;
  scoringMode: ScoringMode;
}

const BAND_CODES: Record<ExamGradeBand, string> = { all: 'K0', 'g2-3': 'K23', 'g4-5': 'K45', 'g6-7': 'K67' };
const STRAND_CODES: Record<StrandKey, string> = {
  physics: 'PHY',
  biology: 'BIO',
  chemistry: 'CHE',
  earth: 'EAR',
  space: 'SPA',
};
const RULE_CODES: Record<ScoringMode, string> = { iksc: 'IK', vanda: 'VA', hkiso: 'HK', pimso: 'PI' };

function keyOf<K extends string>(codes: Record<K, string>, code: string): K | undefined {
  return (Object.keys(codes) as K[]).find((k) => codes[k] === code);
}

/** FNV-1a over what the child sees and what we grade against: question order, options and keys. */
function paperChecksum(questions: Question[]): string {
  const text = JSON.stringify(
    questions.map((q) => [q.id, q.enHtml, q.correct, q.options.map((o) => [o.key, o.en])])
  );
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193);
  }
  return (hash >>> 0).toString(16).toUpperCase().padStart(8, '0');
}

/**
 * Code printed on the paper, e.g. `K45-Q10-IK-1A2B3C4D`. The first three parts restore the
 * setup; the checksum proves the question bank still yields the very same paper.
 */
export function buildPaperCode(setup: PaperSetup, questions: Question[]): string {
  const mode = { quick10: 'Q10', full30: 'F30', strand_practice: STRAND_CODES[setup.strand] }[setup.examMode];
  return [BAND_CODES[setup.gradeBand], mode, RULE_CODES[setup.scoringMode], paperChecksum(questions)].join('-');
}

/** Reads the setup back from a printed code, or `null` when the code is malformed. */
export function parsePaperCode(code: string): PaperSetup | null {
  const m = code.trim().toUpperCase().match(/^(K\d+)-([A-Z0-9]{3})-([A-Z]{2})-[0-9A-F]{8}$/);
  if (!m) return null;
  const gradeBand = keyOf(BAND_CODES, m[1]);
  const scoringMode = keyOf(RULE_CODES, m[3]);
  const strand = keyOf(STRAND_CODES, m[2]);
  if (!gradeBand || !scoringMode) return null;
  if (m[2] === 'Q10') return { gradeBand, scoringMode, examMode: 'quick10', strand: 'physics' };
  if (m[2] === 'F30') return { gradeBand, scoringMode, examMode: 'full30', strand: 'physics' };
  return strand ? { gradeBand, scoringMode, examMode: 'strand_practice', strand } : null;
}
