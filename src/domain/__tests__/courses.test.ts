import { describe, expect, it } from 'vitest';
import { simulate } from '../courses/circuit';
import { buildReport, shuffle } from '../courses/report';
import { splitByTerms } from '../courses/terms';
import type { CourseContent } from '../courses/types';
import sampleCourse from '../../data/course_circuit_sample.json';

describe('Course circuit physics simulator', () => {
  it('simulates simple circuit (6V / 10Ω = 0.6A, 3.6W)', () => {
    const s = simulate('simple', true, [{ installed: true, bypassed: false }]);
    expect(s.status).toBe('normal');
    expect(s.current).toBe(0.6);
    expect(s.bulbs[0].power).toBe(3.6);
  });

  it('simulates series circuit with 2 bulbs (0.3A, 0.9W each)', () => {
    const s = simulate('series', true, [
      { installed: true, bypassed: false },
      { installed: true, bypassed: false },
    ]);
    expect(s.status).toBe('normal');
    expect(s.current).toBe(0.3);
    expect(s.bulbs[0].power).toBe(0.9);
    expect(s.bulbs[1].power).toBe(0.9);
  });

  it('keeps bulb 2 at 3.6W when bulb 1 is removed in parallel', () => {
    const s = simulate('parallel', true, [
      { installed: false, bypassed: false },
      { installed: true, bypassed: false },
    ]);
    expect(s.status).toBe('normal');
    expect(s.bulbs[0].power).toBe(0);
    expect(s.bulbs[1].power).toBe(3.6);
  });

  it('detects short circuit when a parallel bulb is bypassed', () => {
    const s = simulate('parallel', true, [
      { installed: true, bypassed: true },
      { installed: true, bypassed: false },
    ]);
    expect(s.status).toBe('short');
    expect(s.current).toBeNull();
  });

  it('opens circuit when switch is open', () => {
    const s = simulate('simple', false, [{ installed: true, bypassed: false }]);
    expect(s.status).toBe('open');
    expect(s.current).toBe(0);
  });
});

describe('Course report, shuffle & term highlighting', () => {
  const course = sampleCourse as unknown as CourseContent;

  it('validates sample circuit course has both stages and exactly 1 correct answer per question', () => {
    expect(course.questions.some((q) => q.stage === 'diagnostic')).toBe(true);
    expect(course.questions.some((q) => q.stage === 'practice')).toBe(true);
    for (const q of course.questions) {
      const correctCount = q.options.filter((o) => o.is_correct).length;
      expect(correctCount, `Question ${q.question_id}`).toBe(1);
    }
  });

  it('shuffles deterministically for the same seed', () => {
    const items = ['A', 'B', 'C', 'D'];
    expect(shuffle(items, 'seed-42')).toEqual(shuffle(items, 'seed-42'));
  });

  it('matches longer phrase "short circuit" before "circuit"', () => {
    const parts = splitByTerms('A short circuit breaks the circuit.', course.terms);
    const matched = parts.filter((p) => p.term).map((p) => p.text.toLowerCase());
    expect(matched[0]).toBe('short circuit');
    expect(matched[1]).toBe('circuit');
  });

  it('groups misconceptions sorted by count desc', () => {
    const answers: Record<string, string> = {};
    for (const q of course.questions) {
      const wrong = q.options.find((o) => !o.is_correct);
      if (wrong) answers[q.question_id] = wrong.id;
    }
    const report = buildReport(course, answers);
    expect(report.answered).toBe(course.questions.length);
    expect(report.correct).toBe(0);
    if (report.groups.length >= 2) {
      expect(report.groups[0].count).toBeGreaterThanOrEqual(report.groups[1].count);
    }
  });
});
