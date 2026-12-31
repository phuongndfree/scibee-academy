import { describe, expect, it } from 'vitest';
import {
  countQuestionsByGradeBand,
  countQuestionsBySingleGrade,
  evaluateTrafficLight,
  extractExamSetGrades,
  formatAttemptModeLabel,
  formatExamSetGradeLabel,
  gradeExam,
  matchesGradeBand,
  scoringModeForCertification,
  selectQuestionsForMode,
  sortExamSets,
} from '../scoring';
import { canSubmitBugReport } from '../../lib/storage';
import type { BugReport, Question, StrandKey } from '../../types';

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

  it('caps full30 at 30 balanced questions, quick10 at 10, strand_practice at 10, and isolates grade bands (210Q stress test)', () => {
    const strands: StrandKey[] = ['physics', 'biology', 'chemistry', 'earth', 'space'];
    const makeBank = (prefix: string, grade: number, count: number): Question[] =>
      Array.from({ length: count }, (_, i) => ({
        id: `${prefix}-${i + 1}`,
        skillNode: `${prefix}-SK-${i + 1}`,
        grade,
        strandKey: strands[i % strands.length],
        strandLabel: strands[i % strands.length],
        level: 'L1',
        tags: ['HKISO', 'IKSC'],
        enHtml: `Question ${prefix} ${i + 1}`,
        viText: `Câu ${prefix} ${i + 1}`,
        options: [],
        correct: 'A',
        distractors: { A: '', B: '', C: '', D: '' },
        vocabKeys: [],
        socratic: [],
        audit: '',
        svg: '',
      }));

    const bank210 = [
      ...makeBank('G23', 2, 20),
      ...makeBank('G45', 4, 170),
      ...makeBank('G67', 6, 20),
    ];

    expect(countQuestionsByGradeBand(bank210)).toEqual({
      all: 210,
      'g2-3': 20,
      'g4-5': 170,
      'g6-7': 20,
    });

    const full = selectQuestionsForMode(bank210, 'full30', undefined, 'g4-5');
    expect(full).toHaveLength(30);
    expect(full.every((q) => q.grade === 4)).toBe(true);
    for (const s of strands) {
      expect(full.filter((q) => q.strandKey === s)).toHaveLength(6);
    }

    const quick = selectQuestionsForMode(bank210, 'quick10', undefined, 'g4-5');
    expect(quick).toHaveLength(10);
    for (const s of strands) {
      expect(quick.filter((q) => q.strandKey === s)).toHaveLength(2);
    }

    const topic = selectQuestionsForMode(bank210, 'strand_practice', 'biology', 'g4-5');
    expect(topic).toHaveLength(10);
    expect(topic.every((q) => q.strandKey === 'biology' && q.grade === 4)).toBe(true);

    const g23 = selectQuestionsForMode(bank210, 'full30', undefined, 'g2-3');
    expect(g23).toHaveLength(20);
    expect(g23.every((q) => q.grade === 2)).toBe(true);

    const g67 = selectQuestionsForMode(bank210, 'quick10', undefined, 'g6-7');
    expect(g67).toHaveLength(10);
    expect(g67.every((q) => q.grade === 6)).toBe(true);

    // Fallback safety when requested grade band has zero questions
    const onlyG4 = makeBank('ONLY4', 4, 5);
    const fallback = selectQuestionsForMode(onlyG4, 'quick10', undefined, 'g2-3');
    expect(fallback).toHaveLength(5);
  });

  it('maps certification IDs to exact Olympiad scoring rules (F15-Error B1)', () => {
    expect(scoringModeForCertification('vanda')).toBe('vanda');
    expect(scoringModeForCertification('hkiso')).toBe('hkiso');
    expect(scoringModeForCertification('HKISO')).toBe('hkiso');
    expect(scoringModeForCertification('pimso')).toBe('pimso');
    expect(scoringModeForCertification('iksc')).toBe('iksc');
    expect(scoringModeForCertification('imso')).toBe('iksc');
  });

  it('prioritizes exam questions for mock exams and practice questions for strand_practice with graceful fallback', () => {
    const base = {
      skillNode: 'SK-1',
      grade: 4,
      strandLabel: 'Vật lý',
      level: 'L1' as const,
      tags: ['HKISO'],
      enHtml: 'q',
      viText: 'q',
      options: [],
      correct: 'A' as const,
      distractors: { A: '', B: '', C: '', D: '' },
      vocabKeys: [],
      socratic: [],
      audit: '',
      svg: '',
    };
    const mixed: Question[] = [
      { ...base, id: 'PR-1', strandKey: 'physics', usageType: 'practice' },
      { ...base, id: 'PR-2', strandKey: 'physics', usageType: 'practice' },
      { ...base, id: 'PR-3', strandKey: 'biology', usageType: 'practice' },
      { ...base, id: 'EX-1', strandKey: 'physics', usageType: 'exam' },
      { ...base, id: 'EX-2', strandKey: 'physics', usageType: 'exam' },
      { ...base, id: 'EX-3', strandKey: 'biology', usageType: 'exam' },
      { ...base, id: 'BO-1', strandKey: 'physics', usageType: 'both' },
    ];

    const mockPicked = selectQuestionsForMode(mixed, 'quick10', undefined, 'g4-5');
    const mockPhy = mockPicked.filter((q) => q.strandKey === 'physics').map((q) => q.id);
    // Picks EX-1, EX-2 first; pads with BO-1 then PR-1, PR-2 so mock exam is not starved
    expect(mockPhy).toEqual(['EX-1', 'EX-2', 'BO-1', 'PR-1', 'PR-2']);
    expect(mockPicked.some((q) => q.id === 'EX-3')).toBe(true);
    expect(mockPicked.length).toBe(7);

    const practicePicked = selectQuestionsForMode(mixed, 'strand_practice', 'physics', 'g4-5');
    expect(practicePicked.slice(0, 3).map((q) => q.id)).toEqual(['PR-1', 'PR-2', 'BO-1']);
    expect(practicePicked.map((q) => q.id)).toEqual(['PR-1', 'PR-2', 'BO-1', 'EX-1', 'EX-2']);
  });

  it('formats attempt mode labels accurately without hardcoded 30 câu (F15-Error B4)', () => {
    expect(formatAttemptModeLabel('set:HKISO Đề 1', 2)).toBe('HKISO Đề 1 (2 câu)');
    expect(formatAttemptModeLabel('set:VANDA Trial')).toBe('VANDA Trial');
    expect(formatAttemptModeLabel('quick10', 10)).toBe('10 câu');
    expect(formatAttemptModeLabel('strand_practice', 8)).toBe('Chuyên đề (8 câu)');
    expect(formatAttemptModeLabel('full30', 28)).toBe('28 câu');
    expect(formatAttemptModeLabel('full30')).toBe('30 câu');
  });

  it('filters individual grades (g1..g7) and extracts/sorts exam sets cleanly', () => {
    const sample = [
      { id: '1', grade: 2, skillNode: 'S', strandKey: 'physics' as const, strandLabel: 'Vật lý', level: 'L1' as const, tags: [], enHtml: '', viText: '', options: [], correct: 'A' as const, distractors: { A: '', B: '', C: '', D: '' }, vocabKeys: [], socratic: [], audit: '', svg: '' },
      { id: '2', grade: 3, skillNode: 'S', strandKey: 'physics' as const, strandLabel: 'Vật lý', level: 'L1' as const, tags: [], enHtml: '', viText: '', options: [], correct: 'A' as const, distractors: { A: '', B: '', C: '', D: '' }, vocabKeys: [], socratic: [], audit: '', svg: '' },
      { id: '3', grade: 4, skillNode: 'S', strandKey: 'physics' as const, strandLabel: 'Vật lý', level: 'L1' as const, tags: [], enHtml: '', viText: '', options: [], correct: 'A' as const, distractors: { A: '', B: '', C: '', D: '' }, vocabKeys: [], socratic: [], audit: '', svg: '' },
      { id: '4', grade: 6, skillNode: 'S', strandKey: 'physics' as const, strandLabel: 'Vật lý', level: 'L1' as const, tags: [], enHtml: '', viText: '', options: [], correct: 'A' as const, distractors: { A: '', B: '', C: '', D: '' }, vocabKeys: [], socratic: [], audit: '', svg: '' },
    ];
    expect(matchesGradeBand(2, 'g2')).toBe(true);
    expect(matchesGradeBand(3, 'g2')).toBe(false);
    expect(countQuestionsBySingleGrade(sample)).toEqual({
      all: 4,
      g1: 0,
      g2: 1,
      g3: 1,
      g4: 1,
      g5: 0,
      g6: 1,
      g7: 0,
    });

    expect(extractExamSetGrades('HKISO Khối 2 · Dựa trên Vòng loại QG 2021–2022', 2, 3)).toEqual([2]);
    expect(extractExamSetGrades('HKISO Khối 2–3 · Dựa trên Chung kết QG 2019–2020', 2, 3)).toEqual([2, 3]);
    expect(extractExamSetGrades('IKSC Benjamin (Lớp 5–6) · Dựa trên đề 2019', 5, 6)).toEqual([5, 6]);
    expect(formatExamSetGradeLabel('HKISO Khối 2 · Dựa trên Vòng loại QG 2021–2022', 2, 3)).toBe('Khối 2');
    expect(formatExamSetGradeLabel('HKISO Khối 2–3 · Dựa trên Chung kết QG 2019–2020', 2, 3)).toBe('Khối 2–3');

    const sorted = sortExamSets([
      { name: 'IKSC Benjamin (Lớp 5–6) · Dựa trên đề 2019', certification: 'IKSC', gradeFrom: 5, gradeTo: 6 },
      { name: 'HKISO Khối 3 · Dựa trên Vòng loại QG 2020–2021', certification: 'HKISO', gradeFrom: 2, gradeTo: 3 },
      { name: 'HKISO Khối 2 · Dựa trên Vòng loại QG 2020–2021', certification: 'HKISO', gradeFrom: 2, gradeTo: 3 },
      { name: 'HKISO Khối 2 · Dựa trên Vòng loại QG 2021–2022', certification: 'HKISO', gradeFrom: 2, gradeTo: 3 },
    ]);
    expect(sorted.map((s) => s.name)).toEqual([
      'HKISO Khối 2 · Dựa trên Vòng loại QG 2021–2022',
      'HKISO Khối 2 · Dựa trên Vòng loại QG 2020–2021',
      'HKISO Khối 3 · Dựa trên Vòng loại QG 2020–2021',
      'IKSC Benjamin (Lớp 5–6) · Dựa trên đề 2019',
    ]);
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
