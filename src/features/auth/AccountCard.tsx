import { useState } from 'react';
import { MIN_PASSWORD, normalizePhone } from '../../domain/household';
import { changePassword, saveContact, type Family } from '../../lib/accountService';
import { CARD, INPUT, SECONDARY } from './ui';

export function AccountCard({ family, onSignOut }: { family: Family; onSignOut: () => void }) {
  const [name, setName] = useState(family.fullName);
  const [phone, setPhone] = useState(family.phone);
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const show = (error: string | undefined, done: string) => setMsg({ ok: !error, text: error ?? done });

  async function submitContact(e: React.FormEvent) {
    e.preventDefault();
    const clean = phone.trim() ? normalizePhone(phone) : '';
    if (clean === null) return setMsg({ ok: false, text: 'Số điện thoại chưa đúng. Vui lòng nhập đủ 10 số.' });
    show((await saveContact(family.id, name, clean)).error, 'Đã lưu thông tin liên hệ.');
  }

  async function submitPassword(e: React.FormEvent) {
    e.preventDefault();
    const res = await changePassword(password);
    show(res.error, 'Đã đổi mật khẩu.');
    if (!res.error) setPassword('');
  }

  return (
    <section className={CARD}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-extrabold text-[var(--ink)]">Tài khoản</h2>
          <p className="text-[var(--muted)]">{family.email}</p>
        </div>
        <button type="button" className={SECONDARY} onClick={onSignOut}>Đăng xuất</button>
      </div>
      <form onSubmit={submitContact} className="flex flex-wrap items-end gap-2">
        <label className="flex-1 min-w-36 font-bold">Họ tên bố / mẹ
          <input className={INPUT} required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="flex-1 min-w-36 font-bold">Số Zalo
          <input className={INPUT} type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </label>
        <button type="submit" className={SECONDARY}>Lưu liên hệ</button>
      </form>
      <form onSubmit={submitPassword} className="flex flex-wrap items-end gap-2">
        <label className="flex-1 min-w-36 font-bold">Mật khẩu mới
          <input className={INPUT} type="password" autoComplete="new-password" required minLength={MIN_PASSWORD} value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        <button type="submit" className={SECONDARY}>Đổi mật khẩu</button>
      </form>
      {msg && <p role="status" className={`font-semibold ${msg.ok ? 'text-[var(--ok)]' : 'text-[var(--bad)]'}`}>{msg.text}</p>}
    </section>
  );
}
