import { useEffect, useState } from 'react';
import { Lock } from 'lucide-react';
import type { GlossaryEntry, Question, SiteConfig } from '../../types';
import { ALL_QUESTIONS, GLOSSARY } from '../../data';
import { resetSiteConfig, saveSiteConfig } from '../../config/site';
import { fetchExamSetContent } from '../../lib/examSetsService';
import { getAttempts, getBugReports, getLeads, getOrders } from '../../lib/storage';
import { WrongAnswerSheet } from './WrongAnswerSheet';
import { ParentHistoryTab } from './ParentHistoryTab';
import { ParentSettingsTab } from './ParentSettingsTab';
import { FamilyPanel } from '../auth/FamilyPanel';

interface ParentCornerViewProps {
  config: SiteConfig;
  questionsCatalog?: Question[];
  glossaryCatalog?: Record<string, GlossaryEntry>;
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
  const [paidReview, setPaidReview] = useState<{
    setId: string;
    questions: Question[];
    glossary: Record<string, GlossaryEntry>;
    loading: boolean;
    error?: string;
  } | null>(null);

  void refreshTick;
  const attempts = getAttempts();
  const bugs = getBugReports();
  const orders = getOrders();
  const leads = getLeads();

  const latest = attempts[0];
  const latestSetId = latest?.examSetId;

  useEffect(() => {
    if (!unlocked || !latestSetId) {
      setPaidReview(null);
      return;
    }
    let cancelled = false;
    setPaidReview({ setId: latestSetId, questions: [], glossary: {}, loading: true });
    void fetchExamSetContent(latestSetId).then((res) => {
      if (cancelled) return;
      if (res.data) {
        setPaidReview({
          setId: latestSetId,
          questions: res.data.questions,
          glossary: res.data.glossary,
          loading: false,
        });
      } else {
        setPaidReview({
          setId: latestSetId,
          questions: [],
          glossary: {},
          loading: false,
          error: res.error ?? 'Chưa tải được nội dung bộ đề đã mua để in phiếu câu sai.',
        });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [unlocked, latestSetId]);

  const usingPaidReview = Boolean(!sampleMode && latestSetId && paidReview?.setId === latestSetId);
  const effectiveCatalog = usingPaidReview ? paidReview!.questions : questionsCatalog;
  const effectiveGlossary = usingPaidReview
    ? { ...glossaryCatalog, ...paidReview!.glossary }
    : glossaryCatalog;

  const wrongItems = sampleMode
    ? questionsCatalog.slice(0, 3)
    : latest
      ? latest.questionIds
          .map((id) => effectiveCatalog.find((q) => q.id === id))
          .filter((q): q is Question => Boolean(q) && latest.answers[q!.id] !== q!.correct)
      : [];

  const printBadgeCount = sampleMode
    ? wrongItems.length
    : latest
      ? latestSetId && (!paidReview || paidReview.loading || paidReview.error)
        ? latest.wrongCount + latest.blankCount
        : wrongItems.length
      : 0;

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
            ['print', `▤ Phiếu câu sai A4 (${printBadgeCount})`],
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
        <div className="space-y-3">
          {!sampleMode && latestSetId && paidReview?.setId === latestSetId && paidReview.loading && (
            <div className="no-print rounded-xl border border-[var(--border)] bg-[var(--card)] p-3 text-xs font-semibold text-[var(--muted)]">
              Đang tải câu hỏi của bộ đề “{latest?.examSetName || latestSetId}” để tạo phiếu câu sai...
            </div>
          )}
          {!sampleMode && latestSetId && paidReview?.setId === latestSetId && paidReview.error && (
            <div className="no-print rounded-xl border border-[var(--amber)] bg-[var(--amber-soft)] p-3 text-xs font-semibold text-[var(--amber)]">
              {paidReview.error} (Không lưu nội dung câu trả phí trên máy để bảo vệ bản quyền.)
            </div>
          )}
          <WrongAnswerSheet config={config} latest={latest} wrongItems={wrongItems} glossary={effectiveGlossary} sampleMode={sampleMode} onEnableSample={() => setSampleMode(true)} onOpenGlossary={onOpenGlossary} />
        </div>
      )}
      {subTab === 'history' && <ParentHistoryTab attempts={attempts} bugs={bugs} />}
      {subTab === 'family' && <FamilyPanel onOpenPrivacy={onOpenPrivacy} onOpenQr={onOpenQr} onStudentChange={onStudentChange} />}
      {subTab === 'settings' && (
        <ParentSettingsTab draft={draft} orders={orders} leads={leads} savedNotice={savedNotice} onDraftChange={setDraft} onSave={handleSaveConfig} onReset={handleResetConfig} />
      )}
    </div>
  );
}
