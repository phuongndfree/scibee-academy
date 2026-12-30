import { describe, expect, it } from 'vitest';
import type { Question, StrandKey } from '../../types';
import { evaluateDiagnostic, selectDiagnosticQuestions } from '../diagnostic';
import { findCleanroomViolations } from '../exams/catalog';

function makeQ(id: string, strandKey: StrandKey, grade: number, level: 'L1' | 'L2' | 'L3', correct: 'A' | 'B' | 'C' | 'D' = 'A'): Question {
  return {
    id,
    skillNode: `${strandKey}-01`,
    grade,
    strandKey,
    strandLabel: strandKey,
    level,
    tags: ['HKISO'],
    enHtml: `Question ${id}`,
    viText: `Câu hỏi ${id}`,
    options: [
      { key: 'A', en: 'A', vi: 'A' },
      { key: 'B', en: 'B', vi: 'B' },
      { key: 'C', en: 'C', vi: 'C' },
      { key: 'D', en: 'D', vi: 'D' },
    ],
    correct,
    distractors: { A: 'a', B: 'b', C: 'c', D: 'd' },
    vocabKeys: [],
    socratic: ['s1', 's2'],
    audit: 'test',
    svg: '',
  };
}

const POOL: Question[] = [
  makeQ('p1', 'physics', 4, 'L1'),
  makeQ('p2', 'physics', 5, 'L2'),
  makeQ('b1', 'biology', 4, 'L1'),
  makeQ('b2', 'biology', 2, 'L1'),
  makeQ('c1', 'chemistry', 4, 'L1'),
  makeQ('e1', 'earth', 5, 'L2'),
  makeQ('s1', 'space', 5, 'L2'),
  makeQ('p3', 'physics', 6, 'L3'),
];

describe('Quick Diagnostic domain', () => {
  it('selects 6 balanced questions across 5 strands sorted L1 → L2 → L3', () => {
    const picked = selectDiagnosticQuestions(POOL, 'g4-5', 6);
    expect(picked).toHaveLength(6);
    const strands = new Set(picked.map((q) => q.strandKey));
    expect(strands.size).toBe(5);

    const rank = { L1: 1, L2: 2, L3: 3 };
    for (let i = 1; i < picked.length; i++) {
      expect(rank[picked[i].level]).toBeGreaterThanOrEqual(rank[picked[i - 1].level]);
    }
  });

  it('classifies all 3 tiers accurately at boundary thresholds', () => {
    const sample = POOL.slice(0, 6);
    const r0 = evaluateDiagnostic(sample, {}, 'g4-5');
    expect(r0.tier).toBe('foundation');
    expect(r0.accuracyPct).toBe(0);

    const r33 = evaluateDiagnostic(sample, { [sample[0].id]: 'A', [sample[1].id]: 'A' }, 'g4-5');
    expect(r33.tier).toBe('foundation');

    const r50 = evaluateDiagnostic(
      sample,
      { [sample[0].id]: 'A', [sample[1].id]: 'A', [sample[2].id]: 'A' },
      'g4-5'
    );
    expect(r50.tier).toBe('ready_mock');

    const r67 = evaluateDiagnostic(
      sample,
      {
        [sample[0].id]: 'A',
        [sample[1].id]: 'A',
        [sample[2].id]: 'A',
        [sample[3].id]: 'A',
      },
      'g4-5'
    );
    expect(r67.tier).toBe('ready_mock');

    const r83 = evaluateDiagnostic(
      sample,
      {
        [sample[0].id]: 'A',
        [sample[1].id]: 'A',
        [sample[2].id]: 'A',
        [sample[3].id]: 'A',
        [sample[4].id]: 'A',
      },
      'g4-5'
    );
    expect(r83.tier).toBe('olympiad_ready');

    const r100 = evaluateDiagnostic(
      sample,
      Object.fromEntries(sample.map((q) => [q.id, 'A'])),
      'g4-5'
    );
    expect(r100.tier).toBe('olympiad_ready');
    expect(r100.accuracyPct).toBe(100);
  });

  it('returns grade-band specific packages and clean-room book recommendations', () => {
    const sample = POOL.slice(0, 6);
    const g45 = evaluateDiagnostic(sample, {}, 'g4-5');
    expect(g45.recommendedPackage.action).toBe('vietqr');
    expect(g45.recommendedBooks).toHaveLength(2);
    expect(findCleanroomViolations(g45.recommendedBooks)).toEqual([]);

    const g23 = evaluateDiagnostic(sample, {}, 'g2-3');
    expect(g23.recommendedPackage.action).toBe('courses');
    expect(g23.recommendedBooks).toHaveLength(2);
    expect(findCleanroomViolations(g23.recommendedBooks)).toEqual([]);

    const g67 = evaluateDiagnostic(sample, Object.fromEntries(sample.map((q) => [q.id, 'A'])), 'g6-7');
    expect(g67.recommendedExams.some((e) => e.slug === 'imso')).toBe(true);
    expect(findCleanroomViolations(g67.recommendedBooks)).toEqual([]);
  });
});
