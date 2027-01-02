import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import type { AppTab, GlossaryEntry, LabId, Question, ScoringMode, SiteConfig, ThemeMode } from './types';
import { getSiteConfig } from './config/site';
import { getAttempts, getExamSetReviewCache } from './lib/storage';
import { fetchPublicSiteSettings } from './lib/adminService';
import { fetchPublishedCatalog } from './lib/contentService';
import { onFamilyAuthChange } from './lib/accountService';
import {
  fetchPricingCatalogAndAccess,
  FREE_DEFAULT_ACCESS,
  type LevelCatalogOption,
  type LiveCatalogStats,
} from './lib/pricingCatalogService';
import type { UserAccess } from './lib/entitlementGate';
import type { PricingSelection } from './components/pricingTypes';
import { PricingModal } from './components/PricingSection';
import { isExamsDirectoryHash, parseExamHash } from './domain/exams/catalog';
import type { ExamSlug } from './domain/exams/types';
import { ALL_QUESTIONS, GLOSSARY } from './data';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { ExamView } from './features/exam/ExamView';
import { CalendarView } from './components/CalendarView';
import { ParentCornerView } from './features/parent/ParentCornerView';
import { GlossaryModal } from './components/GlossaryModal';
import { VietQrModal } from './components/VietQrModal';
import { PrivacyModal } from './components/PrivacyModal';
import { PolicyModal } from './components/PolicyModal';
import { SiteFooter } from './components/SiteFooter';

const ExamHubsView = lazy(() =>
  import('./features/exams/ExamHubsView').then((m) => ({ default: m.ExamHubsView }))
);
const CoursesView = lazy(() =>
  import('./features/courses/CoursesView').then((m) => ({ default: m.CoursesView }))
);
const LabsView = lazy(() =>
  import('./features/labs/LabsView').then((m) => ({ default: m.LabsView }))
);
const QuickDiagnosticView = lazy(() =>
  import('./features/diagnostic/QuickDiagnosticView').then((m) => ({ default: m.QuickDiagnosticView }))
);
const GlossaryNotebookView = lazy(() =>
  import('./features/glossary/GlossaryNotebookView').then((m) => ({ default: m.GlossaryNotebookView }))
);
const PaperExamView = lazy(() =>
  import('./features/paper/PaperExamView').then((m) => ({ default: m.PaperExamView }))
);
const AdminPortal = lazy(() =>
  import('./features/admin/AdminPortal').then((m) => ({ default: m.AdminPortal }))
);

function LazyFallback({ label }: { label: string }) {
  return <div className="mx-auto max-w-md py-16 text-center text-xs font-bold text-[var(--muted)]">{label}</div>;
}

export function App() {
  const [config, setConfig] = useState<SiteConfig>(() => getSiteConfig());
  const [questionsCatalog, setQuestionsCatalog] = useState<Question[]>(ALL_QUESTIONS);
  const [purchasedQuestions, setPurchasedQuestions] = useState<Question[]>(() => getExamSetReviewCache());
  const [glossaryCatalog, setGlossaryCatalog] = useState<Record<string, GlossaryEntry>>(GLOSSARY);
  const combinedReviewCatalog = useMemo(() => {
    const map = new Map<string, Question>();
    for (const q of questionsCatalog) map.set(q.id, q);
    for (const q of purchasedQuestions) map.set(q.id, q);
    return Array.from(map.values());
  }, [questionsCatalog, purchasedQuestions]);
  const [tab, setTab] = useState<AppTab>(() => {
    const h = window.location.hash;
    if (isExamsDirectoryHash(h)) return 'exams';
    if (h === '#diagnostic') return 'diagnostic';
    if (h === '#glossary') return 'glossary';
    if (h === '#paper') return 'paper';
    return 'home';
  });
  const [selectedExamSlug, setSelectedExamSlug] = useState<ExamSlug | null>(() => parseExamHash(window.location.hash));
  const [preferredScoringMode, setPreferredScoringMode] = useState<ScoringMode | undefined>(undefined);
  const [isAdminRoute, setIsAdminRoute] = useState(() => window.location.hash === '#admin');
  const [highlightKeywords, setHighlightKeywords] = useState(true);
  const [theme, setTheme] = useState<ThemeMode>('light');
  const glossaryKeys = useMemo(() => Object.keys(glossaryCatalog), [glossaryCatalog]);
  const [activeLab, setActiveLab] = useState<LabId>('lever');
  const [glossaryKey, setGlossaryKey] = useState<string | null>(null);
  const [pricingOpen, setPricingOpen] = useState(false);
  const [pricingInitialGrade, setPricingInitialGrade] = useState<number>(5);
  const [pricingInitialCert, setPricingInitialCert] = useState<string | undefined>(undefined);
  const [selectedPlan, setSelectedPlan] = useState<PricingSelection | undefined>(undefined);
  const [qrOpen, setQrOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [policyOpen, setPolicyOpen] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);
  const [catalogLevels, setCatalogLevels] = useState<LevelCatalogOption[]>([]);
  const [liveStats, setLiveStats] = useState<LiveCatalogStats>({
    openExamSetsCount: 0,
    approvedQuestionsCount: ALL_QUESTIONS.length,
    glossaryCount: Object.keys(GLOSSARY).length,
    coursesCount: 8,
    labsCount: 8,
  });
  const [userAccess, setUserAccess] = useState<UserAccess>(FREE_DEFAULT_ACCESS);

  function openPricingModal(grade = 5, certName?: string) {
    setPricingInitialGrade(grade);
    setPricingInitialCert(certName);
    setPricingOpen(true);
  }

  function handleSelectPlan(selection: PricingSelection) {
    setSelectedPlan(selection);
    setPricingOpen(false);
    setQrOpen(true);
  }

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  function refreshCatalog() {
    void fetchPublishedCatalog().then((cat) => {
      setQuestionsCatalog(cat.questions);
      setGlossaryCatalog(cat.glossary);
    });
    void fetchPricingCatalogAndAccess().then((res) => {
      setCatalogLevels(res.levels);
      setUserAccess(res.access);
      setLiveStats((prev) => ({
        openExamSetsCount: res.openExamSetsCount || prev.openExamSetsCount,
        approvedQuestionsCount: res.approvedQuestionsCount || prev.approvedQuestionsCount,
        glossaryCount: res.glossaryCount || Object.keys(glossaryCatalog).length,
        coursesCount: res.coursesCount || prev.coursesCount,
        labsCount: 8,
      }));
    });
  }

  useEffect(() => {
    void fetchPublicSiteSettings().then((remote) => {
      if (remote) setConfig((prev) => ({ ...remote, parentPin: prev.parentPin }));
    });
    refreshCatalog();
    return onFamilyAuthChange(() => {
      void fetchPricingCatalogAndAccess().then((res) => {
        setCatalogLevels(res.levels);
        setUserAccess(res.access);
      });
    });
  }, []);

  useEffect(() => {
    const onHash = () => {
      const h = window.location.hash;
      setIsAdminRoute(h === '#admin');
      if (isExamsDirectoryHash(h)) {
        setTab('exams');
        setSelectedExamSlug(parseExamHash(h));
      } else if (h === '#diagnostic') {
        setTab('diagnostic');
      } else if (h === '#glossary') {
        setTab('glossary');
      } else if (h === '#paper') {
        setTab('paper');
      }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setGlossaryKey(null);
        setPricingOpen(false);
        setQrOpen(false);
        setPrivacyOpen(false);
        setPolicyOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (isAdminRoute) {
    return (
      <Suspense fallback={<LazyFallback label="Đang tải Cổng Quản trị..." />}>
        <AdminPortal
          config={config}
          onExit={() => {
            window.location.hash = '';
            setIsAdminRoute(false);
            refreshCatalog();
          }}
          onGlobalConfigUpdated={(next) => setConfig(next)}
        />
      </Suspense>
    );
  }

  const latest = getAttempts()[0];
  const wrongCount = latest
    ? latest.questionIds.filter((id) => {
        const q = combinedReviewCatalog.find((item) => item.id === id);
        return q && latest.answers[id] !== q.correct;
      }).length
    : 0;

  function navigate(next: AppTab) {
    setTab(next);
    if (next === 'diagnostic') {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#diagnostic`);
    } else if (next === 'glossary') {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#glossary`);
    } else if (next === 'paper') {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#paper`);
    } else if (
      next !== 'exams' &&
      (isExamsDirectoryHash(window.location.hash) ||
        window.location.hash === '#diagnostic' ||
        window.location.hash === '#glossary' ||
        window.location.hash === '#paper')
    ) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function selectExamHub(slug: ExamSlug | null) {
    setSelectedExamSlug(slug);
    const targetHash = slug ? `#exams/${slug}` : '#exams';
    if (window.location.hash !== targetHash) {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}${targetHash}`);
    }
    window.scrollTo(0, 0);
  }

  function openExamHub(slug: ExamSlug) {
    setTab('exams');
    selectExamHub(slug);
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
        highlightKeywords={highlightKeywords}
        theme={theme}
        wrongCount={wrongCount}
        onTab={navigate}
        onToggleKeywords={() => setHighlightKeywords((v) => !v)}
        onTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
        onOpenQr={() => openPricingModal()}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 overflow-x-clip px-4 py-6">
        {tab === 'home' && (
          <HomeView
            config={config}
            stats={{
              ...liveStats,
              glossaryCount: liveStats.glossaryCount || glossaryKeys.length,
            }}
            levels={catalogLevels}
            onSelectPlan={handleSelectPlan}
            onStartFree={() => navigate('diagnostic')}
            onNavigate={navigate}
            onOpenQr={() => openPricingModal()}
            onOpenPrivacy={() => setPrivacyOpen(true)}
          />
        )}
        {tab === 'exams' && (
          <Suspense fallback={<LazyFallback label="Đang tải Các Kỳ Thi..." />}>
            <ExamHubsView
              selectedSlug={selectedExamSlug}
              onSelectSlug={selectExamHub}
              onStartFreeMock={(mode) => {
                setPreferredScoringMode(mode);
                navigate('exam');
              }}
              onOpenQr={() => openPricingModal()}
              onNavigate={navigate}
            />
          </Suspense>
        )}
        {tab === 'courses' && (
          <Suspense fallback={<LazyFallback label="Đang tải Khóa học..." />}>
            <CoursesView access={userAccess} onOpenPricing={() => openPricingModal()} />
          </Suspense>
        )}
        {tab === 'exam' && (
          <ExamView
            questionsCatalog={questionsCatalog}
            glossaryKeys={glossaryKeys}
            highlightKeywords={highlightKeywords}
            onToggleKeywords={() => setHighlightKeywords((v) => !v)}
            initialScoringMode={preferredScoringMode}
            onOpenGlossary={setGlossaryKey}
            onMergeGlossary={(extra) => setGlossaryCatalog((prev) => ({ ...prev, ...extra }))}
            onCachePurchasedQuestions={(qs) =>
              setPurchasedQuestions((prev) => {
                const map = new Map<string, Question>();
                for (const q of prev) map.set(q.id, q);
                for (const q of qs) map.set(q.id, q);
                return Array.from(map.values());
              })
            }
            onOpenLab={openLab}
            onOpenReview={() => navigate('parent')}
            onOpenParent={() => navigate('parent')}
            onOpenQr={() => openPricingModal()}
            onOpenDiagnostic={() => navigate('diagnostic')}
            onAttemptSaved={() => setRefreshTick((n) => n + 1)}
          />
        )}
        {tab === 'paper' && (
          <Suspense fallback={<LazyFallback label="Đang tải Đề giấy A4..." />}>
            <PaperExamView
              config={config}
              questionsCatalog={questionsCatalog}
              onAttemptSaved={() => setRefreshTick((n) => n + 1)}
              onOpenParent={() => navigate('parent')}
            />
          </Suspense>
        )}
        {tab === 'diagnostic' && (
          <Suspense fallback={<LazyFallback label="Đang tải Test nhanh 5 phút..." />}>
            <QuickDiagnosticView
              questionsCatalog={questionsCatalog}
              glossaryKeys={glossaryKeys}
              highlightKeywords={highlightKeywords}
              onOpenGlossary={setGlossaryKey}
              onOpenExamHub={openExamHub}
              onNavigate={navigate}
              onOpenQr={() => openPricingModal()}
            />
          </Suspense>
        )}
        {tab === 'glossary' && (
          <Suspense fallback={<LazyFallback label="Đang tải Sổ từ vựng Khoa học..." />}>
            <GlossaryNotebookView glossaryCatalog={glossaryCatalog} />
          </Suspense>
        )}
        {tab === 'labs' && (
          <Suspense fallback={<LazyFallback label="Đang tải Lab tương tác..." />}>
            <LabsView activeLab={activeLab} onSelectLab={setActiveLab} access={userAccess} onOpenPricing={() => openPricingModal()} />
          </Suspense>
        )}
        {tab === 'calendar' && <CalendarView onNavigate={navigate} onOpenExamHub={openExamHub} onOpenQr={() => openPricingModal()} />}
        {tab === 'parent' && (
          <ParentCornerView
            config={config}
            questionsCatalog={combinedReviewCatalog}
            glossaryCatalog={glossaryCatalog}
            access={userAccess}
            refreshTick={refreshTick}
            onConfigChange={setConfig}
            onOpenGlossary={setGlossaryKey}
            onOpenPrivacy={() => setPrivacyOpen(true)}
            onOpenQr={() => openPricingModal()}
            onStudentChange={() => setRefreshTick((n) => n + 1)}
          />
        )}
      </main>

      <SiteFooter
        config={config}
        onNavigate={navigate}
        onOpenPrivacy={() => setPrivacyOpen(true)}
        onOpenPolicy={() => setPolicyOpen(true)}
      />

      <GlossaryModal termKey={glossaryKey} glossary={glossaryCatalog} onClose={() => setGlossaryKey(null)} />
      <PricingModal
        open={pricingOpen}
        onClose={() => setPricingOpen(false)}
        config={config}
        levels={catalogLevels}
        coursesCount={liveStats.coursesCount}
        labsCount={liveStats.labsCount}
        glossaryCount={liveStats.glossaryCount || glossaryKeys.length}
        initialGrade={pricingInitialGrade}
        initialCertName={pricingInitialCert}
        onSelect={handleSelectPlan}
        onStartFree={() => {
          setPricingOpen(false);
          navigate('diagnostic');
        }}
      />
      <VietQrModal
        open={qrOpen}
        config={config}
        selection={selectedPlan}
        onClose={() => setQrOpen(false)}
        onOpenPrivacy={() => setPrivacyOpen(true)}
      />
      <PrivacyModal open={privacyOpen} config={config} onClose={() => setPrivacyOpen(false)} />
      <PolicyModal open={policyOpen} config={config} onClose={() => setPolicyOpen(false)} />
    </div>
  );
}
