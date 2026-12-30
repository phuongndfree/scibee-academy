import type { GlossaryEntry, LabId, Question, QuestionOption, StrandKey } from '../types';
import { ALL_QUESTIONS, GLOSSARY, STRANDS } from '../data';
import { supabase } from './supabase';

export interface PublishedCatalog {
  questions: Question[];
  glossary: Record<string, GlossaryEntry>;
  source: 'supabase' | 'fallback';
}

const STRAND_LABEL_MAP: Record<StrandKey, string> = STRANDS.reduce(
  (acc, s) => {
    acc[s.key] = s.label;
    return acc;
  },
  {} as Record<StrandKey, string>
);

const LAB_BTN_LABELS: Record<LabId, string> = {
  circuit: '⚡ Thử ngay Lab Mạch điện',
  lever: '⚖ Thử ngay Lab Đòn bẩy',
  eclipse: '🌑 Thử ngay Lab Nhật thực',
  photosynthesis: '🌿 Thử ngay Lab Quang hợp',
  separation: '🧪 Thử ngay Lab Tách chất',
  water_cycle: '💧 Thử ngay Lab Vòng tuần hoàn Nước',
};

export interface DbQuestionRow {
  id: string;
  skill_node_id: string;
  strand: string;
  level: string;
  curriculum_tags: string[] | null;
  lab_id: string | null;
  stem_en: string;
  stem_vi: string;
  options_json: unknown;
  correct_key: string;
  distractors_json: unknown;
  vocab_keys: string[] | null;
  socratic_json: unknown;
  audit_source: string | null;
  svg_markup: string | null;
}

export interface DbGlossaryRow {
  term: string;
  vi: string;
  ipa: string;
  strand: string;
  explain_vi: string;
  example_vi: string;
}

export function mapDbQuestionRow(row: DbQuestionRow): Question {
  const strandKey = row.strand as StrandKey;
  const labTarget = (row.lab_id as LabId | null) || undefined;
  return {
    id: row.id,
    skillNode: row.skill_node_id,
    strandKey,
    strandLabel: STRAND_LABEL_MAP[strandKey] ?? row.strand,
    level: row.level as 'L1' | 'L2' | 'L3',
    tags: row.curriculum_tags || [],
    labTarget,
    labBtnLabel: labTarget ? LAB_BTN_LABELS[labTarget] : undefined,
    enHtml: row.stem_en,
    viText: row.stem_vi,
    options: (row.options_json as unknown as QuestionOption[]) || [],
    correct: row.correct_key as 'A' | 'B' | 'C' | 'D',
    distractors: (row.distractors_json as unknown as Record<'A' | 'B' | 'C' | 'D', string>) || {
      A: '',
      B: '',
      C: '',
      D: '',
    },
    vocabKeys: row.vocab_keys || [],
    socratic: (row.socratic_json as unknown as string[]) || [],
    audit: row.audit_source || '',
    svg: row.svg_markup || '',
  };
}

export function mapDbGlossaryRow(row: DbGlossaryRow): [string, GlossaryEntry] {
  return [
    row.term,
    {
      vi: row.vi,
      ipa: row.ipa,
      strand: row.strand,
      explain: row.explain_vi,
      example: row.example_vi,
    },
  ];
}

/**
 * Fetches live QA-approved questions and glossary terms from Supabase Postgres.
 * Gracefully falls back to bundled static catalog if offline, empty, or erroring.
 */
export async function fetchPublishedCatalog(): Promise<PublishedCatalog> {
  if (!supabase) {
    return { questions: ALL_QUESTIONS, glossary: GLOSSARY, source: 'fallback' };
  }

  try {
    const [qRes, gRes] = await Promise.all([
      supabase
        .from('questions')
        .select('*')
        .eq('qa_status', 'approved')
        .order('id', { ascending: true }),
      supabase.from('glossary_terms').select('*').order('term', { ascending: true }),
    ]);

    const mappedQuestions: Question[] =
      !qRes.error && qRes.data && qRes.data.length > 0
        ? qRes.data.map(mapDbQuestionRow)
        : ALL_QUESTIONS;

    const mappedGlossary: Record<string, GlossaryEntry> =
      !gRes.error && gRes.data && gRes.data.length > 0
        ? Object.fromEntries(gRes.data.map(mapDbGlossaryRow))
        : GLOSSARY;

    const usedSupabase =
      (!qRes.error && Boolean(qRes.data && qRes.data.length > 0)) ||
      (!gRes.error && Boolean(gRes.data && gRes.data.length > 0));

    return {
      questions: mappedQuestions,
      glossary: mappedGlossary,
      source: usedSupabase ? 'supabase' : 'fallback',
    };
  } catch {
    return { questions: ALL_QUESTIONS, glossary: GLOSSARY, source: 'fallback' };
  }
}
