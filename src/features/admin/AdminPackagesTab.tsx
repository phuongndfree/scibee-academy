import { useCallback, useEffect, useState } from 'react';
import { fetchPackageCatalog, type PackageCatalog } from '../../lib/packagesService';
import { CARD, SECONDARY } from '../auth/ui';
import { ExamSetsPanel } from './ExamSetsPanel';
import { HouseholdsPanel } from './HouseholdsPanel';
import { PackagesPanel } from './PackagesPanel';

interface AdminPackagesTabProps {
  sitePrice: number;
  onInspectExamSet?: (examSetId: string) => void;
  onToast: (msg: string) => void;
}

const VIEWS = [['packages', 'Gói bán'], ['sets', 'Khối thi & bộ đề'], ['households', 'Gia đình & cấp gói']] as const;

export function AdminPackagesTab({ sitePrice, onInspectExamSet, onToast }: AdminPackagesTabProps) {
  const [view, setView] = useState<(typeof VIEWS)[number][0]>('packages');
  const [catalog, setCatalog] = useState<PackageCatalog | null>(null);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    const res = await fetchPackageCatalog();
    setError(res.error ?? '');
    if (res.data) setCatalog(res.data);
  }, []);
  useEffect(() => { void reload(); }, [reload]);

  if (error) {
    return (
      <div className={CARD}>
        <p role="alert" className="font-semibold text-[var(--bad)]">{error}</p>
        <button type="button" className={SECONDARY} onClick={() => void reload()}>Thử lại</button>
      </div>
    );
  }
  if (!catalog) return <p className={CARD}>Đang tải gói học...</p>;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {VIEWS.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)} className={`rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${view === id ? 'bg-[var(--primary)] text-white' : 'border border-[var(--border)] bg-[var(--card)] text-[var(--ink-soft)]'}`}>
            {label}
          </button>
        ))}
      </div>
      {view === 'packages' && <PackagesPanel catalog={catalog} sitePrice={sitePrice} onChanged={reload} onToast={onToast} />}
      {view === 'sets' && <ExamSetsPanel catalog={catalog} onChanged={reload} onInspectExamSet={onInspectExamSet} onToast={onToast} />}
      {view === 'households' && <HouseholdsPanel packages={catalog.packages} onToast={onToast} />}
    </div>
  );
}
