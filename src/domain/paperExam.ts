import type { ExamAttempt, Question, ScoringMode } from '../types';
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

/**
 * Parses a student's paper answer sheet entered in any convenient format:
 * - Continuous string: `"ABCD-AB.D"`
 * - Delimited tokens: `"A B - D, C; A"`
 * - Numbered entries: `"1A 2B 3- 4D"` or `"1.A, 2:B"`
 */
export function parsePaperAnswerInput(raw: string, questionIds: string[]): PaperAnswerParseResult {
  const orderedPicks: Array<AnswerLetter | undefined> = new Array(questionIds.length).fill(undefined);
  const invalidTokens: string[] = [];
  let extraCount = 0;

  const trimmed = (raw || '').trim();
  if (trimmed.length > 0) {
    const tokens = trimmed.split(/[\s,;|\n\r]+/).filter(Boolean);
    const hasNumbered = tokens.some((t) => /^\d+[:.)\-=]?[A-Za-z\-_.?0]$/.test(t));

    if (hasNumbered) {
      for (const tok of tokens) {
        const m = tok.match(/^(\d+)[:.)\-=]?([A-Za-z\-_.?0])$/);
        if (!m) {
          invalidTokens.push(tok);
          continue;
        }
        const index = Number(m[1]) - 1;
        if (index < 0 || index >= questionIds.length) {
          extraCount += 1;
          continue;
        }
        const norm = normalizeSinglePick(m[2]);
        if (norm.kind === 'letter') orderedPicks[index] = norm.value;
        else if (norm.kind === 'blank') orderedPicks[index] = undefined;
        else invalidTokens.push(tok);
      }
    } else if (tokens.length === 1 && tokens[0].length > 1) {
      const chars = [...tokens[0]];
      chars.forEach((ch, idx) => {
        if (idx >= questionIds.length) {
          extraCount += 1;
          return;
        }
        const norm = normalizeSinglePick(ch);
        if (norm.kind === 'letter') orderedPicks[idx] = norm.value;
        else if (norm.kind === 'blank') orderedPicks[idx] = undefined;
        else invalidTokens.push(ch);
      });
    } else {
      tokens.forEach((tok, idx) => {
        if (idx >= questionIds.length) {
          extraCount += 1;
          return;
        }
        if (tok.length !== 1) {
          invalidTokens.push(tok);
          return;
        }
        const norm = normalizeSinglePick(tok);
        if (norm.kind === 'letter') orderedPicks[idx] = norm.value;
        else if (norm.kind === 'blank') orderedPicks[idx] = undefined;
        else invalidTokens.push(tok);
      });
    }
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
