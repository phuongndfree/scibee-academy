import { errorText, type PackageForm } from '../domain/household';
import type { Result } from './accountService';
import type { Database } from './database.generated';
import { supabase } from './supabase';

type Tables = Database['public']['Tables'];
export type PackageRow = Tables['packages']['Row'] & { package_levels: { level_id: string }[] };
export type LevelRow = Tables['exam_levels']['Row'] & { certifications: { name: string } | null };
export type ExamSetRow = Tables['exam_sets']['Row'] & { questions: { id: string; qa_status: string }[] };
export type EntitlementRow = Tables['entitlements']['Row'];
export type HouseholdRow = Database['public']['Functions']['list_households']['Returns'][number];
export type LinkableOrder = Pick<Tables['orders']['Row'], 'id' | 'order_code' | 'parent_name' | 'zalo_phone' | 'amount' | 'status' | 'household_id'>;

export interface PackageCatalog {
  certifications: Tables['certifications']['Row'][];
  levels: LevelRow[];
  sets: ExamSetRow[];
  packages: PackageRow[];
}

const OFFLINE: Result = { error: 'Supabase chưa được cấu hình.' };
const result = (error: { code?: string; message?: string } | null): Result => (error ? { error: errorText(error) } : {});

export async function fetchPackageCatalog(): Promise<{ data?: PackageCatalog; error?: string }> {
  if (!supabase) return OFFLINE;
  const [certs, levels, sets, packages] = await Promise.all([
    supabase.from('certifications').select('*').order('name'),
    supabase.from('exam_levels').select('*, certifications(name)').order('certification_id').order('grade_from'),
    supabase.from('exam_sets').select('*, questions(id, qa_status)').order('created_at'),
    supabase.from('packages').select('*, package_levels(level_id)').order('price'),
  ]);
  const failed = certs.error ?? levels.error ?? sets.error ?? packages.error;
  if (failed) {
    // PGRST205: chưa có bảng, tức là migration 003/004 chưa chạy trên máy chủ này
    return { error: failed.code === 'PGRST205' ? 'Máy chủ chưa chạy migration 003 và 004 nên chưa quản lý được gói học.' : errorText(failed) };
  }
  return { data: { certifications: certs.data ?? [], levels: levels.data ?? [], sets: sets.data ?? [], packages: packages.data ?? [] } };
}

export async function savePackage(f: PackageForm, isNew: boolean): Promise<Result> {
  if (!supabase) return OFFLINE;
  const { error } = await supabase.rpc('save_package', {
    p_package: { code: f.code, name: f.name.trim(), price: f.price, list_price: f.listPrice, days: f.days, is_active: f.isActive },
    p_level_ids: f.levelIds,
    p_is_new: isNew,
  });
  return result(error);
}

export async function createLevel(certificationId: string, gradeFrom: number, gradeTo: number): Promise<Result> {
  if (!supabase) return OFFLINE;
  const { error } = await supabase.from('exam_levels').insert({ certification_id: certificationId, grade_from: gradeFrom, grade_to: gradeTo });
  return result(error);
}

export async function createExamSet(levelId: string, name: string, tier: 'free' | 'paid'): Promise<Result> {
  if (!supabase) return OFFLINE;
  const { error } = await supabase.from('exam_sets').insert({ level_id: levelId, name: name.trim(), access_tier: tier });
  return result(error);
}

export async function setExamSetOpen(id: string, isOpen: boolean): Promise<Result> {
  if (!supabase) return OFFLINE;
  const { error } = await supabase.from('exam_sets').update({ is_open: isOpen }).eq('id', id);
  return result(error);
}

/** Xếp câu vào bộ đề (setId null: gỡ ra). Một câu sai lớp thì không câu nào được xếp. */
export async function assignQuestions(ids: string[], setId: string | null): Promise<Result & { missing?: string[] }> {
  if (!supabase) return OFFLINE;
  const { data, error } = await supabase.from('questions').update({ exam_set_id: setId }).in('id', ids).select('id');
  if (error) return result(error);
  const done = new Set(data.map((q) => q.id));
  return { missing: ids.filter((id) => !done.has(id)) };
}

export async function searchHouseholds(search: string): Promise<{ data: HouseholdRow[]; error?: string }> {
  if (!supabase) return { data: [], ...OFFLINE };
  const { data, error } = await supabase.rpc('list_households', { p_search: search });
  return { data: data ?? [], ...result(error) };
}

export async function fetchHouseholdPlans(householdId: string): Promise<{ plans: EntitlementRow[]; orders: LinkableOrder[]; error?: string }> {
  if (!supabase) return { plans: [], orders: [], ...OFFLINE };
  const [plans, orders] = await Promise.all([
    supabase.from('entitlements').select('*').eq('household_id', householdId).order('created_at', { ascending: false }),
    supabase.from('orders').select('id, order_code, parent_name, zalo_phone, amount, status, household_id').eq('household_id', householdId).order('created_at', { ascending: false }),
  ]);
  return { plans: plans.data ?? [], orders: orders.data ?? [], ...result(plans.error ?? orders.error) };
}

export async function grantPackage(householdId: string, code: string, note: string): Promise<Result> {
  if (!supabase) return OFFLINE;
  const { error } = await supabase.rpc('grant_package', { p_household_id: householdId, p_package_code: code, p_note: note });
  return result(error);
}

export async function revokePlan(id: string): Promise<Result> {
  if (!supabase) return OFFLINE;
  const { error } = await supabase.from('entitlements').update({ revoked_at: new Date().toISOString() }).eq('id', id);
  return result(error);
}

/** Gắn đơn đặt lúc chưa đăng nhập vào tài khoản. Đơn đã thuộc nhà khác thì từ chối. */
export async function linkOrder(orderCode: string, householdId: string): Promise<Result> {
  if (!supabase) return OFFLINE;
  const { data, error } = await supabase.from('orders').update({ household_id: householdId }).eq('order_code', orderCode).is('household_id', null).select('id');
  if (error) return result(error);
  return data.length ? {} : { error: 'Không có đơn nào mang mã này, hoặc đơn đã gắn với tài khoản khác.' };
}
