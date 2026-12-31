import { z } from 'zod';
import type { ExamHub, ExamScheduleItem, ExamSlug, GradeBand } from './types';

export const EXAM_SLUGS: readonly ExamSlug[] = [
  'hkiso',
  'iksc',
  'vanda',
  'imso',
  'asmo',
  'pimso',
  'simso',
  'stemco',
  'ibo-bbo',
] as const;

export const GRADE_BAND_OPTIONS: { id: GradeBand; label: string }[] = [
  { id: 'all', label: 'Tất cả lớp' },
  { id: 'g1-3', label: 'Lớp 1–3' },
  { id: 'g4-5', label: 'Lớp 4–5' },
  { id: 'g6-8', label: 'Lớp 6–8' },
  { id: 'g9-12', label: 'Lớp 9–12' },
];

export const FORBIDDEN_CLEANROOM_PATTERNS: RegExp[] = [
  /\.pdf\b/i,
  /drive\.google\.com/i,
  /globalscienceacademy/i,
  /fermat\s+edu/i,
  /cổ\s*đông/i,
  /\bmrr\b/i,
  /90%\s*phụ\s*huynh/i,
];

const ConcreteGradeBandSchema = z.enum(['g1-3', 'g4-5', 'g6-8', 'g9-12']);
const ExamSlugSchema = z.enum([
  'hkiso',
  'iksc',
  'vanda',
  'imso',
  'asmo',
  'pimso',
  'simso',
  'stemco',
  'ibo-bbo',
]);

export const ExamLevelRowSchema = z.object({
  code: z.string().min(1),
  name: z.string().min(1),
  grades: z.string().min(1),
  gradeBands: z.array(ConcreteGradeBandSchema).min(1),
  questionCount: z.string().min(1),
  durationMin: z.number().int().positive(),
  notes: z.string().min(1),
});

export const ExamScheduleItemSchema = z.object({
  round: z.string().min(1),
  dateLabel: z.string().min(1),
  targetIso: z.string().min(10),
  status: z.string().min(1),
});

export const ExamPackageOfferSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  kind: z.enum(['single', 'combo', 'waitlist']),
  grades: z.string().min(1),
  priceVnd: z.number().int().positive().nullable(),
  listPriceVnd: z.number().int().positive().optional(),
  statusLabel: z.string().min(1),
  highlights: z.array(z.string().min(1)).min(1),
  ctaMode: z.enum(['vietqr', 'waitlist']),
});

export const ExamResourceSuggestionSchema = z.object({
  id: z.string().min(1),
  kind: z.enum(['book', 'app', 'kit']),
  title: z.string().min(1),
  publisherOrSource: z.string().min(1),
  suitability: z.string().min(1),
  whyRecommended: z.string().min(1),
  vendorNote: z.string().min(1),
  actionLabel: z.string().min(1),
  internalTab: z.enum(['labs', 'courses', 'exam', 'home']).optional(),
});

export const ExamHubSchema = z.object({
  slug: ExamSlugSchema,
  shortName: z.string().min(1),
  fullName: z.string().min(1),
  organizerVn: z.string().min(1),
  availability: z.enum(['early_bird', 'upcoming', 'waitlist']),
  waveLabel: z.string().min(1),
  gradesSummary: z.string().min(1),
  gradeBands: z.array(ConcreteGradeBandSchema).min(1),
  languages: z.string().min(1),
  heroSummary: z.string().min(1),
  mockScoringMode: z.enum(['iksc', 'vanda', 'hkiso', 'pimso']),
  mockTagHint: z.string().min(1),
  overview: z.object({
    formatSummary: z.string().min(1),
    scoringRule: z.string().min(1),
    strands: z.array(z.string().min(1)).min(1),
    levels: z.array(ExamLevelRowSchema).min(1),
  }),
  schedule: z.object({
    registrationPolicyNote: z.string().min(1),
    rounds: z.array(ExamScheduleItemSchema).min(1),
  }),
  freeMock: z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    questionCount: z.number().int().positive(),
    durationMin: z.number().int().positive(),
    scoringMode: z.enum(['iksc', 'vanda', 'hkiso', 'pimso']),
    features: z.array(z.string().min(1)).min(1),
  }),
  packages: z.array(ExamPackageOfferSchema).min(1),
  resources: z.array(ExamResourceSuggestionSchema).min(1),
});

export function filterExamHubs(
  hubs: ExamHub[],
  gradeBand: GradeBand,
  query: string
): ExamHub[] {
  const q = query.trim().toLowerCase();
  return hubs.filter((hub) => {
    const bandMatch = gradeBand === 'all' || hub.gradeBands.includes(gradeBand);
    if (!bandMatch) return false;
    if (!q) return true;
    const haystack = [
      hub.shortName,
      hub.fullName,
      hub.organizerVn,
      hub.gradesSummary,
      hub.heroSummary,
      hub.waveLabel,
      ...hub.overview.strands,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}

export interface NextRoundInfo {
  round: ExamScheduleItem;
  daysLeft: number | null;
  isPast: boolean;
}

export function getNextUpcomingRound(hub: ExamHub, nowMs = Date.now()): NextRoundInfo {
  const rounds = hub.schedule.rounds;
  const parsed = rounds.map((r) => {
    const ts = Date.parse(r.targetIso);
    const days = Number.isNaN(ts) ? null : Math.ceil((ts - nowMs) / 86400000);
    return { round: r, daysLeft: days };
  });

  const upcoming = parsed
    .filter((item) => item.daysLeft !== null && item.daysLeft >= 0)
    .sort((a, b) => (a.daysLeft ?? 0) - (b.daysLeft ?? 0));

  if (upcoming.length > 0) {
    return { round: upcoming[0].round, daysLeft: upcoming[0].daysLeft, isPast: false };
  }

  const last = parsed[parsed.length - 1];
  return {
    round: last.round,
    daysLeft: last.daysLeft,
    isPast: last.daysLeft !== null && last.daysLeft < 0,
  };
}

export function parseExamHash(hash: string): ExamSlug | null {
  const trimmed = hash.trim().toLowerCase();
  if (!trimmed.startsWith('#exams/')) return null;
  const candidate = trimmed.slice('#exams/'.length).split('?')[0].split('/')[0];
  return (EXAM_SLUGS as readonly string[]).includes(candidate) ? (candidate as ExamSlug) : null;
}

export function isExamsDirectoryHash(hash: string): boolean {
  const trimmed = hash.trim().toLowerCase();
  return trimmed === '#exams' || trimmed.startsWith('#exams/');
}

export function findCleanroomViolations(payload: unknown): string[] {
  const serialized = JSON.stringify(payload);
  return FORBIDDEN_CLEANROOM_PATTERNS.filter((rx) => rx.test(serialized)).map((rx) => rx.source);
}
