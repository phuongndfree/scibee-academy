import { describe, expect, it } from 'vitest';
import { checkPackage, checkSignup, checkStudent, daysLeft, errorText, normalizePhone, parseQuestionIds, planStatus } from '../household';

const signup = { email: 'me@example.com', password: 'mat-khau-1', fullName: 'Mẹ An', phone: '', agreed: true };
const pack = { code: 'G45', name: 'Gói', price: 249000, listPrice: 399000, days: 365, isActive: true, levelIds: ['a'] };

describe('household', () => {
  it('kiểm tra đăng ký', () => {
    expect(checkSignup(signup)).toBe('');
    expect(checkSignup({ ...signup, email: 'me.an' })).toMatch(/Email/);
    expect(checkSignup({ ...signup, password: '1234567' })).toMatch(/Mật khẩu/);
    expect(checkSignup({ ...signup, phone: '123' })).toMatch(/điện thoại/);
    expect(checkSignup({ ...signup, agreed: false })).toMatch(/đồng ý/);
  });

  it('chuẩn hóa số điện thoại', () => {
    expect(normalizePhone('+84 912 345 678')).toBe('0912345678');
    expect(normalizePhone('0912.345.678')).toBe('0912345678');
    expect(normalizePhone('091234567')).toBeNull();
  });

  it('kiểm tra hồ sơ con', () => {
    expect(checkStudent('Bống', 4)).toBe('');
    expect(checkStudent(' ', 4)).not.toBe('');
    expect(checkStudent('Bống', 13)).not.toBe('');
  });

  it('trạng thái và số ngày còn lại của gói', () => {
    const now = new Date('2027-01-01T00:00:00Z');
    const e = { expires_at: '2027-01-02T12:00:00Z', revoked_at: null };
    expect([planStatus(e, now), daysLeft(e, now)]).toEqual(['active', 2]);
    expect(planStatus({ ...e, revoked_at: '2027-01-01' }, now)).toBe('revoked');
    expect([planStatus(e, new Date('2027-02-01')), daysLeft(e, new Date('2027-02-01'))]).toEqual(['expired', 0]);
  });

  it('kiểm tra gói học', () => {
    expect(checkPackage(pack)).toBe('');
    expect(checkPackage({ ...pack, listPrice: null })).toBe('');
    expect(checkPackage({ ...pack, listPrice: 1 })).toMatch(/niêm yết/);
    expect(checkPackage({ ...pack, levelIds: [] })).toMatch(/khối thi/);
    expect(checkPackage({ ...pack, isActive: false, levelIds: [] })).toBe('');
    expect(checkPackage({ ...pack, code: 'gói 1' })).toMatch(/Mã gói/);
  });

  it('tách mã câu hỏi và đổi mã lỗi thành câu tiếng Việt', () => {
    expect(parseQuestionIds('phy-1, phy-2\nphy-1;bio-1')).toEqual(['phy-1', 'phy-2', 'bio-1']);
    expect(errorText({ code: 'P0001', message: 'set_not_ready' })).toMatch(/đã duyệt/);
    expect(errorText({ message: 'Failed to fetch' })).toMatch(/mạng/);
  });
});
