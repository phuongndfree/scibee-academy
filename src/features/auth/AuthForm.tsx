import { useState } from 'react';
import { checkSignup, MIN_PASSWORD } from '../../domain/household';
import { sendPasswordReset, signInFamily, signUpFamily } from '../../lib/accountService';
import { CARD, INPUT, PRIMARY } from './ui';

type Mode = 'login' | 'signup' | 'reset';
const TABS: [Mode, string][] = [['login', 'Đăng nhập'], ['signup', 'Tạo tài khoản'], ['reset', 'Quên mật khẩu']];
const SUBMIT: Record<Mode, string> = { login: 'Vào tài khoản', signup: 'Tạo tài khoản gia đình', reset: 'Gửi email lấy lại mật khẩu' };

export function AuthForm({ onOpenPrivacy }: { onOpenPrivacy: () => void }) {
  const [mode, setMode] = useState<Mode>('login');
  const [form, setForm] = useState({ email: '', password: '', fullName: '', phone: '', agreed: false });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setNotice('');
    const invalid = mode === 'signup' ? checkSignup(form) : '';
    setError(invalid);
    if (invalid) return;
    setBusy(true);
    if (mode === 'login') {
      setError((await signInFamily(form.email, form.password)).error ?? '');
    } else if (mode === 'signup') {
      const res = await signUpFamily(form);
      setError(res.error ?? '');
      if (res.needsEmailConfirm) setNotice(`Đã gửi thư xác nhận tới ${form.email.trim()}. Bấm liên kết trong thư rồi quay lại đăng nhập.`);
    } else {
      const res = await sendPasswordReset(form.email);
      setError(res.error ?? '');
      if (!res.error) setNotice('Nếu email này có tài khoản, thư lấy lại mật khẩu đã được gửi. Bấm liên kết trong thư, rồi vào lại mục này để đặt mật khẩu mới.');
    }
    setBusy(false);
  }

  return (
    <div className={`${CARD} mx-auto max-w-md`}>
      <div>
        <h2 className="text-base font-black text-[var(--ink)]">Tài khoản gia đình</h2>
        <p className="mt-1 text-[var(--muted)]">Một tài khoản cho cả nhà, lưu bài làm riêng của từng con. Không có tài khoản vẫn thi thử miễn phí được.</p>
      </div>
      <div className="grid grid-cols-3 gap-1 rounded-lg bg-[var(--bg)] p-1 font-bold">
        {TABS.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={mode === id} onClick={() => { setMode(id); setError(''); setNotice(''); }} className={`rounded py-1.5 cursor-pointer ${mode === id ? 'bg-[var(--card)] text-[var(--primary)]' : 'text-[var(--muted)]'}`}>
            {label}
          </button>
        ))}
      </div>
      <form onSubmit={submit} className="space-y-3">
        {mode === 'signup' && (
          <>
            <label className="block font-bold">Họ tên bố / mẹ
              <input className={INPUT} autoComplete="name" required value={form.fullName} onChange={(e) => set({ fullName: e.target.value })} />
            </label>
            <label className="block font-bold">Số Zalo (không bắt buộc)
              <input className={INPUT} type="tel" autoComplete="tel" value={form.phone} onChange={(e) => set({ phone: e.target.value })} />
            </label>
          </>
        )}
        <label className="block font-bold">Email
          <input className={INPUT} type="email" autoComplete="email" required value={form.email} onChange={(e) => set({ email: e.target.value })} />
        </label>
        {mode !== 'reset' && (
          <label className="block font-bold">Mật khẩu
            <input className={INPUT} type="password" required minLength={mode === 'signup' ? MIN_PASSWORD : undefined} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} value={form.password} onChange={(e) => set({ password: e.target.value })} />
          </label>
        )}
        {mode === 'signup' && (
          <div className="space-y-1">
            <label className="flex items-start gap-2 cursor-pointer">
              <input type="checkbox" required checked={form.agreed} onChange={(e) => set({ agreed: e.target.checked })} className="mt-0.5 h-4 w-4 shrink-0" />
              <span>Tôi là bố/mẹ hoặc người giám hộ, từ đủ 18 tuổi. Tôi đồng ý để ANBEE Science lưu thông tin liên hệ, tên gọi, lớp và bài làm của con để phục vụ việc học.</span>
            </label>
            <button type="button" onClick={onOpenPrivacy} className="font-bold text-[var(--primary)] underline cursor-pointer">Xem chính sách dữ liệu cá nhân</button>
          </div>
        )}
        {error && <p role="alert" className="font-semibold text-[var(--bad)]">{error}</p>}
        {notice && <p role="status" className="font-semibold text-[var(--ok)]">{notice}</p>}
        <button type="submit" disabled={busy} className={`${PRIMARY} w-full`}>{busy ? 'Đang gửi...' : SUBMIT[mode]}</button>
      </form>
    </div>
  );
}
