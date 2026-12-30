export type ExamSlug =
  | 'hkiso'
  | 'iksc'
  | 'vanda'
  | 'imso'
  | 'asmo'
  | 'pimso'
  | 'simso'
  | 'stemco'
  | 'ibo-bbo';

export type GradeBand = 'all' | 'g1-3' | 'g4-5' | 'g6-8' | 'g9-12';
export type ConcreteGradeBand = Exclude<GradeBand, 'all'>;
export type ExamAvailability = 'early_bird' | 'upcoming' | 'waitlist';
export type MockScoringMode = 'iksc' | 'vanda' | 'hkiso' | 'pimso';
export type ExamResourceKind = 'book' | 'app' | 'kit';

export interface ExamLevelRow {
  code: string;
  name: string;
  grades: string;
  gradeBands: ConcreteGradeBand[];
  questionCount: string;
  durationMin: number;
  notes: string;
}

export interface ExamScheduleItem {
  round: string;
  dateLabel: string;
  targetIso: string;
  status: string;
}

export interface ExamPackageOffer {
  id: string;
  title: string;
  kind: 'single' | 'combo' | 'waitlist';
  grades: string;
  priceVnd: number | null;
  listPriceVnd?: number;
  statusLabel: string;
  highlights: string[];
  ctaMode: 'vietqr' | 'waitlist';
}

export interface ExamResourceSuggestion {
  id: string;
  kind: ExamResourceKind;
  title: string;
  publisherOrSource: string;
  suitability: string;
  whyRecommended: string;
  vendorNote: string;
  actionLabel: string;
  internalTab?: 'labs' | 'courses' | 'exam' | 'home';
}

export interface ExamHub {
  slug: ExamSlug;
  shortName: string;
  fullName: string;
  organizerVn: string;
  availability: ExamAvailability;
  waveLabel: string;
  gradesSummary: string;
  gradeBands: ConcreteGradeBand[];
  languages: string;
  heroSummary: string;
  mockScoringMode: MockScoringMode;
  mockTagHint: string;
  overview: {
    formatSummary: string;
    scoringRule: string;
    strands: string[];
    levels: ExamLevelRow[];
  };
  schedule: {
    registrationPolicyNote: string;
    rounds: ExamScheduleItem[];
  };
  freeMock: {
    title: string;
    description: string;
    questionCount: number;
    durationMin: number;
    scoringMode: MockScoringMode;
    features: string[];
  };
  packages: ExamPackageOffer[];
  resources: ExamResourceSuggestion[];
}
