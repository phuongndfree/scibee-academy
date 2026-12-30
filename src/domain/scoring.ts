import type { ExamGradeBand, ExamMode, Question, ScoringMode, StrandKey } from '../types';

export interface ScoringRule {
  name: string;
  right: number;
  blank: number;
  wrong: number;
  badge: string;
}

export const SCORING_RULES: Record<ScoringMode, ScoringRule> = {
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
  hkiso: {
    name: 'Luật HKISO Science (Trừ điểm sai)',
    right: 2,
    blank: 0,
    wrong: -1,
    badge: 'Đúng +2 · Bỏ trống 0 · Sai −1',
  },
  pimso: {
    name: 'Luật PIMSO Science (Trừ điểm sai)',
    right: 4,
    blank: 0,
    wrong: -1,
    badge: 'Đúng +4 · Bỏ trống 0 · Sai −1',
  },
};

/**
 * Maps a certification ID from `exam_sets` to the exact Olympiad scoring rule.
 * Fixes F15-Error B1 (HKISO was previously graded as IKSC).
 */
export function scoringModeForCertification(certId: string): ScoringMode {
  const id = (certId || '').trim().toLowerCase();
  if (id === 'vanda') return 'vanda';
  if (id === 'hkiso') return 'hkiso';
  if (id === 'pimso') return 'pimso';
  return 'iksc';
}

/**
 * Formats an attempt's exam mode label accurately for history tables (Fixes F15-Error B4).
 */
export function formatAttemptModeLabel(examMode: string, questionCount?: number): string {
  const countSuffix = typeof questionCount === 'number' && questionCount > 0 ? ` (${questionCount} câu)` : '';
  if (examMode.startsWith('set:')) {
    return `${examMode.slice(4)}${countSuffix}`;
  }
  if (examMode === 'quick10') return '10 câu';
  if (examMode === 'strand_practice') {
    return `Chuyên đề${countSuffix}`;
  }
  return typeof questionCount === 'number' && questionCount > 0 ? `${questionCount} câu` : '30 câu';
}

export interface StrandStat {
  strandKey: StrandKey;
  correct: number;
  total: number;
  pct: number;
}

export interface GradeResult {
  correctCount: number;
  wrongCount: number;
  blankCount: number;
  rawScore: number;
  score: number;
  maxScore: number;
  accuracyPct: number;
  strandStats: Record<StrandKey, StrandStat>;
}

const ALL_STRANDS: StrandKey[] = ['physics', 'biology', 'chemistry', 'earth', 'space'];

export function matchesGradeBand(grade: number | undefined, band: ExamGradeBand): boolean {
  if (band === 'all') return true;
  const g = grade ?? 4;
  if (band === 'g2-3') return g >= 1 && g <= 3;
  if (band === 'g4-5') return g >= 4 && g <= 5;
  return g >= 6 && g <= 12;
}

export function countQuestionsByGradeBand(allQuestions: Question[]): Record<ExamGradeBand, number> {
  return {
    all: allQuestions.length,
    'g2-3': allQuestions.filter((q) => matchesGradeBand(q.grade, 'g2-3')).length,
    'g4-5': allQuestions.filter((q) => matchesGradeBand(q.grade, 'g4-5')).length,
    'g6-7': allQuestions.filter((q) => matchesGradeBand(q.grade, 'g6-7')).length,
  };
}

function pickBalancedQuestions(pool: Question[], targetTotal: number, perStrand: number): Question[] {
  const picked: Question[] = [];
  const used = new Set<string>();
  for (const strand of ALL_STRANDS) {
    const items = pool.filter((q) => q.strandKey === strand).slice(0, perStrand);
    for (const q of items) {
      if (picked.length >= targetTotal) break;
      picked.push(q);
      used.add(q.id);
    }
  }
  if (picked.length < targetTotal) {
    for (const q of pool) {
      if (picked.length >= targetTotal) break;
      if (!used.has(q.id)) {
        picked.push(q);
        used.add(q.id);
      }
    }
  }
  return picked;
}

function usageRankForMode(q: Question, mode: ExamMode): number {
  const usage = q.usageType ?? 'both';
  if (mode === 'strand_practice') {
    if (usage === 'practice') return 0;
    if (usage === 'both') return 1;
    return 2;
  }
  if (usage === 'exam') return 0;
  if (usage === 'both') return 1;
  return 2;
}

/**
 * Orders questions so mock exams (`quick10` / `full30`) prioritize real past papers
 * (`usageType = 'exam'`) first, while `strand_practice` prioritizes `'practice'` first —
 * gracefully falling back to the remaining pool if a grade band is not yet filled.
 */
export function prioritizeByUsage(pool: Question[], mode: ExamMode): Question[] {
  return [...pool].sort((a, b) => usageRankForMode(a, mode) - usageRankForMode(b, mode));
}

/**
 * Selects a balanced 10-question diagnostic (2 per strand), a capped 30-question exam (6 per strand),
 * or up to 10 questions for single-strand topic practice — always respecting gradeBand.
 */
export function selectQuestionsForMode(
  allQuestions: Question[],
  mode: ExamMode,
  strandFilter?: StrandKey,
  gradeBand: ExamGradeBand = 'all'
): Question[] {
  const rawPool =
    gradeBand === 'all' ? allQuestions : allQuestions.filter((q) => matchesGradeBand(q.grade, gradeBand));
  const pool = prioritizeByUsage(rawPool.length > 0 ? rawPool : allQuestions, mode);

  if (mode === 'full30') {
    return pickBalancedQuestions(pool, 30, 6);
  }
  if (mode === 'strand_practice' && strandFilter) {
    const filtered = pool.filter((q) => q.strandKey === strandFilter);
    return (filtered.length > 0 ? filtered : pool).slice(0, 10);
  }
  return pickBalancedQuestions(pool, 10, 2);
}

export function gradeExam(
  questions: Pick<Question, 'id' | 'strandKey' | 'correct'>[],
  answers: Record<string, 'A' | 'B' | 'C' | 'D' | undefined>,
  scoringMode: ScoringMode
): GradeResult {
  const rule = SCORING_RULES[scoringMode];
  let correctCount = 0;
  let wrongCount = 0;
  let blankCount = 0;

  const strandStats = Object.fromEntries(
    ALL_STRANDS.map((k) => [k, { strandKey: k, correct: 0, total: 0, pct: 0 }])
  ) as Record<StrandKey, StrandStat>;

  for (const q of questions) {
    const pick = answers[q.id];
    strandStats[q.strandKey].total += 1;

    if (!pick) {
      blankCount += 1;
    } else if (pick === q.correct) {
      correctCount += 1;
      strandStats[q.strandKey].correct += 1;
    } else {
      wrongCount += 1;
    }
  }

  for (const k of ALL_STRANDS) {
    const s = strandStats[k];
    s.pct = s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0;
  }

  const rawScore = correctCount * rule.right + wrongCount * rule.wrong + blankCount * rule.blank;
  const score = Math.max(0, Math.round(rawScore * 100) / 100);
  const maxScore = questions.length * rule.right;
  const accuracyPct = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;

  return {
    correctCount,
    wrongCount,
    blankCount,
    rawScore,
    score,
    maxScore,
    accuracyPct,
    strandStats,
  };
}

export type TrafficLight = 'GREEN' | 'YELLOW' | 'RED';

export interface TrafficLightInput {
  completes: number;
  paidOrders: number;
  completionRatePct?: number;
  zaloOptInPct?: number;
}

export interface TrafficLightResult {
  light: TrafficLight;
  conversionPct: number;
  reason: string;
}

/**
 * Locked Nấc 0 (14-day validation) decision rules:
 * - GREEN:  paidOrders >= 20 -> Proceed to full build.
 * - YELLOW: 5..19 orders with (>= 150 completes OR conv >= 8%),
 *           OR override rule: conv >= 8% (NEVER Red, fix traffic channel).
 * - RED:    otherwise (< 5 orders with >= 150 completes, or < 100 completes & < 5 orders & conv < 8%).
 */
export function evaluateTrafficLight(input: TrafficLightInput): TrafficLightResult {
  const { completes, paidOrders } = input;
  const conversionPct = completes > 0 ? Math.round((paidOrders / completes) * 10000) / 100 : 0;

  if (paidOrders >= 20) {
    return {
      light: 'GREEN',
      conversionPct,
      reason: `Đạt ${paidOrders} đơn (>= 20 đơn). Đủ điều kiện tiến hành build MVP & Wave 1.`,
    };
  }

  if (conversionPct >= 8) {
    return {
      light: 'YELLOW',
      conversionPct,
      reason: `Tỷ lệ chuyển đổi ${conversionPct}% (>= 8% — override không bao giờ Đỏ). Gia hạn 7 ngày & bơm traffic.`,
    };
  }

  if (paidOrders >= 5 && paidOrders <= 19 && completes >= 150) {
    return {
      light: 'YELLOW',
      conversionPct,
      reason: `Đạt ${paidOrders} đơn trên ${completes} bài hoàn thành. Gia hạn 7 ngày (≤ 1tr ads) để chốt offer.`,
    };
  }

  return {
    light: 'RED',
    conversionPct,
    reason: `Chỉ đạt ${paidOrders} đơn / ${completes} bài hoàn thành (${conversionPct}%). Dừng hoặc pivot ngách.`,
  };
}
