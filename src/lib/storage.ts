import type { BugReport, ExamAttempt, ExamMode, LeadEntry, PreSaleOrder, ScoringMode, StrandKey } from '../types';
import { generateOrderCode } from '../domain/webhook';
import { isSupabaseEnabled, supabase } from './supabase';

export function isCloudConnected(): boolean {
  return isSupabaseEnabled;
}

const KEYS = {
  attempts: 'scibee_attempts_v1',
  bugs: 'scibee_bug_reports_v1',
  orders: 'scibee_presale_orders_v1',
  leads: 'scibee_leads_v1',
  activeDraft: 'scibee_exam_draft_v1',
  activeStudent: 'scibee_active_student_v1',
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

/** Con đang học trên máy này. Chỉ có khi phụ huynh đã đăng nhập. */
export interface ActiveStudent {
  id: string;
  householdId: string;
  name: string;
}

export function getActiveStudent(): ActiveStudent | null {
  return readJson<ActiveStudent | null>(KEYS.activeStudent, null);
}

export function setActiveStudent(student: ActiveStudent | null): void {
  if (student) writeJson(KEYS.activeStudent, student);
  else localStorage.removeItem(KEYS.activeStudent);
}

/** Bài làm của con đang chọn, cùng những bài làm trên máy này trước khi có hồ sơ con. */
export function getAttempts(): ExamAttempt[] {
  const studentId = getActiveStudent()?.id;
  return readJson<ExamAttempt[]>(KEYS.attempts, []).filter((a) => !a.studentId || a.studentId === studentId);
}

export function saveAttempt(attempt: ExamAttempt): void {
  const student = getActiveStudent();
  const saved: ExamAttempt = student ? { ...attempt, studentId: student.id } : attempt;
  writeJson(KEYS.attempts, [saved, ...readJson<ExamAttempt[]>(KEYS.attempts, [])].slice(0, 60));
  void syncAttempt(saved, student);
}

async function syncAttempt(attempt: ExamAttempt, student: ActiveStudent | null): Promise<void> {
  if (!supabase) return;
  const row = {
    exam_mode: attempt.examSetId ? `set:${(attempt.examSetName || attempt.examSetId).slice(0, 80)}` : attempt.examMode,
    scoring_mode: attempt.scoringMode,
    answers_json: attempt.answers,
    score: attempt.score,
    max_score: attempt.maxScore,
    duration_sec: attempt.durationSec,
  };
  let { error } = await supabase
    .from('exam_attempts')
    .insert({ ...row, household_id: student?.householdId ?? null, student_id: student?.id ?? null });
  // Phiên đăng nhập đã hết hoặc hồ sơ con vừa bị xóa ở máy khác: vẫn lưu bài, không gắn với con.
  if (error && student) ({ error } = await supabase.from('exam_attempts').insert(row));
  if (error) console.warn('[SciBee] Supabase exam_attempts sync failed:', error.message);
}

export function getBugReports(): BugReport[] {
  return readJson<BugReport[]>(KEYS.bugs, []);
}

export const MAX_BUG_REPORTS_PER_DAY = 3;

export function canSubmitBugReport(
  questionId: string,
  existing: BugReport[] = getBugReports(),
  now: Date = new Date()
): { allowed: boolean; reason?: string } {
  const today = now.toISOString().slice(0, 10);
  const todaysReports = existing.filter((r) => r.createdAt.slice(0, 10) === today);
  if (todaysReports.some((r) => r.questionId === questionId)) {
    return {
      allowed: false,
      reason: 'Bạn đã báo lỗi câu hỏi này hôm nay rồi. Giáo viên sẽ kiểm tra sớm nhé!',
    };
  }
  if (todaysReports.length >= MAX_BUG_REPORTS_PER_DAY) {
    return {
      allowed: false,
      reason: `Hôm nay bạn đã gửi tối đa ${MAX_BUG_REPORTS_PER_DAY} báo lỗi. Quay lại vào ngày mai nhé!`,
    };
  }
  return { allowed: true };
}

export function saveBugReport(report: BugReport): void {
  const list = getBugReports();
  // Never award stars before Teacher/Admin QA marks the ticket verified
  const safeReport: BugReport = { ...report, starsEarned: 0 };
  writeJson(KEYS.bugs, [safeReport, ...list].slice(0, 50));

  if (supabase) {
    void supabase
      .from('bug_reports')
      .insert({
        question_id: safeReport.questionId,
        category: safeReport.category,
        note: safeReport.note,
        stars_awarded: 0,
      })
      .then(({ error }) => {
        if (error) console.warn('[SciBee] Supabase bug_reports sync failed:', error.message);
      });
  }
}

export function getOrders(): PreSaleOrder[] {
  return readJson<PreSaleOrder[]>(KEYS.orders, []);
}

export interface SaveOrderResult {
  ok: boolean;
  order: PreSaleOrder;
  error?: string;
}

const MAX_ORDER_CODE_RETRIES = 3;

export async function saveOrder(order: PreSaleOrder): Promise<SaveOrderResult> {
  if (!supabase) {
    const list = getOrders();
    writeJson(KEYS.orders, [order, ...list]);
    return { ok: true, order };
  }

  let current = order;
  const { data } = await supabase.auth.getSession();
  const householdId = data.session?.user.id ?? null;

  for (let attempt = 0; attempt <= MAX_ORDER_CODE_RETRIES; attempt++) {
    const row = {
      order_code: current.orderCode,
      parent_name: current.parentName,
      zalo_phone: current.zaloPhone,
      child_grade: current.childGrade,
      amount: current.amount,
      ref_code: current.refCode || null,
      status: 'pending_transfer',
    };

    let { error } = await supabase.from('orders').insert({ ...row, household_id: householdId });
    // Chưa có hồ sơ gia đình hoặc phiên đã hết: vẫn phải giữ được đơn, admin gắn tài khoản sau.
    if (error && householdId && error.code !== '23505') {
      ({ error } = await supabase.from('orders').insert({ ...row, household_id: null }));
    }

    if (!error) {
      const list = getOrders();
      writeJson(KEYS.orders, [current, ...list]);
      return { ok: true, order: current };
    }

    if (error.code === '23505' && attempt < MAX_ORDER_CODE_RETRIES) {
      const nextCode = generateOrderCode();
      current = { ...current, orderCode: nextCode, memo: nextCode };
      continue;
    }

    console.warn('[SciBee] Supabase orders sync failed:', error.message);
    return {
      ok: false,
      order: current,
      error: 'Không thể lưu đơn hàng lúc này. Vui lòng thử lại hoặc nhắn Zalo để được hỗ trợ giữ suất.',
    };
  }

  return {
    ok: false,
    order: current,
    error: 'Không thể tạo mã đơn hàng duy nhất. Vui lòng thử lại sau ít phút.',
  };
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
  examMode: ExamMode;
  scoringMode: ScoringMode;
  strandFilter?: StrandKey;
  questionIds: string[];
  answers: Record<string, 'A' | 'B' | 'C' | 'D'>;
  flagged: Record<string, boolean>;
  timeLeft: number;
  updatedAt: number;
}

/**
 * Draft for a purchased/official exam set.
 * Intentionally stores ONLY metadata + answer picks/timer (NEVER paid question content).
 */
export interface ExamSetDraft {
  examSetId: string;
  examSetName: string;
  certificationId: string;
  certification: string;
  durationMinutes: number | null;
  scoringMode: ScoringMode;
  exactScoring: boolean;
  answers: Record<string, 'A' | 'B' | 'C' | 'D'>;
  flagged: Record<string, boolean>;
  timeLeft: number;
  updatedAt: number;
}

function getDraftScopeKey(base: string): string {
  const studentId = getActiveStudent()?.id;
  return studentId ? `${base}_${studentId}` : base;
}

export function getExamDraft(): ExamDraft | null {
  return readJson<ExamDraft | null>(getDraftScopeKey(KEYS.activeDraft), null);
}

export function saveExamDraft(draft: ExamDraft | null): void {
  const key = getDraftScopeKey(KEYS.activeDraft);
  if (!draft) {
    localStorage.removeItem(key);
    return;
  }
  writeJson(key, draft);
}

const EXAM_SET_DRAFT_BASE = 'scibee_active_exam_set_draft_v1';

export function getExamSetDraft(): ExamSetDraft | null {
  return readJson<ExamSetDraft | null>(getDraftScopeKey(EXAM_SET_DRAFT_BASE), null);
}

export function saveExamSetDraft(draft: ExamSetDraft | null): void {
  const key = getDraftScopeKey(EXAM_SET_DRAFT_BASE);
  if (!draft) {
    localStorage.removeItem(key);
    return;
  }
  writeJson(key, draft);
}

export function getRefCodeFromUrl(): string {
  try {
    const params = new URLSearchParams(window.location.search);
    return (params.get('ref') || params.get('sale') || '').trim().toUpperCase().slice(0, 24);
  } catch {
    return '';
  }
}

export interface CourseProgress {
  seed: string;
  answers: Record<string, string>;
}

export function getCourseProgress(courseId: string): CourseProgress {
  const key = `scibee_course_progress_${courseId}`;
  const existing = readJson<CourseProgress | null>(key, null);
  if (existing && existing.seed && existing.answers) return existing;
  return {
    seed: `seed-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    answers: {},
  };
}

export function saveCourseProgress(courseId: string, progress: CourseProgress): void {
  writeJson(`scibee_course_progress_${courseId}`, progress);
}
