import type { GlossaryEntry, LabId, Question, StrandKey } from '../types';
import {
  mapApprovedFreeQuestions,
  mapSingleQuestionRow,
  type RawQuestionRow,
} from '../domain/catalogMapper';
import { ALL_QUESTIONS, GLOSSARY, STRANDS } from '../data';
import { supabase } from './supabase';

export type DbQuestionRow = RawQuestionRow;

export interface DbGlossaryRow {
  term: string;
  vi: string;
  ipa: string;
  strand: string;
  explain_vi: string;
  example_vi: string;
  explain_en?: string | null;
  example_en?: string | null;
}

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
  optics: '🔦 Thử ngay Lab Quang học',
  human_body: '🫀 Thử ngay Lab Tim & Phổi',
};

export function mapDbQuestionRow(row: DbQuestionRow): Question | null {
  return mapSingleQuestionRow(row, STRAND_LABEL_MAP, LAB_BTN_LABELS);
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
      explainEn: row.explain_en?.trim() || undefined,
      exampleEn: row.example_en?.trim() || undefined,
    },
  ];
}

/**
 * Fetches live QA-approved FREE questions and glossary terms from Supabase Postgres.
 * Explicitly filters `access_tier = 'free'` so logged-in staff switching to B2C never
 * accidentally leak paid exam-set questions into the public free pool.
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
        .eq('access_tier', 'free')
        .order('id', { ascending: true }),
      supabase.from('glossary_terms').select('*').order('term', { ascending: true }),
    ]);

    const mappedFromDb =
      !qRes.error && qRes.data && qRes.data.length > 0
        ? mapApprovedFreeQuestions(qRes.data, STRAND_LABEL_MAP, LAB_BTN_LABELS)
        : [];

    const mappedQuestions: Question[] = mappedFromDb.length > 0 ? mappedFromDb : ALL_QUESTIONS;

    const mappedGlossary: Record<string, GlossaryEntry> =
      !gRes.error && gRes.data && gRes.data.length > 0
        ? Object.fromEntries(gRes.data.map(mapDbGlossaryRow))
        : GLOSSARY;

    const usedSupabase =
      mappedFromDb.length > 0 || (!gRes.error && Boolean(gRes.data && gRes.data.length > 0));

    return {
      questions: mappedQuestions,
      glossary: mappedGlossary,
      source: usedSupabase ? 'supabase' : 'fallback',
    };
  } catch {
    return { questions: ALL_QUESTIONS, glossary: GLOSSARY, source: 'fallback' };
  }
}
