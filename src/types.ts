export type StrandKey = 'physics' | 'biology' | 'chemistry' | 'earth' | 'space';
export type LangMode = 'en' | 'both' | 'vi';
export type ThemeMode = 'light' | 'dark';
export type AppTab = 'home' | 'exams' | 'courses' | 'exam' | 'paper' | 'glossary' | 'diagnostic' | 'labs' | 'calendar' | 'parent';
export type LabId = 'circuit' | 'lever' | 'eclipse' | 'photosynthesis' | 'separation' | 'water_cycle' | 'optics' | 'human_body';
export type ScoringMode = 'vanda' | 'iksc' | 'hkiso' | 'pimso';
export type ExamMode = 'quick10' | 'full30' | 'strand_practice';
export type ExamGradeBand = 'all' | 'g2-3' | 'g4-5' | 'g6-7';
export type SingleGradeFilter = 'all' | 'g1' | 'g2' | 'g3' | 'g4' | 'g5' | 'g6' | 'g7';
export type ExamGradeFilter = ExamGradeBand | SingleGradeFilter;

export interface GlossaryEntry {
  vi: string;
  ipa: string;
  strand: string;
  explain: string;
  example: string;
  explainEn?: string;
  exampleEn?: string;
}

export interface QuestionOption {
  key: 'A' | 'B' | 'C' | 'D';
  en: string;
  vi: string;
}

export interface Question {
  id: string;
  skillNode: string;
  grade?: number;
  strandKey: StrandKey;
  strandLabel: string;
  level: 'L1' | 'L2' | 'L3';
  tags: string[];
  labTarget?: LabId;
  labBtnLabel?: string;
  enHtml: string;
  viText: string;
  options: QuestionOption[];
  correct: 'A' | 'B' | 'C' | 'D';
  distractors: Record<'A' | 'B' | 'C' | 'D', string>;
  vocabKeys: string[];
  socratic: string[];
  audit: string;
  svg: string;
  questionOrigin?: 'past_paper' | 'reconstructed' | 'practice_variant' | 'original';
  usageType?: 'exam' | 'practice' | 'both';
  sourceFile?: string;
  examSetId?: string;
  examSlot?: number;
  missingReason?:
    | 'missing_text_or_watermark'
    | 'missing_diagram_or_table'
    | 'broken_official_key'
    | 'duplicate_or_unusable'
    | 'other';
  replacesRef?: string;
}

export interface StrandMeta {
  key: StrandKey;
  label: string;
  en: string;
  colorVar: string;
}

export interface ExpertProfile {
  name: string;
  title: string;
  institution: string;
  bio: string;
  highlights: string[];
}

export interface SiteConfig {
  brandName: string;
  tagline: string;
  parentPin: string;
  bank: {
    name: string;
    code: string;
    accountNumber: string;
    accountNameAscii: string;
    accountNameDisplay: string;
  };
  pricing: {
    earlyBird: number;
    listPrice: number;
    bundleTwo: number;
    exam90: number;
    exam90List: number;
    pro365: number;
    earlyBirdDeadline: string;
  };
  contact: {
    zaloPhone: string;
    zaloGroupUrl: string;
    email: string;
  };
  expert: ExpertProfile;
}

export interface ExamAttempt {
  id: string;
  createdAt: string;
  examMode: ExamMode | `set:${string}`;
  scoringMode: ScoringMode;
  questionIds: string[];
  answers: Record<string, 'A' | 'B' | 'C' | 'D'>;
  correctCount: number;
  wrongCount: number;
  blankCount: number;
  score: number;
  maxScore: number;
  durationSec: number;
  /** Hồ sơ con đang học lúc làm bài; trống khi chưa đăng nhập. */
  studentId?: string;
}

export interface BugReport {
  id: string;
  questionId: string;
  category: 'answer' | 'typo' | 'diagram' | 'other';
  note: string;
  createdAt: string;
  starsEarned: number;
}

export interface PreSaleOrder {
  orderCode: string;
  parentName: string;
  zaloPhone: string;
  childGrade: string;
  refCode: string;
  amount: number;
  memo: string;
  packageCode?: string;
  createdAt: string;
  status: 'pending_transfer' | 'notified_paid';
}

export interface LeadEntry {
  id: string;
  parentName: string;
  zaloPhone: string;
  childGrade: string;
  source: string;
  createdAt: string;
}
