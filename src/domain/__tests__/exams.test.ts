import { describe, expect, it } from 'vitest';
import { EXAM_HUBS } from '../../data/exams/examHubs';
import {
  ExamHubSchema,
  filterExamHubs,
  findCleanroomViolations,
  getNextUpcomingRound,
  isExamsDirectoryHash,
  parseExamHash,
} from '../exams/catalog';

describe('Exam Hubs domain & clean-room integrity', () => {
  it('contains all 9 required Exam Hubs including SIMSO', () => {
    const slugs = EXAM_HUBS.map((h) => h.slug);
    expect(slugs).toEqual(['hkiso', 'iksc', 'vanda', 'imso', 'asmo', 'pimso', 'simso', 'stemco', 'ibo-bbo']);
  });

  it('validates every hub against ExamHubSchema (all 5 required blocks)', () => {
    for (const hub of EXAM_HUBS) {
      expect(() => ExamHubSchema.parse(hub)).not.toThrow();
      expect(hub.overview.levels.length).toBeGreaterThan(0);
      expect(hub.schedule.rounds.length).toBeGreaterThan(0);
      expect(hub.freeMock.questionCount).toBeGreaterThan(0);
      expect(hub.packages.length).toBeGreaterThan(0);
      expect(hub.resources.length).toBeGreaterThan(0);
    }
  });

  it('keeps early-bird 249K VietQR strictly scoped to Grade 4-5 IKSC & VANDA', () => {
    const vietQrHubs = EXAM_HUBS.filter((h) => h.packages.some((p) => p.ctaMode === 'vietqr')).map((h) => h.slug);
    expect(vietQrHubs.sort()).toEqual(['iksc', 'vanda']);
  });

  it('passes clean-room guard (ZERO PDFs, Drive links, watermarks, or internal leaks)', () => {
    expect(findCleanroomViolations(EXAM_HUBS)).toEqual([]);
  });

  it('filters hubs by grade band and search query', () => {
    const g912 = filterExamHubs(EXAM_HUBS, 'g9-12', '');
    expect(g912.some((h) => h.slug === 'ibo-bbo')).toBe(true);
    expect(g912.some((h) => h.slug === 'imso')).toBe(false);

    const byQuery = filterExamHubs(EXAM_HUBS, 'all', 'kangaroo');
    expect(byQuery.map((h) => h.slug)).toEqual(['iksc']);
  });

  it('parses #exams hashes without colliding with #admin', () => {
    expect(parseExamHash('#exams/hkiso')).toBe('hkiso');
    expect(parseExamHash('#exams/simso')).toBe('simso');
    expect(parseExamHash('#exams/ibo-bbo')).toBe('ibo-bbo');
    expect(parseExamHash('#exams/unknown')).toBeNull();
    expect(parseExamHash('#admin')).toBeNull();
    expect(isExamsDirectoryHash('#exams')).toBe(true);
    expect(isExamsDirectoryHash('#exams/vanda')).toBe(true);
    expect(isExamsDirectoryHash('#admin')).toBe(false);
  });

  it('computes the next upcoming round relative to a fixed date', () => {
    const vanda = EXAM_HUBS.find((h) => h.slug === 'vanda')!;
    const now = Date.parse('2027-02-01T00:00:00+07:00');
    const next = getNextUpcomingRound(vanda, now);
    expect(next.isPast).toBe(false);
    expect(next.round.round).toContain('Hạn đăng ký');
    expect(next.daysLeft).toBeGreaterThan(25);
  });
});
