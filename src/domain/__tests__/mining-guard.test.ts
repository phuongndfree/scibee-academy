import { describe, expect, it } from 'vitest';
import {
  checkAnswerDistribution,
  deterministicBalanceShuffle,
  validateMinedBatchCsv,
} from '../miningGuard';
import { QUESTION_COLUMNS, type CsvAnswerKey, type ImportedQuestionRow } from '../questionsCsv';

function makeRow(id: string, correct: CsvAnswerKey = 'A'): ImportedQuestionRow {
  return {
    id,
    skill_node_id: 'PHY-TEST',
    skill_title_vi: 'Điện học cơ bản',
    skill_title_en: 'Basic Electricity',
    grade: 4,
    strand: 'physics',
    strand_label: 'Vật lý',
    level: 'L2',
    curriculum_tags: ['HKISO', 'IKSC'],
    stem_en: `Unique science question stem number ${id} about light and energy?`,
    stem_vi: `Câu hỏi khoa học số ${id} về ánh sáng và năng lượng?`,
    options_json: [
      { key: 'A', en: `Option A text for ${id}`, vi: `Đáp án A ${id}` },
      { key: 'B', en: `Option B text for ${id}`, vi: `Đáp án B ${id}` },
      { key: 'C', en: `Option C text for ${id}`, vi: `Đáp án C ${id}` },
      { key: 'D', en: `Option D text for ${id}`, vi: `Đáp án D ${id}` },
    ],
    correct_key: correct,
    distractors_json: {
      A: `Explanation matching A for ${id}`,
      B: `Explanation matching B for ${id}`,
      C: `Explanation matching C for ${id}`,
      D: `Explanation matching D for ${id}`,
    },
    vocab_keys: ['energy'],
    socratic_json: ['Hint 1', 'Hint 2'],
    svg_markup: null,
    lab_id: null,
    audit_source: 'SciBee Past Paper Check',
    question_origin: 'past_paper',
    usage_type: 'exam',
    source_file: 'HKISO 2024 Primary 4',
  };
}

function toCsvLine(row: ImportedQuestionRow): string {
  const optMap = new Map(row.options_json.map((o) => [o.key, o]));
  const fields = [
    row.id,
    row.strand_label,
    'Electricity',
    row.skill_node_id,
    row.skill_title_vi,
    row.skill_title_en,
    String(row.grade),
    row.level,
    row.curriculum_tags.join('|'),
    row.stem_en,
    row.stem_vi,
    optMap.get('A')?.en ?? '',
    optMap.get('A')?.vi ?? '',
    optMap.get('B')?.en ?? '',
    optMap.get('B')?.vi ?? '',
    optMap.get('C')?.en ?? '',
    optMap.get('C')?.vi ?? '',
    optMap.get('D')?.en ?? '',
    optMap.get('D')?.vi ?? '',
    row.correct_key,
    row.distractors_json.A,
    row.distractors_json.B,
    row.distractors_json.C,
    row.distractors_json.D,
    row.vocab_keys.join('|'),
    row.socratic_json[0] ?? '',
    row.socratic_json[1] ?? '',
    row.socratic_json[2] ?? '',
    row.audit_source,
    row.lab_id ?? '',
    '',
    row.svg_markup ?? '',
  ];
  return fields.map((f) => `"${f.replace(/"/g, '""')}"`).join(',');
}

describe('miningGuard — Answer Distribution, Deterministic Shuffle & Batch Validation', () => {
  it('passes balanced non-cyclic answer distributions', () => {
    const keys: CsvAnswerKey[] = ['A', 'C', 'B', 'D', 'D', 'A', 'C', 'B', 'B', 'D', 'A', 'C', 'C', 'B', 'D', 'A'];
    const report = checkAnswerDistribution(keys);
    expect(report.balanced).toBe(true);
    expect(report.hasCyclicAbcdPattern).toBe(false);
    expect(report.maxConsecutiveSame).toBe(2);
    expect(report.counts).toEqual({ A: 4, B: 4, C: 4, D: 4 });
  });

  it('detects cyclic A-B-C-D repeating patterns', () => {
    const cyclic: CsvAnswerKey[] = ['A', 'B', 'C', 'D', 'A', 'B', 'C', 'D', 'A', 'B', 'C', 'D'];
    const report = checkAnswerDistribution(cyclic);
    expect(report.balanced).toBe(false);
    expect(report.hasCyclicAbcdPattern).toBe(true);
    expect(report.issues.some((i) => i.includes('chu kỳ 4 bước'))).toBe(true);
  });

  it('detects 3+ consecutive identical correct keys', () => {
    const streaks: CsvAnswerKey[] = ['A', 'B', 'B', 'B', 'C', 'D', 'A', 'C', 'D', 'A', 'C', 'D'];
    const report = checkAnswerDistribution(streaks);
    expect(report.balanced).toBe(false);
    expect(report.maxConsecutiveSame).toBe(3);
    expect(report.issues.some((i) => i.includes('3 câu liên tiếp'))).toBe(true);
  });

  it('deterministically balances A/B/C/D while preserving exact option-to-explanation links', () => {
    const input = Array.from({ length: 20 }, (_, i) => makeRow(`Q-${i + 1}`, 'A'));
    const run1 = deterministicBalanceShuffle(input, 42);
    const run2 = deterministicBalanceShuffle(input, 42);

    expect(run1.map((r) => r.correct_key)).toEqual(run2.map((r) => r.correct_key));

    const dist = checkAnswerDistribution(run1.map((r) => r.correct_key));
    expect(dist.balanced).toBe(true);
    expect(dist.hasCyclicAbcdPattern).toBe(false);
    expect(dist.maxConsecutiveSame).toBeLessThanOrEqual(2);
    expect(dist.counts).toEqual({ A: 5, B: 5, C: 5, D: 5 });

    for (let i = 0; i < input.length; i++) {
      const orig = input[i];
      const next = run1[i];
      const origCorrectText = orig.options_json.find((o) => o.key === orig.correct_key)!.en;
      const nextCorrectText = next.options_json.find((o) => o.key === next.correct_key)!.en;
      expect(nextCorrectText).toBe(origCorrectText);

      // Every remapped option keeps its matching explanation text
      for (const opt of next.options_json) {
        const letter = opt.en.match(/Option ([ABCD]) text/)?.[1] as CsvAnswerKey;
        expect(next.distractors_json[opt.key]).toBe(`Explanation matching ${letter} for ${orig.id}`);
      }
    }
  });

  it('validates clean mined CSV batches and catches OCR breaks, duplicates, and clean-room leaks', () => {
    const header = QUESTION_COLUMNS.join(',');
    const goodRows = deterministicBalanceShuffle(
      Array.from({ length: 12 }, (_, i) => makeRow(`MINED-${i + 1}`, 'A')),
      77,
    );
    const goodCsv = `${header}\n${goodRows.map(toCsvLine).join('\n')}\n`;
    const goodResult = validateMinedBatchCsv(goodCsv, 'good_batch.csv');
    expect(goodResult.ok, goodResult.errors.join('\n')).toBe(true);
    expect(goodResult.rowCount).toBe(12);

    const badRowOcr = makeRow('BAD-1', 'A');
    badRowOcr.stem_en = 'Which planet has broken OCR char \uFFFD?';
    const badRowDupStem = makeRow('BAD-2', 'B');
    badRowDupStem.stem_en = badRowOcr.stem_en;
    const badRowDupOpt = makeRow('BAD-3', 'C');
    badRowDupOpt.options_json[1].en = badRowDupOpt.options_json[0].en;
    const badCsv = `${header}\n${[badRowOcr, badRowDupStem, badRowDupOpt].map(toCsvLine).join('\n')}\n`;

    const badResult = validateMinedBatchCsv(badCsv, 'bad_batch.csv');
    expect(badResult.ok).toBe(false);
    expect(badResult.errors.some((e) => e.includes('OCR'))).toBe(true);
    expect(badResult.errors.some((e) => e.includes('trùng gần hoàn toàn'))).toBe(true);
    expect(badResult.errors.some((e) => e.includes('trùng nội dung tiếng Anh'))).toBe(true);
  });
});
