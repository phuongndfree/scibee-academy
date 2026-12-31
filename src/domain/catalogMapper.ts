import type { LabId, Question, QuestionOption, StrandKey } from '../types';

export interface RawQuestionRow {
  id: string;
  skill_node_id: string;
  grade: number;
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
  qa_status?: string | null;
  access_tier?: string | null;
  question_origin?: string | null;
  usage_type?: string | null;
  source_file?: string | null;
  exam_set_id?: string | null;
  exam_slot?: number | null;
  missing_reason?: string | null;
  replaces_ref?: string | null;
}

const VALID_STRANDS = new Set<StrandKey>(['physics', 'biology', 'chemistry', 'earth', 'space']);
const VALID_ANSWER_KEYS = new Set<'A' | 'B' | 'C' | 'D'>(['A', 'B', 'C', 'D']);

function parseValidOptions(raw: unknown): QuestionOption[] | null {
  if (!Array.isArray(raw) || raw.length !== 4) return null;
  const parsed: QuestionOption[] = [];
  const seenKeys = new Set<string>();

  for (const item of raw) {
    if (!item || typeof item !== 'object') return null;
    const obj = item as Record<string, unknown>;
    const key = typeof obj.key === 'string' ? obj.key.trim().toUpperCase() : '';
    const en = typeof obj.en === 'string' ? obj.en.trim() : '';
    const vi = typeof obj.vi === 'string' ? obj.vi : '';
    if (!VALID_ANSWER_KEYS.has(key as 'A' | 'B' | 'C' | 'D') || seenKeys.has(key) || !en) {
      return null;
    }
    seenKeys.add(key);
    parsed.push({ key: key as 'A' | 'B' | 'C' | 'D', en, vi });
  }

  return seenKeys.size === 4 ? parsed : null;
}

function parseDistractors(raw: unknown): Record<'A' | 'B' | 'C' | 'D', string> {
  const obj = raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  return {
    A: typeof obj.A === 'string' ? obj.A : '',
    B: typeof obj.B === 'string' ? obj.B : '',
    C: typeof obj.C === 'string' ? obj.C : '',
    D: typeof obj.D === 'string' ? obj.D : '',
  };
}

/**
 * Defensively maps a single raw Supabase question row into a student `Question`,
 * without filtering on `access_tier` (reused by `get_exam_set` for unlocked paid sets).
 * Returns `null` for malformed rows instead of crashing the UI.
 */
export function mapSingleQuestionRow(
  row: RawQuestionRow,
  strandLabels: Record<StrandKey, string>,
  labBtnLabels: Partial<Record<LabId, string>>
): Question | null {
  if (!row.id?.trim() || !row.stem_en?.trim()) return null;
  if (!VALID_STRANDS.has(row.strand as StrandKey)) return null;

  const correctKey = (row.correct_key || '').trim().toUpperCase();
  if (!VALID_ANSWER_KEYS.has(correctKey as 'A' | 'B' | 'C' | 'D')) return null;

  const options = parseValidOptions(row.options_json);
  if (!options) return null;

  const strandKey = row.strand as StrandKey;
  const rawLab = row.lab_id as LabId | null;
  const labTarget = rawLab && labBtnLabels[rawLab] ? rawLab : undefined;
  const level: 'L1' | 'L2' | 'L3' =
    row.level === 'L1' || row.level === 'L2' || row.level === 'L3' ? row.level : 'L1';

  return {
    id: row.id,
    skillNode: row.skill_node_id,
    grade: Number.isFinite(row.grade) ? row.grade : 4,
    strandKey,
    strandLabel: strandLabels[strandKey] ?? row.strand,
    level,
    tags: Array.isArray(row.curriculum_tags) ? row.curriculum_tags : [],
    labTarget,
    labBtnLabel: labTarget ? labBtnLabels[labTarget] : undefined,
    enHtml: row.stem_en,
    viText: row.stem_vi || '',
    options,
    correct: correctKey as 'A' | 'B' | 'C' | 'D',
    distractors: parseDistractors(row.distractors_json),
    vocabKeys: Array.isArray(row.vocab_keys) ? row.vocab_keys : [],
    socratic: Array.isArray(row.socratic_json)
      ? row.socratic_json.filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
      : [],
    audit: row.audit_source || '',
    svg: row.svg_markup || '',
    questionOrigin:
      row.question_origin === 'past_paper' ||
      row.question_origin === 'reconstructed' ||
      row.question_origin === 'practice_variant' ||
      row.question_origin === 'original'
        ? row.question_origin
        : undefined,
    usageType:
      row.usage_type === 'exam' || row.usage_type === 'practice' || row.usage_type === 'both'
        ? row.usage_type
        : undefined,
    sourceFile: row.source_file || undefined,
    examSetId: row.exam_set_id || undefined,
    examSlot: typeof row.exam_slot === 'number' ? row.exam_slot : undefined,
    missingReason:
      row.missing_reason === 'missing_text_or_watermark' ||
      row.missing_reason === 'missing_diagram_or_table' ||
      row.missing_reason === 'broken_official_key' ||
      row.missing_reason === 'duplicate_or_unusable' ||
      row.missing_reason === 'other'
        ? row.missing_reason
        : undefined,
    replacesRef: row.replaces_ref || undefined,
  };
}

/**
 * Defensively maps raw Supabase question rows into public free-tier student questions.
 * - Strictly allows ONLY `qa_status === 'approved'` AND `(access_tier ?? 'free') === 'free'`.
 * - Drops malformed rows instead of crashing the exam screen.
 */
export function mapApprovedFreeQuestions(
  rows: RawQuestionRow[],
  strandLabels: Record<StrandKey, string>,
  labBtnLabels: Partial<Record<LabId, string>>
): Question[] {
  const result: Question[] = [];
  for (const row of rows) {
    if (row.qa_status !== 'approved') continue;
    if ((row.access_tier ?? 'free') !== 'free') continue;
    const mapped = mapSingleQuestionRow(row, strandLabels, labBtnLabels);
    if (mapped) result.push(mapped);
  }
  return result;
}
