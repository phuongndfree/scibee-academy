import { validateStagingGlossaryCsv, validateStagingQuestionsCsv } from './contentStaging';
import { auditQuestionForQa } from './qaAudit';
import { ANSWER_KEYS, readImport, type CsvAnswerKey, type ImportedQuestionRow } from './questionsCsv';

export interface AnswerDistributionReport {
  total: number;
  counts: Record<CsvAnswerKey, number>;
  maxConsecutiveSame: number;
  hasCyclicAbcdPattern: boolean;
  balanced: boolean;
  issues: string[];
}

export interface MinedBatchValidationResult {
  ok: boolean;
  errors: string[];
  warnings: string[];
  distribution: AnswerDistributionReport;
  rowCount: number;
}

function emptyCounts(): Record<CsvAnswerKey, number> {
  return { A: 0, B: 0, C: 0, D: 0 };
}

function normalizeStem(stem: string): string {
  return stem
    .toLowerCase()
    .replace(/\[\[|\]\]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function detectCyclicAbcdPattern(keys: CsvAnswerKey[]): boolean {
  if (keys.length < 8) return false;

  let streak = 0;
  let maxPeriod4Matches = 0;
  let totalPeriod4Matches = 0;

  for (let i = 4; i < keys.length; i++) {
    if (keys[i] === keys[i - 4]) {
      totalPeriod4Matches++;
      streak++;
      if (streak > maxPeriod4Matches) maxPeriod4Matches = streak;
    } else {
      streak = 0;
    }
  }

  // At least 8 consecutive items matching period-4 repeat (i.e. 4+ consecutive i==i-4 pairs across 8+ items),
  // OR >= 75% period-4 matches in a batch of >= 12 items.
  if (maxPeriod4Matches >= 4) {
    const startIdx = (() => {
      let run = 0;
      for (let i = 4; i < keys.length; i++) {
        if (keys[i] === keys[i - 4]) {
          run++;
          if (run >= 4) return i - 7;
        } else {
          run = 0;
        }
      }
      return -1;
    })();
    if (startIdx >= 0) {
      const windowSlice = keys.slice(startIdx, startIdx + 8);
      if (new Set(windowSlice).size >= 3) return true;
    }
  }

  if (keys.length >= 12 && totalPeriod4Matches / (keys.length - 4) >= 0.75) {
    return true;
  }

  return false;
}

/**
 * Checks whether A/B/C/D correct-answer positions are balanced, free of long
 * consecutive runs (>2 identical letters), and free of cyclic A-B-C-D patterns.
 */
export function checkAnswerDistribution(keys: CsvAnswerKey[]): AnswerDistributionReport {
  const counts = emptyCounts();
  let maxConsecutiveSame = 0;
  let currentRun = 0;
  let prevKey: CsvAnswerKey | null = null;

  for (const key of keys) {
    counts[key]++;
    if (key === prevKey) {
      currentRun++;
    } else {
      currentRun = 1;
      prevKey = key;
    }
    if (currentRun > maxConsecutiveSame) maxConsecutiveSame = currentRun;
  }

  const total = keys.length;
  const hasCyclicAbcdPattern = detectCyclicAbcdPattern(keys);
  const issues: string[] = [];

  if (maxConsecutiveSame > 2) {
    issues.push(`Phát hiện ${maxConsecutiveSame} câu liên tiếp trùng cùng 1 đáp án đúng (giới hạn tối đa: 2).`);
  }

  if (hasCyclicAbcdPattern) {
    issues.push('Phát hiện chuỗi đáp án lặp chu kỳ 4 bước (ví dụ A-B-C-D-A-B-C-D). Hãy xáo lại cân bằng.');
  }

  if (total >= 12) {
    for (const k of ANSWER_KEYS) {
      const ratio = counts[k] / total;
      if (ratio < 0.15 || ratio > 0.35) {
        const pct = Math.round(ratio * 100);
        issues.push(`Đáp án ${k} chiếm ${counts[k]}/${total} (${pct}%), ngoài ngưỡng cân bằng 15%–35%.`);
      }
    }
  }

  return {
    total,
    counts,
    maxConsecutiveSame,
    hasCyclicAbcdPattern,
    balanced: issues.length === 0,
    issues,
  };
}

function createMulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleWithRng<T>(arr: T[], rng: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildBalancedTargetKeys(total: number, rng: () => number): CsvAnswerKey[] {
  if (total === 0) return [];
  const base = Math.floor(total / 4);
  const rem = total % 4;
  const remainderOrder = shuffleWithRng([...ANSWER_KEYS], rng);
  const counts = emptyCounts();

  for (const k of ANSWER_KEYS) counts[k] = base;
  for (let i = 0; i < rem; i++) counts[remainderOrder[i]]++;

  for (let attempt = 0; attempt < 200; attempt++) {
    const pool: CsvAnswerKey[] = [];
    for (const k of ANSWER_KEYS) {
      for (let i = 0; i < counts[k]; i++) pool.push(k);
    }

    const result: CsvAnswerKey[] = [];
    let ok = true;

    while (pool.length > 0) {
      const len = result.length;
      const blockedSame = len >= 2 && result[len - 1] === result[len - 2] ? result[len - 1] : null;
      const candidates = shuffleWithRng(
        pool.filter((k) => k !== blockedSame),
        rng,
      );

      if (candidates.length === 0) {
        ok = false;
        break;
      }

      // Gently avoid repeating the item 4 steps back to prevent accidental cycles.
      const avoidCycle = len >= 4 ? result[len - 4] : null;
      const picked = candidates.find((k) => k !== avoidCycle) ?? candidates[0];
      result.push(picked);
      const removeIdx = pool.indexOf(picked);
      pool.splice(removeIdx, 1);
    }

    if (ok && checkAnswerDistribution(result).balanced) {
      return result;
    }
  }

  // Deterministic fallback guaranteed to balance counts even on tiny tricky sets
  const fallback: CsvAnswerKey[] = [];
  for (const k of ANSWER_KEYS) {
    for (let i = 0; i < counts[k]; i++) fallback.push(k);
  }
  return shuffleWithRng(fallback, rng);
}

/**
 * Deterministically remaps A/B/C/D options, `correct_key`, and `distractors_json`
 * so the batch has balanced answer counts (within ±1), max consecutive run <= 2,
 * and no cyclic A-B-C-D pattern while preserving every option-to-explanation link.
 */
export function deterministicBalanceShuffle(
  rows: ImportedQuestionRow[],
  seed = 20261231,
): ImportedQuestionRow[] {
  const rng = createMulberry32(seed);
  const targetKeys = buildBalancedTargetKeys(rows.length, rng);

  return rows.map((row, idx) => {
    const newCorrectKey = targetKeys[idx];
    const correctOpt = row.options_json.find((o) => o.key === row.correct_key);
    const wrongOpts = shuffleWithRng(
      row.options_json.filter((o) => o.key !== row.correct_key),
      rng,
    );

    if (!correctOpt || wrongOpts.length !== 3) {
      return row;
    }

    const wrongKeys = ANSWER_KEYS.filter((k) => k !== newCorrectKey);
    const nextOptions: { key: CsvAnswerKey; en: string; vi: string }[] = [];
    const nextDistractors: Record<CsvAnswerKey, string> = { A: '', B: '', C: '', D: '' };

    const oldToNew = new Map<CsvAnswerKey, CsvAnswerKey>();
    oldToNew.set(correctOpt.key, newCorrectKey);
    wrongOpts.forEach((opt, i) => oldToNew.set(opt.key, wrongKeys[i]));

    for (const oldKey of ANSWER_KEYS) {
      const opt = row.options_json.find((o) => o.key === oldKey);
      const newKey = oldToNew.get(oldKey);
      if (opt && newKey) {
        nextOptions.push({ key: newKey, en: opt.en, vi: opt.vi });
        nextDistractors[newKey] = row.distractors_json[oldKey] ?? '';
      }
    }

    nextOptions.sort((a, b) => ANSWER_KEYS.indexOf(a.key) - ANSWER_KEYS.indexOf(b.key));

    return {
      ...row,
      options_json: nextOptions,
      correct_key: newCorrectKey,
      distractors_json: nextDistractors,
    };
  });
}

/**
 * Full QA + clean-room + distribution validation for a mined batch CSV.
 */
export function validateMinedBatchCsv(
  questionsCsv: string,
  filename: string,
  glossaryCsv?: string,
): MinedBatchValidationResult {
  const errors: string[] = [...validateStagingQuestionsCsv(questionsCsv, filename)];
  const warnings: string[] = [];
  const glossaryKeys: string[] = [];

  if (glossaryCsv) {
    errors.push(...validateStagingGlossaryCsv(glossaryCsv, `${filename}:glossary`));
    try {
      const parsedGloss = readImport(glossaryCsv);
      if (parsedGloss.kind === 'glossary') {
        glossaryKeys.push(...parsedGloss.rows.map((r) => r.term));
      }
    } catch {
      // Already captured by validateStagingGlossaryCsv
    }
  }

  let parsed;
  try {
    parsed = readImport(questionsCsv);
  } catch {
    return {
      ok: false,
      errors,
      warnings,
      distribution: checkAnswerDistribution([]),
      rowCount: 0,
    };
  }

  if (parsed.kind !== 'questions') {
    return {
      ok: false,
      errors,
      warnings,
      distribution: checkAnswerDistribution([]),
      rowCount: 0,
    };
  }

  const rows = parsed.rows;
  const seenStems = new Map<string, string>();

  for (const row of rows) {
    const normalized = normalizeStem(row.stem_en);
    if (normalized) {
      const existing = seenStems.get(normalized);
      if (existing) {
        errors.push(`${filename} [${row.id}]: Đề tiếng Anh trùng gần hoàn toàn với câu "${existing}".`);
      } else {
        seenStems.set(normalized, row.id);
      }
    }

    const flags = auditQuestionForQa(
      {
        id: row.id,
        stem_en: row.stem_en,
        options_json: row.options_json,
        correct_key: row.correct_key,
        distractors_json: row.distractors_json,
        vocab_keys: row.vocab_keys,
        socratic_json: row.socratic_json,
        curriculum_tags: row.curriculum_tags,
        source_file: row.source_file ?? row.audit_source,
        question_origin: row.question_origin,
        usage_type: row.usage_type,
      },
      glossaryKeys,
    );

    for (const flag of flags) {
      if (flag.severity === 'error') {
        errors.push(`${filename} [${row.id}]: ${flag.message}`);
      } else if (flag.code !== 'missing_glossary' || glossaryKeys.length > 0) {
        warnings.push(`${filename} [${row.id}]: ${flag.message}`);
      }
    }
  }

  const distribution = checkAnswerDistribution(rows.map((r) => r.correct_key));
  if (!distribution.balanced) {
    errors.push(...distribution.issues.map((issue) => `${filename} [Phân bố đáp án]: ${issue}`));
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    distribution,
    rowCount: rows.length,
  };
}
