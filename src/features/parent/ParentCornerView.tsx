import { useState } from 'react';
import { Lock } from 'lucide-react';
import type { GlossaryEntry, Question, SiteConfig } from '../../types';
import { ALL_QUESTIONS, GLOSSARY } from '../../data';
import { resetSiteConfig, saveSiteConfig } from '../../config/site';
import { getAttempts, getBugReports, getLeads, getOrders } from '../../lib/storage';
import { WrongAnswerSheet } from './WrongAnswerSheet';
import { ParentHistoryTab } from './ParentHistoryTab';
import { ParentSettingsTab } from './ParentSettingsTab';
import { FamilyPanel } from '../auth/FamilyPanel';
import type { UserAccess } from '../../lib/entitlementGate';
import { FREE_DEFAULT_ACCESS } from '../../lib/pricingCatalogService';

interface ParentCornerViewProps {
  config: SiteConfig;
  questionsCatalog?: Question[];
  glossaryCatalog?: Record<string, GlossaryEntry>;
  access?: UserAccess;
  refreshTick: number;
  onConfigChange: (cfg: SiteConfig) => void;
  onOpenGlossary: (term: string) => void;
  onOpenPrivacy: () => void;
  onOpenQr: () => void;
  onStudentChange: () => void;
}

export function ParentCornerView({
  config,
  questionsCatalog = ALL_QUESTIONS,
  glossaryCatalog = GLOSSARY,
  access = FREE_DEFAULT_ACCESS,
  refreshTick,
  onConfigChange,
  onOpenGlossary,
  onOpenPrivacy,
  onOpenQr,
  onStudentChange,
}: ParentCornerViewProps) {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [subTab, setSubTab] = useState<'print' | 'history' | 'family' | 'settings'>('print');
  const [sampleMode, setSampleMode] = useState(false);
  const [draft, setDraft] = useState<SiteConfig>(config);
  const [savedNotice, setSavedNotice] = useState('');

  void refreshTick;
  const attempts = getAttempts();
  const bugs = getBugReports();
  const orders = getOrders();
  const leads = getLeads();

  const latest = attempts[0];
  const wrongItems = sampleMode
    ? questionsCatalog.slice(0, 3)
    : latest
      ? latest.questionIds
          .map((id) => questionsCatalog.find((q) => q.id === id))
          .filter((q): q is Question => Boolean(q) && latest.answers[q!.id] !== q!.correct)
      : [];

  function handleUnlock(e: React.FormEvent) {
    e.preventDefault();
    if (pinInput.trim() === config.parentPin) {
      setUnlocked(true);
      setPinError('');
      setDraft(config);
    } else {
      setPinError('Mã PIN chưa đúng. Mặc định là 2027 (có thể đổi sau trong Cấu hình).');
    }
  }

  function handleSaveConfig(e: React.FormEvent) {
    e.preventDefault();
    saveSiteConfig(draft);
    onConfigChange(draft);
    setSavedNotice('✓ Đã lưu cấu hình trực tiếp trên trình duyệt này!');
    setTimeout(() => setSavedNotice(''), 3000);
  }

  function handleResetConfig() {
    const def = resetSiteConfig();
    setDraft(def);
    onConfigChange(def);
    setSavedNotice('Đã khôi phục cấu hình mặc định.');
  }

  if (!unlocked) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 sm:p-8 text-center space-y-4 shadow-sm animate-fade-in">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
          <Lock size={22} />
        </div>
        <div>
          <h1 className="text-lg font-black text-[var(--ink)]">Góc Ba Mẹ (Khóa PIN 4 số)</h1>
          <p className="text-xs text-[var(--muted)] mt-1">
            Bảo vệ phiếu đáp án, lịch sử học, đơn hàng và thông tin chuyên gia trong 1 tài khoản gia đình duy nhất.
          </p>
        </div>
        <form onSubmit={handleUnlock} className="space-y-3">
          <input type="password" maxLength={6} inputMode="numeric" placeholder="Nhập PIN (mặc định: 2027)" value={pinInput} onChange={(e) => setPinInput(e.target.value)} className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-4 py-2.5 text-center font-mono text-base font-bold tracking-widest text-[var(--ink)] outline-none focus:border-[var(--primary)]" />
          {pinError && <div className="text-xs font-semibold text-[var(--bad)]">{pinError}</div>}
          <button type="submit" className="w-full rounded-xl bg-[var(--primary)] py-2.5 text-sm font-extrabold text-white cursor-pointer hover:opacity-95">Mở khóa Góc Ba Mẹ</button>
          <button type="button" onClick={() => { setUnlocked(true); setDraft(config); }} className="text-xs font-bold text-[var(--muted)] underline cursor-pointer">Mở nhanh bằng PIN mặc định 2027</button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
        <div className="flex flex-wrap gap-2">
          {([
            ['print', `▤ Phiếu câu sai A4 (${wrongItems.length})`],
            ['history', `📊 Lịch sử & Báo lỗi (${attempts.length})`],
            ['family', '👨‍👩‍👧 Tài khoản & Con'],
            ['settings', '⚙ Cấu hình & Quản trị'],
          ] as const).map(([id, lbl]) => (
            <button key={id} type="button" onClick={() => setSubTab(id)} className={`rounded-lg px-3.5 py-2 text-xs font-bold cursor-pointer ${subTab === id ? 'bg-[var(--primary)] text-white' : 'border border-[var(--border)] bg-[var(--bg)] text-[var(--ink-soft)]'}`}>
              {lbl}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setUnlocked(false)} className="text-xs font-bold text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer">🔒 Khóa lại</button>
      </div>

      {subTab === 'print' && (
        <WrongAnswerSheet config={config} latest={latest} wrongItems={wrongItems} glossary={glossaryCatalog} sampleMode={sampleMode} access={access} onEnableSample={() => setSampleMode(true)} onOpenGlossary={onOpenGlossary} onOpenPricing={onOpenQr} />
      )}
      {subTab === 'history' && <ParentHistoryTab attempts={attempts} bugs={bugs} />}
      {subTab === 'family' && <FamilyPanel onOpenPrivacy={onOpenPrivacy} onOpenQr={onOpenQr} onStudentChange={onStudentChange} />}
      {subTab === 'settings' && (
        <ParentSettingsTab draft={draft} orders={orders} leads={leads} savedNotice={savedNotice} onDraftChange={setDraft} onSave={handleSaveConfig} onReset={handleResetConfig} />
      )}
    </div>
  );
}
