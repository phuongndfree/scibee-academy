import type { BugReport, ExamAttempt, LeadEntry, PreSaleOrder } from '../types';

const KEYS = {
  attempts: 'scibee_attempts_v1',
  bugs: 'scibee_bug_reports_v1',
  orders: 'scibee_presale_orders_v1',
  leads: 'scibee_leads_v1',
  activeDraft: 'scibee_exam_draft_v1',
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors gracefully
  }
}

export function getAttempts(): ExamAttempt[] {
  return readJson<ExamAttempt[]>(KEYS.attempts, []);
}

export function saveAttempt(attempt: ExamAttempt): void {
  const list = getAttempts();
  writeJson(KEYS.attempts, [attempt, ...list].slice(0, 30));
}

export function getBugReports(): BugReport[] {
  return readJson<BugReport[]>(KEYS.bugs, []);
}

export function saveBugReport(report: BugReport): void {
  const list = getBugReports();
  writeJson(KEYS.bugs, [report, ...list].slice(0, 50));
}

export function getOrders(): PreSaleOrder[] {
  return readJson<PreSaleOrder[]>(KEYS.orders, []);
}

export function saveOrder(order: PreSaleOrder): void {
  const list = getOrders();
  writeJson(KEYS.orders, [order, ...list]);
}

export function updateOrderStatus(orderCode: string, status: PreSaleOrder['status']): void {
  const list = getOrders().map((o) => (o.orderCode === orderCode ? { ...o, status } : o));
  writeJson(KEYS.orders, list);
}

export function getLeads(): LeadEntry[] {
  return readJson<LeadEntry[]>(KEYS.leads, []);
}

export function saveLead(lead: LeadEntry): void {
  const list = getLeads();
  writeJson(KEYS.leads, [lead, ...list]);
}

export interface ExamDraft {
  examMode: 'quick10' | 'full30';
  scoringMode: 'vanda' | 'iksc';
  questionIds: string[];
  answers: Record<string, 'A' | 'B' | 'C' | 'D'>;
  flagged: Record<string, boolean>;
  timeLeft: number;
  updatedAt: number;
}

export function getExamDraft(): ExamDraft | null {
  return readJson<ExamDraft | null>(KEYS.activeDraft, null);
}

export function saveExamDraft(draft: ExamDraft | null): void {
  if (!draft) {
    localStorage.removeItem(KEYS.activeDraft);
    return;
  }
  writeJson(KEYS.activeDraft, draft);
}

export function getRefCodeFromUrl(): string {
  try {
    const params = new URLSearchParams(window.location.search);
    return (params.get('ref') || params.get('sale') || '').trim().toUpperCase().slice(0, 24);
  } catch {
    return '';
  }
}
