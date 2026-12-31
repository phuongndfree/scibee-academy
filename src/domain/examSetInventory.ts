/**
 * Pure domain helpers for Exam Set Inventory tracking:
 * - % past_paper vs % reconstructed per set
 * - Completeness against expected_question_count
 * - Summary grouped by Olympiad certification
 */

export interface ExamSetInventoryRow {
  id: string;
  name: string;
  certification_id: string;
  certification: string;
  grade_from: number;
  grade_to: number;
  exam_year: number | null;
  round_label: string;
  expected_question_count: number | null;
  access_tier: string;
  is_open: boolean;
  editorial_note: string;
  total_questions: number;
  past_paper_count: number;
  reconstructed_count: number;
  other_origin_count: number;
  approved_count: number;
  draft_count: number;
  missing_slots_count: number;
  reason_breakdown: Record<string, number>;
}

export interface ExamSetInventoryMetrics {
  expected: number;
  total: number;
  missingCount: number;
  pastPaperPct: number;
  reconstructedPct: number;
  completionPct: number;
  isComplete: boolean;
  statusLabel: 'Đủ bộ' | 'Còn thiếu' | 'Chưa đặt chuẩn';
}

export interface CertificationInventorySummary {
  certificationId: string;
  certification: string;
  setCount: number;
  completeSetCount: number;
  totalQuestions: number;
  expectedTotal: number;
  pastPaperCount: number;
  reconstructedCount: number;
  missingSlots: number;
}

export function computeSetInventoryMetrics(row: ExamSetInventoryRow): ExamSetInventoryMetrics {
  const total = Math.max(0, Number(row.total_questions || 0));
  const expected = Math.max(0, Number(row.expected_question_count || 0));
  const pastPaper = Math.max(0, Number(row.past_paper_count || 0));
  const reconstructed = Math.max(0, Number(row.reconstructed_count || 0));

  const pastPaperPct = total > 0 ? Math.round((pastPaper / total) * 100) : 0;
  const reconstructedPct = total > 0 ? Math.round((reconstructed / total) * 100) : 0;

  if (expected <= 0) {
    return {
      expected: 0,
      total,
      missingCount: 0,
      pastPaperPct,
      reconstructedPct,
      completionPct: 0,
      isComplete: false,
      statusLabel: 'Chưa đặt chuẩn',
    };
  }

  const missingCount = Math.max(0, expected - total);
  const completionPct = Math.min(100, Math.round((total / expected) * 100));
  const isComplete = missingCount === 0;

  return {
    expected,
    total,
    missingCount,
    pastPaperPct,
    reconstructedPct,
    completionPct,
    isComplete,
    statusLabel: isComplete ? 'Đủ bộ' : 'Còn thiếu',
  };
}

export function summarizeInventoryByCertification(
  rows: ExamSetInventoryRow[]
): CertificationInventorySummary[] {
  const map = new Map<string, CertificationInventorySummary>();

  for (const row of rows) {
    const metrics = computeSetInventoryMetrics(row);
    const key = row.certification_id || row.certification;
    const prev = map.get(key) ?? {
      certificationId: row.certification_id,
      certification: row.certification,
      setCount: 0,
      completeSetCount: 0,
      totalQuestions: 0,
      expectedTotal: 0,
      pastPaperCount: 0,
      reconstructedCount: 0,
      missingSlots: 0,
    };

    prev.setCount += 1;
    if (metrics.isComplete) prev.completeSetCount += 1;
    prev.totalQuestions += metrics.total;
    prev.expectedTotal += metrics.expected;
    prev.pastPaperCount += Math.max(0, Number(row.past_paper_count || 0));
    prev.reconstructedCount += Math.max(0, Number(row.reconstructed_count || 0));
    prev.missingSlots += metrics.missingCount;

    map.set(key, prev);
  }

  return Array.from(map.values()).sort((a, b) => a.certification.localeCompare(b.certification));
}
