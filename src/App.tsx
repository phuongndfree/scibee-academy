import { useEffect, useState } from 'react';
import type { AppTab, LabId, LangMode, SiteConfig, ThemeMode } from './types';
import { getSiteConfig } from './config/site';
import { getAttempts } from './lib/storage';
import { fetchPublicSiteSettings } from './lib/adminService';
import { ALL_QUESTIONS } from './data';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { ExamView } from './components/ExamView';
import { LabsView } from './components/LabsView';
import { CalendarView } from './components/CalendarView';
import { ParentCornerView } from './components/ParentCornerView';
import { GlossaryModal } from './components/GlossaryModal';
import { VietQrModal } from './components/VietQrModal';
import { AdminPortal } from './features/admin/AdminPortal';

export function App() {
  const [config, setConfig] = useState<SiteConfig>(() => getSiteConfig());
  const [tab, setTab] = useState<AppTab>('home');
  const [isAdminRoute, setIsAdminRoute] = useState(() => window.location.hash === '#admin');
  const [lang, setLang] = useState<LangMode>('en');
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [activeLab, setActiveLab] = useState<LabId>('circuit');
  const [glossaryKey, setGlossaryKey] = useState<string | null>(null);
  const [qrOpen, setQrOpen] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Sync global site settings from Supabase Postgres (overrides local defaults for all users)
  useEffect(() => {
    void fetchPublicSiteSettings().then((remote) => {
      if (remote) {
        setConfig((prev) => ({ ...remote, parentPin: prev.parentPin }));
      }
    });
  }, []);

  // Hash-based #admin routing (reload-safe on GitHub Pages)
  useEffect(() => {
    const onHash = () => setIsAdminRoute(window.location.hash === '#admin');
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setGlossaryKey(null);
        setQrOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (isAdminRoute) {
    return (
      <AdminPortal
        config={config}
        onExit={() => {
          window.location.hash = '';
          setIsAdminRoute(false);
        }}
        onGlobalConfigUpdated={(next) => setConfig(next)}
      />
    );
  }

  const latest = getAttempts()[0];
  const wrongCount = latest
    ? latest.questionIds.filter((id) => {
        const q = ALL_QUESTIONS.find((item) => item.id === id);
        return q && latest.answers[id] !== q.correct;
      }).length
    : 0;

  function navigate(next: AppTab) {
    setTab(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openLab(lab: LabId) {
    setActiveLab(lab);
    navigate('labs');
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        config={config}
        activeTab={tab}
        lang={lang}
        theme={theme}
        wrongCount={wrongCount}
        onTab={navigate}
        onLang={setLang}
        onTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
        onOpenQr={() => setQrOpen(true)}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        {tab === 'home' && <HomeView config={config} onNavigate={navigate} onOpenQr={() => setQrOpen(true)} />}
        {tab === 'exam' && (
          <ExamView
            lang={lang}
            onOpenGlossary={setGlossaryKey}
            onOpenLab={openLab}
            onOpenReview={() => navigate('parent')}
            onAttemptSaved={() => setRefreshTick((n) => n + 1)}
          />
        )}
        {tab === 'labs' && <LabsView activeLab={activeLab} onSelectLab={setActiveLab} />}
        {tab === 'calendar' && <CalendarView onNavigate={navigate} onOpenQr={() => setQrOpen(true)} />}
        {tab === 'parent' && (
          <ParentCornerView
            config={config}
            refreshTick={refreshTick}
            onConfigChange={setConfig}
            onOpenGlossary={setGlossaryKey}
          />
        )}
      </main>

      <footer className="no-print border-t border-[var(--border)] bg-[var(--card)] py-5 text-xs text-[var(--muted)]">
        <div className="mx-auto max-w-6xl px-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <strong>{config.brandName}</strong> · Đơn vị thụ hưởng: <strong>{config.bank.accountNameDisplay}</strong> ({config.bank.name} · {config.bank.accountNumber})
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span>
              {config.contact.zaloPhone ? `Zalo hỗ trợ: ${config.contact.zaloPhone}` : 'Số Zalo hỗ trợ đang cập nhật'} · Bản Nấc 0 (VANDA &amp; IKSC 2027)
            </span>
            <a
              href="#admin"
              className="font-bold text-[var(--muted)] hover:text-[var(--primary)] underline decoration-dotted"
            >
              ⚙ Quản trị
            </a>
          </div>
        </div>
      </footer>

      <GlossaryModal termKey={glossaryKey} onClose={() => setGlossaryKey(null)} />
      <VietQrModal open={qrOpen} config={config} onClose={() => setQrOpen(false)} />
    </div>
  );
}
