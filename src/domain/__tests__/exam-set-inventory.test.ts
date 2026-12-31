import { describe, expect, it } from 'vitest';
import {
  computeSetInventoryMetrics,
  summarizeInventoryByCertification,
  type ExamSetInventoryRow,
} from '../examSetInventory';

function makeRow(overrides: Partial<ExamSetInventoryRow> = {}): ExamSetInventoryRow {
  return {
    id: 'set-1',
    name: 'HKISO Khối 4 · Dựa trên Vòng loại QG 2021–2022',
    certification_id: 'hkiso',
    certification: 'HKISO',
    grade_from: 4,
    grade_to: 5,
    exam_year: 2021,
    round_label: 'Preliminary Round',
    expected_question_count: 16,
    access_tier: 'free',
    is_open: false,
    editorial_note: '',
    total_questions: 16,
    past_paper_count: 12,
    reconstructed_count: 4,
    other_origin_count: 0,
    approved_count: 16,
    draft_count: 0,
    missing_slots_count: 0,
    reason_breakdown: { missing_diagram_or_table: 3, broken_official_key: 1 },
    ...overrides,
  };
}

describe('examSetInventory', () => {
  it('computes exact past paper vs reconstructed percentages for a complete mixed set', () => {
    const m = computeSetInventoryMetrics(makeRow());
    expect(m.pastPaperPct).toBe(75);
    expect(m.reconstructedPct).toBe(25);
    expect(m.completionPct).toBe(100);
    expect(m.missingCount).toBe(0);
    expect(m.isComplete).toBe(true);
    expect(m.statusLabel).toBe('Đủ bộ');
  });

  it('handles incomplete sets and zero expected counts safely', () => {
    const partial = computeSetInventoryMetrics(
      makeRow({ total_questions: 6, past_paper_count: 6, reconstructed_count: 0, expected_question_count: 24 })
    );
    expect(partial.pastPaperPct).toBe(100);
    expect(partial.reconstructedPct).toBe(0);
    expect(partial.missingCount).toBe(18);
    expect(partial.completionPct).toBe(25);
    expect(partial.isComplete).toBe(false);
    expect(partial.statusLabel).toBe('Còn thiếu');

    const unconfigured = computeSetInventoryMetrics(
      makeRow({ expected_question_count: null, total_questions: 0, past_paper_count: 0, reconstructed_count: 0 })
    );
    expect(unconfigured.statusLabel).toBe('Chưa đặt chuẩn');
    expect(unconfigured.completionPct).toBe(0);
  });

  it('summarizes multiple sets by certification accurately', () => {
    const summary = summarizeInventoryByCertification([
      makeRow({ id: 'h1', certification_id: 'hkiso', certification: 'HKISO', expected_question_count: 16, total_questions: 16, past_paper_count: 14, reconstructed_count: 2 }),
      makeRow({ id: 'h2', certification_id: 'hkiso', certification: 'HKISO', expected_question_count: 20, total_questions: 16, past_paper_count: 16, reconstructed_count: 0 }),
      makeRow({ id: 'i1', certification_id: 'iksc', certification: 'IKSC', expected_question_count: 24, total_questions: 21, past_paper_count: 21, reconstructed_count: 0 }),
    ]);
    expect(summary).toHaveLength(2);
    expect(summary[0]).toEqual({
      certificationId: 'hkiso',
      certification: 'HKISO',
      setCount: 2,
      completeSetCount: 1,
      totalQuestions: 32,
      expectedTotal: 36,
      pastPaperCount: 30,
      reconstructedCount: 2,
      missingSlots: 4,
    });
    expect(summary[1].certification).toBe('IKSC');
    expect(summary[1].missingSlots).toBe(3);
  });
});
