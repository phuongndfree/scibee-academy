import type { BugReport, ExamAttempt, LeadEntry, PreSaleOrder } from '../types';
import { supabase } from './supabase';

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

  if (supabase) {
    void supabase
      .from('exam_attempts')
      .insert({
        exam_mode: attempt.examMode,
        scoring_mode: attempt.scoringMode,
        answers_json: attempt.answers,
        score: attempt.score,
        max_score: attempt.maxScore,
        duration_sec: attempt.durationSec,
      })
      .then(({ error }) => {
        if (error) console.warn('[SciBee] Supabase exam_attempts sync failed:', error.message);
      });
  }
}

export function getBugReports(): BugReport[] {
  return readJson<BugReport[]>(KEYS.bugs, []);
}

export function saveBugReport(report: BugReport): void {
  const list = getBugReports();
  writeJson(KEYS.bugs, [report, ...list].slice(0, 50));

  if (supabase) {
    void supabase
      .from('bug_reports')
      .insert({
        question_id: report.questionId,
        category: report.category,
        note: report.note,
        stars_awarded: report.starsEarned,
      })
      .then(({ error }) => {
        if (error) console.warn('[SciBee] Supabase bug_reports sync failed:', error.message);
      });
  }
}

export function getOrders(): PreSaleOrder[] {
  return readJson<PreSaleOrder[]>(KEYS.orders, []);
}

export function saveOrder(order: PreSaleOrder): void {
  const list = getOrders();
  writeJson(KEYS.orders, [order, ...list]);

  if (supabase) {
    void supabase
      .from('orders')
      .insert({
        order_code: order.orderCode,
        parent_name: order.parentName,
        zalo_phone: order.zaloPhone,
        child_grade: order.childGrade,
        amount: order.amount,
        ref_code: order.refCode || null,
        status: 'pending_transfer',
      })
      .then(({ error }) => {
        if (error) console.warn('[SciBee] Supabase orders sync failed:', error.message);
      });
  }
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

  if (supabase) {
    void supabase
      .from('leads')
      .insert({
        parent_name: lead.parentName,
        zalo_phone: lead.zaloPhone,
        child_grade: lead.childGrade,
        source: lead.source,
        ref_code: getRefCodeFromUrl() || null,
      })
      .then(({ error }) => {
        if (error) console.warn('[SciBee] Supabase leads sync failed:', error.message);
      });
  }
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
