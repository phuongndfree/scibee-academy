import type { User } from '@supabase/supabase-js';
import type { SiteConfig } from '../types';
import type { BugStatus, OrderStatus, QaStatus, StaffRole } from '../domain/admin';
import type { ExamSetInventoryRow } from '../domain/examSetInventory';
import type { Database, Json } from './database.generated';
import { DEFAULT_SITE_CONFIG } from '../config/site';
import { supabase } from './supabase';

export type OrderRow = Database['public']['Tables']['orders']['Row'];
export type LeadRow = Database['public']['Tables']['leads']['Row'];
export type BugReportRow = Database['public']['Tables']['bug_reports']['Row'];
export type QuestionRow = Database['public']['Tables']['questions']['Row'];
export type GlossaryRow = Database['public']['Tables']['glossary_terms']['Row'];
export type SkillNodeRow = Database['public']['Tables']['skill_nodes']['Row'];
export type ExamAttemptRow = Database['public']['Tables']['exam_attempts']['Row'];

export interface StaffSession {
  user: User | null;
  role: StaffRole | 'household' | null;
}

export interface AdminDashboardData {
  orders: OrderRow[];
  leads: LeadRow[];
  bugs: BugReportRow[];
  attemptsCount: number;
  recentAttempts: ExamAttemptRow[];
}

function getAdminRedirectUrl(): string {
  return `${window.location.origin}${window.location.pathname}#admin`;
}

export async function fetchPublicSiteSettings(): Promise<SiteConfig | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('site_settings')
    .select('*')
    .eq('id', 'default')
    .maybeSingle();

  if (error || !data) return null;

  const bank = (data.bank_json || {}) as Partial<SiteConfig['bank']>;
  const pricing = (data.pricing_json || {}) as Partial<SiteConfig['pricing']>;
  const expert = (data.expert_json || {}) as Partial<SiteConfig['expert']>;

  return {
    brandName: data.brand_name || DEFAULT_SITE_CONFIG.brandName,
    tagline: data.tagline || DEFAULT_SITE_CONFIG.tagline,
    parentPin: DEFAULT_SITE_CONFIG.parentPin,
    bank: { ...DEFAULT_SITE_CONFIG.bank, ...bank },
    pricing: { ...DEFAULT_SITE_CONFIG.pricing, ...pricing },
    contact: {
      zaloPhone: data.zalo_phone || '',
      zaloGroupUrl: data.zalo_group_url || '',
      email: data.contact_email || '',
    },
    expert: {
      ...DEFAULT_SITE_CONFIG.expert,
      ...expert,
      highlights: Array.isArray(expert.highlights) ? expert.highlights : DEFAULT_SITE_CONFIG.expert.highlights,
    },
  };
}

export async function saveGlobalSiteSettings(
  cfg: SiteConfig,
  userId?: string
): Promise<{ error?: string }> {
  if (!supabase) return { error: 'Supabase chưa được cấu hình.' };
  const { error } = await supabase
    .from('site_settings')
    .update({
      brand_name: cfg.brandName,
      tagline: cfg.tagline,
      zalo_phone: cfg.contact.zaloPhone,
      zalo_group_url: cfg.contact.zaloGroupUrl,
      contact_email: cfg.contact.email,
      bank_json: cfg.bank as unknown as NonNullable<Json>,
      pricing_json: cfg.pricing as unknown as NonNullable<Json>,
      expert_json: cfg.expert as unknown as NonNullable<Json>,
      updated_at: new Date().toISOString(),
      updated_by: userId ?? null,
    })
    .eq('id', 'default');
  return { error: error?.message };
}

export async function getStaffSession(): Promise<StaffSession> {
  if (!supabase) return { user: null, role: null };
  const { data: userData } = await supabase.auth.getUser();
  const user = userData.user;
  if (!user) return { user: null, role: null };

  // Bootstraps profile row & assigns allowlisted role (e.g. phuongndfree@gmail.com -> admin)
  const { data: roleData, error } = await supabase.rpc('bootstrap_my_staff_profile');
  if (error) {
    const { data: fallbackRole } = await supabase.rpc('get_my_staff_role');
    return {
      user,
      role: (fallbackRole as StaffRole | 'household' | null) ?? 'household',
    };
  }
  return {
    user,
    role: (roleData as StaffRole | 'household' | null) ?? 'household',
  };
}

export async function signInStaff(email: string, password: string): Promise<{ error?: string }> {
  if (!supabase) return { error: 'Supabase chưa được cấu hình.' };
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  return { error: error?.message };
}

export async function signUpStaff(email: string, password: string): Promise<{ error?: string; needsEmailConfirm?: boolean }> {
  if (!supabase) return { error: 'Supabase chưa được cấu hình.' };
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: { emailRedirectTo: getAdminRedirectUrl() },
  });
  if (error) return { error: error.message };
  return { needsEmailConfirm: !data.session };
}

export async function sendStaffMagicLink(email: string): Promise<{ error?: string }> {
  if (!supabase) return { error: 'Supabase chưa được cấu hình.' };
  const { error } = await supabase.auth.signInWithOtp({
    email: email.trim(),
    options: { emailRedirectTo: getAdminRedirectUrl() },
  });
  return { error: error?.message };
}

export async function signOutStaff(): Promise<void> {
  if (!supabase) return;
  await supabase.auth.signOut();
}

export function subscribeAuthChanges(onChange: () => void): () => void {
  if (!supabase) return () => {};
  const { data: listener } = supabase.auth.onAuthStateChange(() => {
    onChange();
  });
  return () => listener.subscription.unsubscribe();
}

export async function fetchAdminDashboardData(isAdmin: boolean): Promise<AdminDashboardData> {
  if (!supabase) {
    return { orders: [], leads: [], bugs: [], attemptsCount: 0, recentAttempts: [] };
  }

  const [ordersRes, leadsRes, bugsRes, attemptsRes] = await Promise.all([
    isAdmin
      ? supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(200)
      : Promise.resolve({ data: [] as OrderRow[] }),
    isAdmin
      ? supabase.from('leads').select('*').order('created_at', { ascending: false }).limit(200)
      : Promise.resolve({ data: [] as LeadRow[] }),
    supabase.from('bug_reports').select('*').order('created_at', { ascending: false }).limit(200),
    supabase
      .from('exam_attempts')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .limit(100),
  ]);

  return {
    orders: ordersRes.data ?? [],
    leads: leadsRes.data ?? [],
    bugs: bugsRes.data ?? [],
    attemptsCount: attemptsRes.count ?? (attemptsRes.data?.length ?? 0),
    recentAttempts: attemptsRes.data ?? [],
  };
}

export async function updateOrderStatusCloud(
  orderId: string,
  status: OrderStatus
): Promise<{ error?: string }> {
  if (!supabase) return { error: 'Supabase chưa được cấu hình.' };
  const now = new Date();
  const payload: Database['public']['Tables']['orders']['Update'] = { status };
  if (status === 'activated') {
    payload.activated_at = now.toISOString();
    const exp = new Date(now);
    exp.setDate(exp.getDate() + 365);
    payload.expires_at = exp.toISOString();
  }
  const { error } = await supabase.from('orders').update(payload).eq('id', orderId);
  return { error: error?.message };
}

export async function deleteLeadCloud(leadId: string): Promise<{ error?: string }> {
  if (!supabase) return { error: 'Supabase chưa được cấu hình.' };
  const { error } = await supabase.from('leads').delete().eq('id', leadId);
  return { error: error?.message };
}

export async function updateBugReportCloud(
  bugId: string,
  status: BugStatus,
  starsAwarded: number
): Promise<{ error?: string }> {
  if (!supabase) return { error: 'Supabase chưa được cấu hình.' };
  const { error } = await supabase
    .from('bug_reports')
    .update({ status, stars_awarded: status === 'verified' ? starsAwarded : 0 })
    .eq('id', bugId);
  return { error: error?.message };
}

export async function fetchAdminQuestionsResult(): Promise<{ data: QuestionRow[]; error?: string }> {
  if (!supabase) return { data: [], error: 'Supabase chưa được cấu hình.' };
  const PAGE_SIZE = 1000;
  const all: QuestionRow[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabase
      .from('questions')
      .select('*')
      .order('id', { ascending: true })
      .range(from, from + PAGE_SIZE - 1);
    if (error) return { data: [], error: error.message };
    if (!data || data.length === 0) break;
    all.push(...data);
    if (data.length < PAGE_SIZE) break;
  }
  return { data: all };
}

export async function fetchAdminQuestions(): Promise<QuestionRow[]> {
  const res = await fetchAdminQuestionsResult();
  return res.data;
}

export async function fetchSkillNodes(): Promise<SkillNodeRow[]> {
  if (!supabase) return [];
  const { data } = await supabase.from('skill_nodes').select('*').order('id', { ascending: true });
  return data ?? [];
}

export async function upsertAdminQuestion(
  row: Database['public']['Tables']['questions']['Insert']
): Promise<{ error?: string }> {
  if (!supabase) return { error: 'Supabase chưa được cấu hình.' };
  const { error } = await supabase.from('questions').upsert(row, { onConflict: 'id' });
  return { error: error?.message };
}

export async function updateQuestionQaStatus(
  id: string,
  qaStatus: QaStatus,
  approverId?: string
): Promise<{ error?: string }> {
  if (!supabase) return { error: 'Supabase chưa được cấu hình.' };
  const { error } = await supabase
    .from('questions')
    .update({
      qa_status: qaStatus,
      approved_by: qaStatus === 'approved' ? (approverId ?? null) : null,
    })
    .eq('id', id);
  return { error: error?.message };
}

export async function bulkUpdateQuestionQaStatus(
  ids: string[],
  qaStatus: QaStatus,
  approverId?: string
): Promise<{ error?: string }> {
  if (!supabase) return { error: 'Supabase chưa được cấu hình.' };
  if (ids.length === 0) return {};
  const { error } = await supabase
    .from('questions')
    .update({
      qa_status: qaStatus,
      approved_by: qaStatus === 'approved' ? (approverId ?? null) : null,
    })
    .in('id', ids);
  return { error: error?.message };
}

export async function fetchAdminExamSets(): Promise<{ id: string; name: string; access_tier: string }[]> {
  if (!supabase) return [];
  const { data } = await supabase
    .from('exam_sets')
    .select('id, name, access_tier')
    .order('name', { ascending: true });
  return data ?? [];
}

export async function fetchExamSetInventory(): Promise<ExamSetInventoryRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.rpc('list_exam_set_inventory');
  if (error || !Array.isArray(data)) return [];
  return data.map((row) => ({
    id: row.id,
    name: row.name,
    certification_id: row.certification_id,
    certification: row.certification,
    grade_from: Number(row.grade_from),
    grade_to: Number(row.grade_to),
    exam_year: row.exam_year === null ? null : Number(row.exam_year),
    round_label: row.round_label || '',
    expected_question_count: row.expected_question_count === null ? null : Number(row.expected_question_count),
    access_tier: row.access_tier,
    is_open: Boolean(row.is_open),
    editorial_note: row.editorial_note || '',
    total_questions: Number(row.total_questions ?? 0),
    past_paper_count: Number(row.past_paper_count ?? 0),
    reconstructed_count: Number(row.reconstructed_count ?? 0),
    other_origin_count: Number(row.other_origin_count ?? 0),
    approved_count: Number(row.approved_count ?? 0),
    draft_count: Number(row.draft_count ?? 0),
    missing_slots_count: Number(row.missing_slots_count ?? 0),
    reason_breakdown:
      row.reason_breakdown && typeof row.reason_breakdown === 'object' && !Array.isArray(row.reason_breakdown)
        ? (row.reason_breakdown as Record<string, number>)
        : {},
  }));
}

export async function deleteAdminQuestion(id: string): Promise<{ error?: string }> {
  if (!supabase) return { error: 'Supabase chưa được cấu hình.' };
  const { error } = await supabase.from('questions').delete().eq('id', id);
  return { error: error?.message };
}

export async function fetchAdminGlossary(): Promise<GlossaryRow[]> {
  if (!supabase) return [];
  const { data } = await supabase.from('glossary_terms').select('*').order('term', { ascending: true });
  return data ?? [];
}

export async function upsertGlossaryTerm(
  row: Database['public']['Tables']['glossary_terms']['Insert']
): Promise<{ error?: string }> {
  if (!supabase) return { error: 'Supabase chưa được cấu hình.' };
  const { error } = await supabase.from('glossary_terms').upsert(row, { onConflict: 'term' });
  return { error: error?.message };
}

export async function deleteGlossaryTerm(term: string): Promise<{ error?: string }> {
  if (!supabase) return { error: 'Supabase chưa được cấu hình.' };
  const { error } = await supabase.from('glossary_terms').delete().eq('term', term);
  return { error: error?.message };
}

export function downloadCsvFile(filename: string, csvContent: string): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
