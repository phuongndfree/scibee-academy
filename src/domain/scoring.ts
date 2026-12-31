import type { ExamMode, Question, ScoringMode, StrandKey } from '../types';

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

export interface ResolvedScoringMode {
  mode: ScoringMode;
  exact: boolean;
}

const KNOWN_SCORING_MODES: ReadonlySet<string> = new Set<ScoringMode>([
  'vanda',
  'iksc',
  'hkiso',
  'pimso',
]);

/**
 * Maps a certification ID to its official ScoringMode.
 * Unmapped certifications (e.g. IMSO, ASMO, STEMCO, IBO/BBO) fall back to non-penalty `vanda`
 * with `exact: false` so the UI never silently applies an IKSC penalty.
 */
export function resolveScoringModeForCertification(certificationId: string): ResolvedScoringMode {
  const normalized = certificationId.trim().toLowerCase();
  if (KNOWN_SCORING_MODES.has(normalized)) {
    return { mode: normalized as ScoringMode, exact: true };
  }
  return { mode: 'vanda', exact: false };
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

/**
 * Selects a balanced 10-question diagnostic (2 per strand), a single strand topic set, or returns the full bank.
 */
export function selectQuestionsForMode(
  allQuestions: Question[],
  mode: ExamMode,
  strandFilter?: StrandKey
): Question[] {
  if (mode === 'full30') return allQuestions;
  if (mode === 'strand_practice' && strandFilter) {
    const filtered = allQuestions.filter((q) => q.strandKey === strandFilter);
    return filtered.length > 0 ? filtered : allQuestions;
  }
  const picked: Question[] = [];
  const used = new Set<string>();
  for (const strand of ALL_STRANDS) {
    const items = allQuestions.filter((q) => q.strandKey === strand).slice(0, 2);
    for (const q of items) {
      picked.push(q);
      used.add(q.id);
    }
  }
  if (picked.length < 10) {
    for (const q of allQuestions) {
      if (picked.length >= 10) break;
      if (!used.has(q.id)) {
        picked.push(q);
        used.add(q.id);
      }
    }
  }
  return picked;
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
