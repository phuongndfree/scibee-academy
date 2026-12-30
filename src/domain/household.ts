/** Quy tắc của tài khoản gia đình và gói học. Không React, không Supabase. */
export const MIN_PASSWORD = 8;

export interface SignupForm {
  email: string;
  password: string;
  fullName: string;
  phone: string;
  agreed: boolean;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Trả về câu báo lỗi, hoặc chuỗi rỗng nếu hợp lệ. */
export function checkSignup(f: SignupForm): string {
  if (!f.fullName.trim() || f.fullName.trim().length > 100) return 'Vui lòng nhập họ tên bố/mẹ.';
  if (!EMAIL.test(f.email.trim())) return 'Email chưa đúng. Cần email thật để xác nhận và lấy lại mật khẩu.';
  if (f.password.length < MIN_PASSWORD) return `Mật khẩu cần ít nhất ${MIN_PASSWORD} ký tự.`;
  if (f.phone.trim() && !normalizePhone(f.phone)) return 'Số điện thoại chưa đúng. Vui lòng nhập đủ 10 số.';
  if (!f.agreed) return 'Vui lòng đọc và đồng ý chính sách dữ liệu cá nhân.';
  return '';
}

/** Đưa số Việt Nam về dạng 0xxxxxxxxx; sai thì trả null. */
export function normalizePhone(raw: string): string | null {
  const digits = raw.replace(/[\s.()-]/g, '').replace(/^\+?84(?=\d{9}$)/, '0');
  return /^0\d{9}$/.test(digits) ? digits : null;
}

export function checkStudent(name: string, grade: number): string {
  const v = name.trim();
  if (!v || v.length > 60) return 'Vui lòng nhập tên gọi của con (tối đa 60 ký tự).';
  if (!Number.isInteger(grade) || grade < 1 || grade > 12) return 'Vui lòng chọn lớp của con.';
  return '';
}

export interface EntitlementLike {
  expires_at: string;
  revoked_at: string | null;
}

export type PlanStatus = 'active' | 'expired' | 'revoked';

export function planStatus(e: EntitlementLike, now: Date = new Date()): PlanStatus {
  if (e.revoked_at) return 'revoked';
  return new Date(e.expires_at) > now ? 'active' : 'expired';
}

export function daysLeft(e: EntitlementLike, now: Date = new Date()): number {
  return Math.max(0, Math.ceil((new Date(e.expires_at).getTime() - now.getTime()) / 86_400_000));
}

export function gradeLabel(from: number, to: number): string {
  return from === to ? `lớp ${from}` : `lớp ${from}–${to}`;
}

/** Mã câu hỏi dán vào ô nhập, cách nhau bằng dấu phẩy, khoảng trắng hoặc xuống dòng. */
export function parseQuestionIds(raw: string): string[] {
  return [...new Set(raw.split(/[\s,;]+/).filter(Boolean))];
}

export interface PackageForm {
  code: string;
  name: string;
  price: number;
  listPrice: number | null;
  days: number;
  isActive: boolean;
  levelIds: string[];
}

export function checkPackage(f: PackageForm): string {
  if (!/^[A-Z0-9_]{3,40}$/.test(f.code)) return 'Mã gói gồm 3–40 ký tự: chữ hoa không dấu, số, gạch dưới.';
  if (!f.name.trim()) return 'Vui lòng nhập tên gói.';
  if (!Number.isInteger(f.price) || f.price <= 0) return 'Giá bán phải là số nguyên lớn hơn 0.';
  if (f.listPrice !== null && f.listPrice < f.price) return 'Giá niêm yết không được thấp hơn giá bán.';
  if (!Number.isInteger(f.days) || f.days < 1 || f.days > 3650) return 'Thời hạn từ 1 đến 3650 ngày.';
  if (f.isActive && f.levelIds.length === 0) return 'Gói đang bán phải mở ít nhất một khối thi.';
  return '';
}

/** Mã lỗi do database hoặc Supabase Auth trả về -> câu hiển thị. */
const MESSAGES: Record<string, string> = {
  invalid_credentials: 'Email hoặc mật khẩu chưa đúng.',
  email_not_confirmed: 'Email chưa được xác nhận. Vui lòng mở thư của SciBee và bấm liên kết xác nhận.',
  user_already_exists: 'Email này đã có tài khoản. Vui lòng đăng nhập hoặc lấy lại mật khẩu.',
  weak_password: 'Mật khẩu quá dễ đoán. Vui lòng chọn mật khẩu khác.',
  same_password: 'Mật khẩu mới phải khác mật khẩu cũ.',
  over_email_send_rate_limit: 'Đã gửi quá nhiều email. Vui lòng thử lại sau ít phút.',
  over_request_rate_limit: 'Thử quá nhiều lần. Vui lòng đợi vài phút.',
  level_overlap: 'Kỳ thi này đã có khối thi chứa lớp đó.',
  grade_out_of_range: 'Có câu hỏi không đúng lớp của bộ đề.',
  set_not_ready: 'Bộ đề phải có câu hỏi và mọi câu đều đã duyệt thì mới mở được.',
  package_without_levels: 'Gói đang bán phải mở ít nhất một khối thi.',
  invalid_package: 'Không tìm thấy gói này.',
  forbidden: 'Tài khoản không có quyền làm việc này.',
  '42501': 'Tài khoản không có quyền làm việc này.',
  '23505': 'Mã hoặc tên này đã tồn tại.',
  '23503': 'Mục này đang được dùng ở nơi khác hoặc không còn tồn tại.',
  '23514': 'Dữ liệu chưa hợp lệ. Vui lòng kiểm tra lại.',
};

export function errorText(error: { code?: string; message?: string }): string {
  return MESSAGES[error.message ?? ''] ?? MESSAGES[error.code ?? ''] ?? 'Chưa thực hiện được, có thể do mạng. Vui lòng thử lại.';
}
