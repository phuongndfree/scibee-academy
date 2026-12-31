import { describe, expect, it } from 'vitest';
import {
  canTransitionQaStatus,
  computeAdminMetrics,
  sortAdminQuestions,
  summarizeAffiliateOrders,
  toCsv,
} from '../admin';

describe('toCsv — Vietnamese Excel export', () => {
  it('prefixes UTF-8 BOM and quotes commas and double quotes properly', () => {
    const csv = toCsv(
      [{ name: 'Nguyễn "An", HCM', amount: 249000 }],
      [
        { key: 'name', header: 'Phụ huynh' },
        { key: 'amount', header: 'Số tiền' },
      ]
    );
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain('Phụ huynh,Số tiền');
    expect(csv).toContain('"Nguyễn ""An"", HCM",249000');
  });
});

describe('summarizeAffiliateOrders — CTV commission rollup', () => {
  it('groups by ref_code, excludes pending/refunded from revenue & sets DIRECT commission to 0', () => {
    const rows = summarizeAffiliateOrders([
      { ref_code: 'gv_lan', amount: 249000, status: 'paid' },
      { ref_code: 'GV_LAN', amount: 249000, status: 'activated' },
      { ref_code: 'gv_lan', amount: 249000, status: 'pending_transfer' },
      { ref_code: 'gv_lan', amount: 249000, status: 'refunded' },
      { ref_code: null, amount: 249000, status: 'activated' },
    ]);

    const gvLan = rows.find((r) => r.refCode === 'GV_LAN')!;
    expect(gvLan.totalOrders).toBe(4);
    expect(gvLan.paidOrders).toBe(2);
    expect(gvLan.revenueVnd).toBe(498000);
    expect(gvLan.estimatedCommissionVnd).toBe(124500);

    const direct = rows.find((r) => r.refCode === 'DIRECT')!;
    expect(direct.paidOrders).toBe(1);
    expect(direct.estimatedCommissionVnd).toBe(0);
  });
});

describe('canTransitionQaStatus — 2-layer QA enforcement', () => {
  it('allows teacher_qa to draft or submit teacher_reviewed but blocks approved', () => {
    expect(canTransitionQaStatus('teacher_qa', 'draft')).toBe(true);
    expect(canTransitionQaStatus('teacher_qa', 'teacher_reviewed')).toBe(true);
    expect(canTransitionQaStatus('teacher_qa', 'approved')).toBe(false);
  });

  it('allows admin to transition to any status including approved', () => {
    expect(canTransitionQaStatus('admin', 'draft')).toBe(true);
    expect(canTransitionQaStatus('admin', 'teacher_reviewed')).toBe(true);
    expect(canTransitionQaStatus('admin', 'approved')).toBe(true);
  });
});

describe('computeAdminMetrics — Nấc 0 dashboard rollup', () => {
  it('returns GREEN traffic light when paid + activated orders reach 20', () => {
    const orders = [
      ...Array.from({ length: 12 }, () => ({ amount: 249000, status: 'paid' })),
      ...Array.from({ length: 8 }, () => ({ amount: 249000, status: 'activated' })),
      { amount: 249000, status: 'pending_transfer' },
      { amount: 249000, status: 'refunded' },
    ];
    const metrics = computeAdminMetrics({
      attemptsCount: 180,
      leadsCount: 65,
      orders,
      openBugsCount: 2,
    });

    expect(metrics.paidOrders).toBe(20);
    expect(metrics.pendingOrders).toBe(1);
    expect(metrics.refundedOrders).toBe(1);
    expect(metrics.totalRevenueVnd).toBe(20 * 249000);
    expect(metrics.trafficLight.light).toBe('GREEN');
  });
});

describe('sortAdminQuestions — review-first ordering', () => {
  const sample = [
    { id: 'Q03', qa_status: 'approved', exam_slot: 1 },
    { id: 'Q02', qa_status: 'teacher_reviewed', exam_slot: 3 },
    { id: 'Q05', qa_status: 'draft', exam_slot: null },
    { id: 'Q04', qa_status: 'draft', exam_slot: 2 },
    { id: 'Q01', qa_status: 'approved', exam_slot: 4 },
  ];

  it('places draft before teacher_reviewed before approved, ordered by exam_slot (null last)', () => {
    const sorted = sortAdminQuestions(sample, 'review_first');
    expect(sorted.map((q) => q.id)).toEqual(['Q04', 'Q05', 'Q02', 'Q03', 'Q01']);
    expect(sample.map((q) => q.id)).toEqual(['Q03', 'Q02', 'Q05', 'Q04', 'Q01']);
  });

  it('orders strictly by exam_slot when mode is slot_asc', () => {
    const sorted = sortAdminQuestions(sample, 'slot_asc');
    expect(sorted.map((q) => q.id)).toEqual(['Q03', 'Q04', 'Q02', 'Q01', 'Q05']);
  });

  it('orders alphabetically by id when mode is id_asc', () => {
    const sorted = sortAdminQuestions(sample, 'id_asc');
    expect(sorted.map((q) => q.id)).toEqual(['Q01', 'Q02', 'Q03', 'Q04', 'Q05']);
  });
});
