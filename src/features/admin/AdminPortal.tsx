import { useEffect, useState } from 'react';
import { ArrowLeft, LogOut, RefreshCw, ShieldCheck } from 'lucide-react';
import type { SiteConfig } from '../../types';
import {
  fetchAdminDashboardData,
  getStaffSession,
  sendStaffMagicLink,
  signInStaff,
  signOutStaff,
  signUpStaff,
  subscribeAuthChanges,
  type AdminDashboardData,
  type StaffSession,
} from '../../lib/adminService';
import { AdminDashboardTab } from './AdminDashboardTab';
import { AdminOrdersLeadsTab } from './AdminOrdersLeadsTab';
import { AdminCmsTab } from './AdminCmsTab';
import { AdminBugReportsTab } from './AdminBugReportsTab';
import { AdminSettingsTab } from './AdminSettingsTab';
import { AdminPackagesTab } from './AdminPackagesTab';

interface AdminPortalProps {
  config: SiteConfig;
  onExit: () => void;
  onGlobalConfigUpdated: (cfg: SiteConfig) => void;
}

type AdminTab = 'dashboard' | 'crm' | 'packages' | 'cms' | 'bugs' | 'settings';

export function AdminPortal({ config, onExit, onGlobalConfigUpdated }: AdminPortalProps) {
  const [session, setSession] = useState<StaffSession>({ user: null, role: null });
  const [loading, setLoading] = useState(true);
  const [authMode, setAuthMode] = useState<'login' | 'signup' | 'magic'>('login');
  const [email, setEmail] = useState('phuongndfree@gmail.com');
  const [password, setPassword] = useState('');
  const [authMsg, setAuthMsg] = useState('');
  const [authErr, setAuthErr] = useState('');
  const [tab, setTab] = useState<AdminTab>('dashboard');
  const [cmsSearch, setCmsSearch] = useState('');
  const [cmsExamSetId, setCmsExamSetId] = useState<string>('all');
  const [toast, setToast] = useState('');
  const [data, setData] = useState<AdminDashboardData>({
    orders: [],
    leads: [],
    bugs: [],
    attemptsCount: 0,
    recentAttempts: [],
  });

  function showToast(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast(''), 4000);
  }

  async function refreshSession() {
    setLoading(true);
    const s = await getStaffSession();
    setSession(s);
    setLoading(false);
    if (s.role === 'admin' || s.role === 'teacher_qa') {
      const dash = await fetchAdminDashboardData(s.role === 'admin');
      setData(dash);
    }
  }

  useEffect(() => {
    void refreshSession();
    return subscribeAuthChanges(() => {
      void refreshSession();
    });
  }, []);

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault();
    setAuthErr('');
    setAuthMsg('');
    if (authMode === 'login') {
      const res = await signInStaff(email, password);
      if (res.error) setAuthErr(res.error);
      else void refreshSession();
    } else if (authMode === 'signup') {
      const res = await signUpStaff(email, password);
      if (res.error) setAuthErr(res.error);
      else if (res.needsEmailConfirm) setAuthMsg('✓ Đã gửi email xác nhận! Sếp mở hộp thư phuongndfree@gmail.com bấm link xác nhận rồi quay lại đăng nhập.');
      else void refreshSession();
    } else {
      const res = await sendStaffMagicLink(email);
      if (res.error) setAuthErr(res.error);
      else setAuthMsg('✓ Đã gửi Magic Link đăng nhập tới email của sếp.');
    }
  }

  const isStaff = session.role === 'admin' || session.role === 'teacher_qa';
  const isAdmin = session.role === 'admin';

  if (loading) {
    return <div className="mx-auto max-w-md py-16 text-center text-xs text-[var(--muted)]">Đang kiểm tra phiên đăng nhập Supabase Auth...</div>;
  }

  if (!session.user || !isStaff) {
    return (
      <div className="mx-auto max-w-md space-y-4 py-10 px-4">
        <button type="button" onClick={onExit} className="inline-flex items-center gap-1 text-xs font-bold text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer">
          <ArrowLeft size={14} /> Về trang ANBEE Science B2C
        </button>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
              <ShieldCheck size={20} />
            </div>
            <div>
              <h1 className="text-lg font-black text-[var(--ink)]">Cổng Quản trị ANBEE Science</h1>
              <p className="text-[11px] text-[var(--muted)]">Bảo vệ bằng Supabase Auth + RLS</p>
            </div>
          </div>

          {session.user && !isStaff && (
            <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-800 space-y-2">
              <p>Tài khoản <strong>{session.user.email}</strong> không nằm trong danh sách nhân sự (<code>private.staff_allowlist</code>).</p>
              <button type="button" onClick={() => signOutStaff()} className="underline font-bold cursor-pointer">Đăng xuất</button>
            </div>
          )}

          <div className="grid grid-cols-3 gap-1 rounded-lg bg-[var(--bg)] p-1 text-[11px] font-bold">
            <button type="button" onClick={() => setAuthMode('login')} className={`rounded py-1.5 cursor-pointer ${authMode === 'login' ? 'bg-[var(--card)] text-[var(--primary)] shadow-xs' : 'text-[var(--muted)]'}`}>Đăng nhập</button>
            <button type="button" onClick={() => setAuthMode('signup')} className={`rounded py-1.5 cursor-pointer ${authMode === 'signup' ? 'bg-[var(--card)] text-[var(--primary)] shadow-xs' : 'text-[var(--muted)]'}`}>Tạo MK lần đầu</button>
            <button type="button" onClick={() => setAuthMode('magic')} className={`rounded py-1.5 cursor-pointer ${authMode === 'magic' ? 'bg-[var(--card)] text-[var(--primary)] shadow-xs' : 'text-[var(--muted)]'}`}>Magic Link</button>
          </div>

          <form onSubmit={handleAuth} className="space-y-3 text-xs">
            <label className="block font-bold space-y-1">
              Email Admin / GV QA
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-[var(--ink)]" />
            </label>
            {authMode !== 'magic' && (
              <label className="block font-bold space-y-1">
                Mật khẩu
                <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-[var(--ink)]" />
              </label>
            )}
            {authErr && <div className="text-red-600 font-semibold">{authErr}</div>}
            {authMsg && <div className="text-emerald-700 font-semibold">{authMsg}</div>}
            <button type="submit" className="w-full rounded-xl bg-[var(--primary)] py-2.5 text-sm font-extrabold text-white cursor-pointer">
              {authMode === 'login' ? 'Đăng nhập Admin' : authMode === 'signup' ? 'Tạo tài khoản Admin' : 'Gửi Magic Link'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--card)] px-4 py-3">
        <div className="mx-auto max-w-6xl flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="text-[var(--primary)]" size={20} />
            <span className="font-black text-sm text-[var(--ink)]">ANBEE Science Admin</span>
            <span className="rounded-full bg-[var(--primary-soft)] px-2 py-0.5 text-[10px] font-extrabold text-[var(--primary)] uppercase">
              {session.role}
            </span>
            <span className="hidden sm:inline text-xs text-[var(--muted)]">{session.user.email}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => void refreshSession()} className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-2.5 py-1.5 text-xs font-bold cursor-pointer"><RefreshCw size={12} /> Làm mới</button>
            <button type="button" onClick={onExit} className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-2.5 py-1.5 text-xs font-bold cursor-pointer"><ArrowLeft size={12} /> Về B2C</button>
            <button type="button" onClick={() => void signOutStaff()} className="inline-flex items-center gap-1 rounded-lg bg-red-500/10 px-2.5 py-1.5 text-xs font-bold text-red-700 cursor-pointer"><LogOut size={12} /> Đăng xuất</button>
          </div>
        </div>
        <div className="mx-auto max-w-6xl mt-3 flex gap-1.5 overflow-x-auto">
          {([
            ['dashboard', '📊 Đèn Giao Thông'],
            ['crm', '💳 Đơn VietQR & Leads'],
            ['packages', '🎓 Gói học & Bộ đề'],
            ['cms', '📚 CMS Câu hỏi & Từ điển'],
            ['bugs', `🐞 Thám tử báo lỗi (${data.bugs.filter((b) => b.status === 'open').length})`],
            ['settings', '⚙ Cấu hình toàn cục'],
          ] as const).filter(([id]) => id !== 'packages' || isAdmin).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                if (id === 'cms') setCmsExamSetId('all');
                setTab(id);
              }}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${tab === id ? 'bg-[var(--primary)] text-white' : 'text-[var(--muted)] hover:bg-[var(--bg-soft)]'}`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        {toast && <div className="mb-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-bold text-emerald-800">{toast}</div>}
        {tab === 'dashboard' && (
          <AdminDashboardTab
            data={data}
            isAdmin={isAdmin}
            onOpenCms={() => { setCmsExamSetId('all'); setTab('cms'); }}
            onOpenPackages={() => setTab('packages')}
          />
        )}
        {tab === 'crm' && <AdminOrdersLeadsTab orders={data.orders} leads={data.leads} isAdmin={isAdmin} onRefresh={() => void refreshSession()} onToast={showToast} />}
        {tab === 'packages' && isAdmin && (
          <AdminPackagesTab
            sitePrice={config.pricing.earlyBird}
            onInspectExamSet={(setId) => { setCmsExamSetId(setId); setTab('cms'); }}
            onToast={showToast}
          />
        )}
        {tab === 'cms' && (
          <AdminCmsTab
            role={session.role as 'admin' | 'teacher_qa'}
            userId={session.user.id}
            initialSearch={cmsSearch}
            initialExamSetId={cmsExamSetId}
            onToast={showToast}
          />
        )}
        {tab === 'bugs' && (
          <AdminBugReportsTab
            bugs={data.bugs}
            onRefresh={() => void refreshSession()}
            onJumpToQuestion={(qid) => { setCmsSearch(qid); setTab('cms'); }}
            onToast={showToast}
          />
        )}
        {tab === 'settings' && <AdminSettingsTab config={config} isAdmin={isAdmin} userId={session.user.id} onSaved={onGlobalConfigUpdated} onToast={showToast} />}
      </main>
    </div>
  );
}
