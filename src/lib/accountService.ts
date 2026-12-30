import { PRIVACY_VERSION } from '../config/privacy';
import { errorText, normalizePhone, type SignupForm } from '../domain/household';
import { clearExamSetReviewCache, getActiveStudent, setActiveStudent } from './storage';
import { supabase } from './supabase';

export interface Student {
  id: string;
  display_name: string;
  grade: number;
}
export interface FamilyPlan {
  id: string;
  package_name: string;
  package_code: string;
  expires_at: string;
  revoked_at: string | null;
}
export interface FamilyOrder {
  id: string;
  order_code: string;
  amount: number;
  status: string;
  created_at: string;
}
export interface FamilyAttempt {
  id: string;
  student_id: string | null;
  exam_mode: string;
  scoring_mode: string;
  score: number;
  max_score: number;
  created_at: string;
}
export interface Family {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  students: Student[];
  plans: FamilyPlan[];
  orders: FamilyOrder[];
  attempts: FamilyAttempt[];
}

/** error rỗng là thành công. */
export interface Result {
  error?: string;
}

const OFFLINE: Result = { error: 'Web chưa kết nối máy chủ nên chưa dùng được tài khoản.' };
const result = (error: { code?: string; message?: string } | null): Result => (error ? { error: errorText(error) } : {});
const returnUrl = () => `${window.location.origin}${window.location.pathname}`;

export async function signUpFamily(f: SignupForm): Promise<Result & { needsEmailConfirm?: boolean }> {
  if (!supabase) return OFFLINE;
  const { data, error } = await supabase.auth.signUp({
    email: f.email.trim(),
    password: f.password,
    options: {
      emailRedirectTo: returnUrl(),
      // Giữ tạm tới lần đăng nhập đầu tiên, xem fillProfile. Không bao giờ dùng để xét quyền.
      data: { full_name: f.fullName.trim(), phone: normalizePhone(f.phone) ?? '', consent_version: PRIVACY_VERSION },
    },
  });
  if (error) return result(error);
  return { needsEmailConfirm: !data.session };
}

export async function signInFamily(email: string, password: string): Promise<Result> {
  if (!supabase) return OFFLINE;
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  return result(error);
}

export async function sendPasswordReset(email: string): Promise<Result> {
  if (!supabase) return OFFLINE;
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: returnUrl() });
  return result(error);
}

export async function changePassword(password: string): Promise<Result> {
  if (!supabase) return OFFLINE;
  const { error } = await supabase.auth.updateUser({ password });
  return result(error);
}

export async function signOutFamily(): Promise<void> {
  setActiveStudent(null);
  clearExamSetReviewCache();
  await supabase?.auth.signOut({ scope: 'local' });
}

export function onFamilyAuthChange(onChange: () => void): () => void {
  if (!supabase) return () => {};
  // Không gọi Supabase ngay trong hàm báo: thư viện đang giữ khóa phiên, gọi vào sẽ treo.
  const { data } = supabase.auth.onAuthStateChange(() => window.setTimeout(onChange, 0));
  return () => data.subscription.unsubscribe();
}

/** null: chưa đăng nhập. Lỗi mạng hay lỗi máy chủ thì ném Error có câu hiển thị. */
export async function loadFamily(): Promise<Family | null> {
  if (!supabase) return null;
  const { data: auth } = await supabase.auth.getSession();
  const user = auth.session?.user;
  if (!user) {
    setActiveStudent(null);
    return null;
  }
  const boot = await supabase.rpc('bootstrap_my_staff_profile'); // tạo hồ sơ 'household' nếu chưa có
  if (boot.error) throw new Error(errorText(boot.error));

  // Admin đọc được dữ liệu của mọi nhà nên luôn lọc theo tài khoản đang mở.
  const [profile, students, plans, orders, attempts] = await Promise.all([
    supabase.from('profiles').select('full_name, zalo_phone, consent_at').eq('id', user.id).single(),
    supabase.from('students').select('id, display_name, grade').eq('household_id', user.id).order('created_at'),
    supabase.from('entitlements').select('id, package_name, package_code, expires_at, revoked_at').eq('household_id', user.id).order('expires_at', { ascending: false }),
    supabase.from('orders').select('id, order_code, amount, status, created_at').eq('household_id', user.id).order('created_at', { ascending: false }).limit(20),
    supabase.from('exam_attempts').select('id, student_id, exam_mode, scoring_mode, score, max_score, created_at').eq('household_id', user.id).order('created_at', { ascending: false }).limit(50),
  ]);
  const failed = profile.error ?? students.error ?? plans.error ?? orders.error ?? attempts.error;
  if (failed || !profile.data) throw new Error(errorText(failed ?? {}));

  let { full_name: fullName, zalo_phone: phone } = profile.data;
  const meta = user.user_metadata as { full_name?: string; phone?: string; consent_version?: string };
  if (!profile.data.consent_at && meta.consent_version) {
    fullName = meta.full_name || fullName;
    phone = meta.phone || phone;
    await supabase
      .from('profiles')
      .update({ full_name: fullName, zalo_phone: phone, consent_version: meta.consent_version, consent_at: user.created_at })
      .eq('id', user.id);
  }

  const list = students.data ?? [];
  const active = list.find((s) => s.id === getActiveStudent()?.id) ?? list[0];
  setActiveStudent(active ? { id: active.id, householdId: user.id, name: active.display_name } : null);
  return {
    id: user.id,
    email: user.email ?? '',
    fullName,
    phone: phone ?? '',
    students: list,
    plans: plans.data ?? [],
    orders: orders.data ?? [],
    attempts: attempts.data ?? [],
  };
}

export async function saveContact(familyId: string, fullName: string, phone: string): Promise<Result> {
  if (!supabase) return OFFLINE;
  const { error } = await supabase.from('profiles').update({ full_name: fullName.trim(), zalo_phone: phone || null }).eq('id', familyId);
  return result(error);
}

export async function saveStudent(familyId: string, s: { id?: string; name: string; grade: number }): Promise<Result> {
  if (!supabase) return OFFLINE;
  const row = { display_name: s.name.trim(), grade: s.grade };
  const { error } = s.id
    ? await supabase.from('students').update(row).eq('id', s.id)
    : await supabase.from('students').insert({ ...row, household_id: familyId });
  return result(error);
}

export async function deleteStudent(id: string): Promise<Result> {
  if (!supabase) return OFFLINE;
  const { error } = await supabase.from('students').delete().eq('id', id);
  return result(error);
}
