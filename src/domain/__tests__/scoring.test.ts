import { describe, expect, it } from 'vitest';
import {
  evaluateTrafficLight,
  gradeExam,
  resolveScoringModeForCertification,
  selectQuestionsForMode,
} from '../scoring';
import { canSubmitBugReport } from '../../lib/storage';
import type { BugReport, StrandKey } from '../../types';

function makeSampleQuestions(count = 10) {
  const strands: StrandKey[] = ['physics', 'biology', 'chemistry', 'earth', 'space'];
  return Array.from({ length: count }, (_, i) => ({
    id: `Q-${i + 1}`,
    strandKey: strands[i % strands.length],
    correct: 'A' as const,
  }));
}

describe('gradeExam — VANDA & IKSC scoring rules', () => {
  it('scores VANDA (+4 / 0 / 0) with no penalty for wrong answers', () => {
    const qs = makeSampleQuestions(10);
    const answers = Object.fromEntries(
      qs.map((q, idx) => [q.id, idx < 8 ? 'A' : 'B'])
    ) as Record<string, 'A' | 'B'>;

    const result = gradeExam(qs, answers, 'vanda');
    expect(result.correctCount).toBe(8);
    expect(result.wrongCount).toBe(2);
    expect(result.blankCount).toBe(0);
    expect(result.score).toBe(32);
    expect(result.maxScore).toBe(40);
  });

  it('scores IKSC (+3 / 0 / -0.75) accurately', () => {
    const qs = makeSampleQuestions(10);
    const answers = Object.fromEntries(
      qs.map((q, idx) => [q.id, idx < 8 ? 'A' : 'C'])
    ) as Record<string, 'A' | 'C'>;

    const result = gradeExam(qs, answers, 'iksc');
    expect(result.score).toBe(22.5);
    expect(result.maxScore).toBe(30);
  });

  it('clamps IKSC negative raw scores at 0 (never negative)', () => {
    const qs = makeSampleQuestions(10);
    const answers = Object.fromEntries(qs.map((q) => [q.id, 'D'])) as Record<string, 'D'>;

    const result = gradeExam(qs, answers, 'iksc');
    expect(result.rawScore).toBe(-7.5);
    expect(result.score).toBe(0);
  });

  it('does not penalize blank/deselected answers in IKSC', () => {
    const qs = makeSampleQuestions(10);
    const answers: Record<string, 'A'> = {
      'Q-1': 'A',
      'Q-2': 'A',
    };

    const result = gradeExam(qs, answers, 'iksc');
    expect(result.correctCount).toBe(2);
    expect(result.wrongCount).toBe(0);
    expect(result.blankCount).toBe(8);
    expect(result.score).toBe(6);
  });

  it('scores HKISO (+2 / 0 / -1) and PIMSO (+4 / 0 / -1) accurately', () => {
    const qs = makeSampleQuestions(10);
    const answers = Object.fromEntries(
      qs.map((q, idx) => [q.id, idx < 7 ? 'A' : idx < 9 ? 'B' : undefined])
    ) as Record<string, 'A' | 'B' | undefined>;

    const hk = gradeExam(qs, answers, 'hkiso');
    expect(hk.score).toBe(12); // 7*2 - 2*1
    expect(hk.maxScore).toBe(20);

    const pm = gradeExam(qs, answers, 'pimso');
    expect(pm.score).toBe(26); // 7*4 - 2*1
    expect(pm.maxScore).toBe(40);
  });

  it('filters questions by strand when mode is strand_practice', () => {
    const qs = makeSampleQuestions(10).map((q) => ({
      ...q,
      skillNode: q.id,
      strandLabel: q.strandKey,
      level: 'L1' as const,
      tags: ['IKSC'],
      enHtml: 'q',
      viText: 'q',
      options: [],
      distractors: { A: '', B: '', C: '', D: '' },
      vocabKeys: [],
      socratic: [],
      audit: '',
      svg: '',
    }));
    const bioOnly = selectQuestionsForMode(qs, 'strand_practice', 'biology');
    expect(bioOnly.length).toBe(2);
    expect(bioOnly.every((q) => q.strandKey === 'biology')).toBe(true);
  });

  it('resolves official scoring mode across all 8 certifications without silent IKSC fallback', () => {
    expect(resolveScoringModeForCertification('vanda')).toEqual({ mode: 'vanda', exact: true });
    expect(resolveScoringModeForCertification('IKSC')).toEqual({ mode: 'iksc', exact: true });
    expect(resolveScoringModeForCertification(' hkiso ')).toEqual({ mode: 'hkiso', exact: true });
    expect(resolveScoringModeForCertification('pimso')).toEqual({ mode: 'pimso', exact: true });

    for (const unmapped of ['imso', 'asmo', 'stemco', 'ibo-bbo']) {
      expect(resolveScoringModeForCertification(unmapped)).toEqual({ mode: 'vanda', exact: false });
    }
  });
});

describe('evaluateTrafficLight — locked Nấc 0 rules', () => {
  it('returns GREEN when paidOrders >= 20', () => {
    expect(evaluateTrafficLight({ completes: 160, paidOrders: 20 }).light).toBe('GREEN');
  });

  it('returns RED when completes >= 150 and paidOrders < 5', () => {
    expect(evaluateTrafficLight({ completes: 160, paidOrders: 3 }).light).toBe('RED');
  });

  it('overrides to YELLOW when conversion >= 8% (never RED)', () => {
    const res = evaluateTrafficLight({ completes: 50, paidOrders: 4 });
    expect(res.conversionPct).toBe(8);
    expect(res.light).toBe('YELLOW');
  });
});

describe('canSubmitBugReport — zero-cost anti-spam guard', () => {
  const now = new Date('2026-12-29T10:00:00.000Z');
  const makeBug = (questionId: string, createdAt = '2026-12-29T08:00:00.000Z'): BugReport => ({
    id: `bug-${questionId}`,
    questionId,
    category: 'typo',
    note: 'sample',
    createdAt,
    starsEarned: 0,
  });

  it('blocks duplicate report for the same question on the same day', () => {
    const res = canSubmitBugReport('PHY-1', [makeBug('PHY-1')], now);
    expect(res.allowed).toBe(false);
  });

  it('blocks more than 3 reports in a single calendar day', () => {
    const existing = [makeBug('Q1'), makeBug('Q2'), makeBug('Q3')];
    const res = canSubmitBugReport('Q4', existing, now);
    expect(res.allowed).toBe(false);
  });

  it('allows new report when under daily cap and previous reports were yesterday', () => {
    const existing = [
      makeBug('Q1', '2026-12-28T08:00:00.000Z'),
      makeBug('Q2', '2026-12-28T09:00:00.000Z'),
      makeBug('Q3', '2026-12-28T10:00:00.000Z'),
    ];
    expect(canSubmitBugReport('Q1', existing, now).allowed).toBe(true);
  });
});
