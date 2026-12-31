import { evaluateTrafficLight, type TrafficLightResult } from './scoring';

export type StaffRole = 'admin' | 'teacher_qa';
export type OrderStatus = 'pending_transfer' | 'paid' | 'activated' | 'refunded';
export type QaStatus = 'draft' | 'teacher_reviewed' | 'approved';
export type BugStatus = 'open' | 'verified' | 'rejected';
export type AdminQuestionSortMode = 'review_first' | 'slot_asc' | 'id_asc';

export const QA_STATUS_SORT_RANK: Record<string, number> = {
  draft: 0,
  teacher_reviewed: 1,
  approved: 2,
};

/**
 * Sorts admin questions without mutating the input array.
 * - review_first: draft -> teacher_reviewed -> approved, then exam_slot asc, then id asc.
 * - slot_asc: exam_slot asc (null slots last), then id asc.
 * - id_asc: id asc.
 */
export function sortAdminQuestions<
  T extends { id: string; qa_status: string; exam_slot?: number | null }
>(items: readonly T[], mode: AdminQuestionSortMode = 'review_first'): T[] {
  return [...items].sort((a, b) => {
    if (mode === 'review_first') {
      const rankA = QA_STATUS_SORT_RANK[a.qa_status] ?? 3;
      const rankB = QA_STATUS_SORT_RANK[b.qa_status] ?? 3;
      if (rankA !== rankB) return rankA - rankB;
    }
    if (mode === 'review_first' || mode === 'slot_asc') {
      const slotA = a.exam_slot ?? Number.MAX_SAFE_INTEGER;
      const slotB = b.exam_slot ?? Number.MAX_SAFE_INTEGER;
      if (slotA !== slotB) return slotA - slotB;
    }
    return a.id.localeCompare(b.id);
  });
}

export interface CsvColumn<T> {
  key: keyof T;
  header: string;
}

function escapeCsvCell(value: unknown): string {
  const raw = value === null || value === undefined ? '' : String(value);
  if (/[",\r\n]/.test(raw)) {
    return `"${raw.replace(/"/g, '""')}"`;
  }
  return raw;
}

/**
 * Generates an RFC-4180 CSV string prefixed with UTF-8 BOM
 * so Vietnamese diacritics open cleanly in Microsoft Excel.
 */
export function toCsv<T extends Record<string, unknown>>(rows: T[], columns: CsvColumn<T>[]): string {
  const headerLine = columns.map((c) => escapeCsvCell(c.header)).join(',');
  const dataLines = rows.map((row) =>
    columns.map((c) => escapeCsvCell(row[c.key])).join(',')
  );
  return `\uFEFF${[headerLine, ...dataLines].join('\r\n')}`;
}

export interface AffiliateSummaryRow {
  refCode: string;
  totalOrders: number;
  paidOrders: number;
  revenueVnd: number;
  estimatedCommissionVnd: number;
}

export function summarizeAffiliateOrders(
  orders: { ref_code: string | null; amount: number; status: string }[],
  commissionRate = 0.25
): AffiliateSummaryRow[] {
  const map = new Map<string, AffiliateSummaryRow>();

  for (const order of orders) {
    const refCode = (order.ref_code || '').trim().toUpperCase() || 'DIRECT';
    const current = map.get(refCode) ?? {
      refCode,
      totalOrders: 0,
      paidOrders: 0,
      revenueVnd: 0,
      estimatedCommissionVnd: 0,
    };

    current.totalOrders += 1;
    if (order.status === 'paid' || order.status === 'activated') {
      current.paidOrders += 1;
      current.revenueVnd += order.amount;
      current.estimatedCommissionVnd =
        refCode === 'DIRECT' ? 0 : Math.round(current.revenueVnd * commissionRate);
    }

    map.set(refCode, current);
  }

  return Array.from(map.values()).sort(
    (a, b) => b.revenueVnd - a.revenueVnd || b.totalOrders - a.totalOrders
  );
}

/**
 * Enforces the 2-layer QA workflow:
 * - teacher_qa: may save 'draft' or mark 'teacher_reviewed', NEVER 'approved'.
 * - admin: may transition to any QA status including 'approved'.
 */
export function canTransitionQaStatus(role: StaffRole, nextStatus: QaStatus): boolean {
  if (role === 'admin') return true;
  return nextStatus === 'draft' || nextStatus === 'teacher_reviewed';
}

export interface AdminMetricsInput {
  attemptsCount: number;
  leadsCount: number;
  orders: { amount: number; status: string }[];
  openBugsCount: number;
}

export interface AdminMetricsResult {
  attemptsCount: number;
  leadsCount: number;
  paidOrders: number;
  pendingOrders: number;
  refundedOrders: number;
  totalRevenueVnd: number;
  openBugsCount: number;
  trafficLight: TrafficLightResult;
}

export function computeAdminMetrics(input: AdminMetricsInput): AdminMetricsResult {
  let paidOrders = 0;
  let pendingOrders = 0;
  let refundedOrders = 0;
  let totalRevenueVnd = 0;

  for (const order of input.orders) {
    if (order.status === 'paid' || order.status === 'activated') {
      paidOrders += 1;
      totalRevenueVnd += order.amount;
    } else if (order.status === 'pending_transfer') {
      pendingOrders += 1;
    } else if (order.status === 'refunded') {
      refundedOrders += 1;
    }
  }

  return {
    attemptsCount: input.attemptsCount,
    leadsCount: input.leadsCount,
    paidOrders,
    pendingOrders,
    refundedOrders,
    totalRevenueVnd,
    openBugsCount: input.openBugsCount,
    trafficLight: evaluateTrafficLight({
      completes: input.attemptsCount,
      paidOrders,
    }),
  };
}
