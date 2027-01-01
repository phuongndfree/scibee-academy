import { describe, expect, it } from 'vitest';
import {
  buildPaperCode,
  formatOrderedPicks,
  gradePaperSubmission,
  parsePaperAnswerInput,
  parsePaperCode,
  stripGlossaryMarkup,
} from '../paperExam';
import type { Question, StrandKey } from '../../types';

function makeQuestions(count = 4): Question[] {
  const strands: StrandKey[] = ['physics', 'biology', 'chemistry', 'earth', 'space'];
  const keys = ['A', 'B', 'C', 'D'] as const;
  return Array.from({ length: count }, (_, i) => ({
    id: `PQ-${i + 1}`,
    skillNode: `SK-${i + 1}`,
    grade: 4,
    strandKey: strands[i % strands.length],
    strandLabel: strands[i % strands.length],
    level: 'L1',
    tags: ['IKSC'],
    enHtml: `What is [[cell]] in question ${i + 1}?`,
    viText: `Câu ${i + 1}`,
    options: keys.map((k) => ({ key: k, en: k, vi: k })),
    correct: keys[i % 4],
    distractors: { A: 'a', B: 'b', C: 'c', D: 'd' },
    vocabKeys: [],
    socratic: ['h1', 'h2'],
    audit: 'test',
    svg: '',
  }));
}

describe('paperExam — clean A4 markup & answer string parser', () => {
  it('strips [[term]] and [[term|label]] glossary markers', () => {
    expect(stripGlossaryMarkup('A [[cell]] uses [[photosynthesis|quang hợp]] to live.')).toBe(
      'A cell uses quang hợp to live.'
    );
  });

  it('parses continuous strings with blanks and lowercase letters', () => {
    const res = parsePaperAnswerInput('ab-D.x', ['Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6']);
    expect(res.orderedPicks).toEqual(['A', 'B', undefined, 'D', undefined, undefined]);
    expect(res.answers).toEqual({ Q1: 'A', Q2: 'B', Q4: 'D' });
    expect(res.answeredCount).toBe(3);
    expect(res.blankCount).toBe(3);
    expect(res.invalidTokens).toEqual([]);
  });

  it('parses space/comma delimited tokens and flags invalid or extra tokens', () => {
    const res = parsePaperAnswerInput('A, z, -, B, C', ['Q1', 'Q2', 'Q3', 'Q4']);
    expect(res.orderedPicks).toEqual(['A', undefined, undefined, 'B']);
    expect(res.invalidTokens).toEqual(['z']);
    expect(res.extraCount).toBe(1);
    expect(formatOrderedPicks(res.orderedPicks)).toBe('A - - B');
  });

  it('parses numbered tokens like 1A 2.B 3:C 4-', () => {
    const res = parsePaperAnswerInput('1A 3:C 2.b 4- 9D', ['Q1', 'Q2', 'Q3', 'Q4']);
    expect(res.orderedPicks).toEqual(['A', 'B', 'C', undefined]);
    expect(res.extraCount).toBe(1);
    expect(res.invalidTokens).toEqual([]);
  });
});

describe('parsePaperAnswerInput — never shifts answers to another question', () => {
  const ids = Array.from({ length: 10 }, (_, i) => `Q${i + 1}`);
  const picks = (raw: string) => formatOrderedPicks(parsePaperAnswerInput(raw, ids).orderedPicks).replace(/ /g, '');

  it.each([
    ['1 A 2 B 3 C', 'ABC-------'],
    ['1A2B3C4D', 'ABCD------'],
    ['1. A 2. B 3. - 4. D', 'AB-D------'],
    ['1-A 2-B 3- 4D', 'AB-D------'],
    ['Câu 1: A, câu 3: C', 'A-C-------'],
    ['9A 10C', '--------AC'],
    ['ABCDA BCDAB', 'ABCDABCDAB'],
    ['ABCDA\nBC-AB', 'ABCDABC-AB'],
  ])('%s', (raw, expected) => {
    const res = parsePaperAnswerInput(raw, ids);
    expect(picks(raw)).toBe(expected);
    expect(res.invalidTokens).toEqual([]);
    expect(res.extraCount).toBe(0);
  });

  it.each(['1A 2B C D', '1A 1B', '1AB 2C', '2Z', '0A 1B', '1A 5'])('reports unreadable input: %s', (raw) => {
    expect(parsePaperAnswerInput(raw, ids).invalidTokens.length).toBeGreaterThan(0);
  });
});

describe('paper code — links a printed sheet to the exact same paper', () => {
  const qs = makeQuestions(4);
  const setup = { gradeBand: 'g4-5', examMode: 'strand_practice', strand: 'earth', scoringMode: 'hkiso' } as const;

  it('restores the setup from the printed code, ignoring case and spaces', () => {
    const code = buildPaperCode(setup, qs);
    expect(code).toMatch(/^K45-EAR-HK-[0-9A-F]{8}$/);
    expect(parsePaperCode(` ${code.toLowerCase()} `)).toEqual(setup);
    expect(parsePaperCode(buildPaperCode({ ...setup, examMode: 'full30' }, qs))?.examMode).toBe('full30');
  });

  it('rejects malformed codes', () => {
    for (const bad of ['', 'K45', 'K99-Q10-IK-00000000', 'K45-XXX-IK-00000000', 'K45-Q10-ZZ-00000000']) {
      expect(parsePaperCode(bad), bad).toBeNull();
    }
  });

  it('changes when questions, their order, or the answer key change', () => {
    const code = buildPaperCode(setup, qs);
    expect(buildPaperCode(setup, [...qs].reverse())).not.toBe(code);
    expect(buildPaperCode(setup, qs.slice(0, 3))).not.toBe(code);
    expect(buildPaperCode(setup, [{ ...qs[0], correct: 'B' }, ...qs.slice(1)])).not.toBe(code);
  });
});

describe('gradePaperSubmission — reuses all 4 Olympiad scoring rules', () => {
  const qs = makeQuestions(4); // correct: A, B, C, D
  const now = new Date('2026-12-31T02:00:00.000Z');

  it('grades IKSC (+3 / 0 / -0.75) and builds wrongQuestions + compatible attempt', () => {
    const res = gradePaperSubmission({
      questions: qs,
      rawInput: 'A B D -', // 2 right, 1 wrong, 1 blank
      scoringMode: 'iksc',
      title: 'Khối 4–5 (4 câu)',
      now,
    });
    expect(res.graded.score).toBe(5.25);
    expect(res.graded.maxScore).toBe(12);
    expect(res.attempt.examMode).toBe('set:Đề giấy A4 · Khối 4–5 (4 câu)');
    expect(res.attempt.correctCount).toBe(2);
    expect(res.attempt.wrongCount).toBe(1);
    expect(res.attempt.blankCount).toBe(1);
    expect(res.wrongQuestions.map((q) => q.id)).toEqual(['PQ-3', 'PQ-4']);
  });

  it('grades VANDA (+4 / 0 / 0), HKISO (+2 / 0 / -1), and PIMSO (+4 / 0 / -1)', () => {
    const vanda = gradePaperSubmission({ questions: qs, rawInput: 'A B D -', scoringMode: 'vanda', title: 'T', now });
    expect(vanda.graded.score).toBe(8);
    expect(vanda.graded.maxScore).toBe(16);

    const hkiso = gradePaperSubmission({ questions: qs, rawInput: 'A B D -', scoringMode: 'hkiso', title: 'T', now });
    expect(hkiso.graded.score).toBe(3); // 4 - 1
    expect(hkiso.graded.maxScore).toBe(8);

    const pimso = gradePaperSubmission({ questions: qs, rawInput: 'A B D -', scoringMode: 'pimso', title: 'T', now });
    expect(pimso.graded.score).toBe(7); // 8 - 1
    expect(pimso.graded.maxScore).toBe(16);
  });
});
