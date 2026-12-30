import { useState } from 'react';
import {
  MIXTURES,
  SEPARATION_METHODS,
  simulateSeparation,
  type MixtureId,
  type SeparationMethod,
} from '../../domain/courses/separation';

export function CourseSeparationLab() {
  const [mixture, setMixture] = useState<MixtureId>('sand_water');
  const [method, setMethod] = useState<SeparationMethod>('filtration');

  const result = simulateSeparation(mixture, method);
  const currentMix = MIXTURES.find((m) => m.id === mixture)!;
  const currentMethod = SEPARATION_METHODS.find((m) => m.id === method)!;

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-black text-[var(--ink)]">Lab Hóa học: Tách hỗn hợp</h2>
          <p className="text-xs text-[var(--muted)]">
            Chọn 1 hỗn hợp và 1 phương pháp tách chất để kiểm chứng nguyên lý vật lý – hóa học.
          </p>
        </div>
        <span
          className={`rounded-full border px-3 py-1 text-xs font-extrabold ${
            result.success
              ? 'border-[var(--ok)] bg-[var(--ok-soft)] text-[var(--ok)]'
              : 'border-[var(--amber)] bg-[var(--amber-soft)] text-[var(--amber)]'
          }`}
        >
          {result.success ? `Tách thành công (${result.efficiencyPct}%)` : `Chưa tách được (${result.efficiencyPct}%)`}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="space-y-2">
          <div className="font-extrabold text-[var(--ink)]">1. Chọn hỗn hợp cần tách</div>
          <div className="grid grid-cols-2 gap-2">
            {MIXTURES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMixture(m.id)}
                className={`rounded-xl border p-2.5 text-left cursor-pointer transition ${
                  mixture === m.id
                    ? 'border-[var(--primary)] bg-[var(--primary-soft)] font-extrabold text-[var(--primary)]'
                    : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-soft)] hover:border-[var(--primary)]'
                }`}
              >
                <div>{m.nameVi}</div>
                <div className="text-[10px] font-normal text-[var(--muted)]" lang="en">{m.nameEn}</div>
              </button>
            ))}
          </div>
          <p className="text-[11px] text-[var(--muted)]">{currentMix.descriptionVi}</p>
        </div>

        <div className="space-y-2">
          <div className="font-extrabold text-[var(--ink)]">2. Chọn phương pháp tách</div>
          <div className="grid grid-cols-2 gap-2">
            {SEPARATION_METHODS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setMethod(s.id)}
                className={`rounded-xl border p-2.5 text-left cursor-pointer transition ${
                  method === s.id
                    ? 'border-[var(--cyan)] bg-[var(--cyan-soft)] font-extrabold text-[var(--cyan)]'
                    : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-soft)] hover:border-[var(--cyan)]'
                }`}
              >
                <div>{s.nameVi}</div>
                <div className="text-[10px] font-normal text-[var(--muted)]">{s.shortVi}</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Live SVG Experiment Illustration */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 flex justify-center">
        <svg viewBox="0 0 380 155" className="w-full max-w-md h-auto" role="img" aria-label="Mô phỏng tách hỗn hợp hóa học">
          <rect x="20" y="25" width="90" height="90" rx="8" fill="#e2e8f0" stroke="#334155" strokeWidth="2.5" />
          <text x="65" y="133" textAnchor="middle" fontSize="10" fontWeight="700" fill="#334155">
            {currentMix.nameVi}
          </text>
          {mixture === 'sand_water' && (
            <>
              <rect x="23" y="55" width="84" height="57" fill="#bae6fd" />
              <rect x="23" y="96" width="84" height="16" fill="#d97706" opacity="0.85" />
            </>
          )}
          {mixture === 'salt_water' && <rect x="23" y="55" width="84" height="57" fill="#7dd3fc" opacity="0.85" />}
          {mixture === 'iron_sand' && (
            <>
              <rect x="23" y="75" width="84" height="37" fill="#f59e0b" opacity="0.65" />
              <circle cx="42" cy="86" r="3" fill="#1e293b" />
              <circle cx="65" cy="98" r="3" fill="#1e293b" />
              <circle cx="88" cy="84" r="3" fill="#1e293b" />
              <circle cx="52" cy="102" r="3" fill="#1e293b" />
            </>
          )}
          {mixture === 'oil_water' && (
            <>
              <rect x="23" y="50" width="84" height="24" fill="#facc15" opacity="0.9" />
              <rect x="23" y="74" width="84" height="38" fill="#38bdf8" opacity="0.85" />
            </>
          )}

          {/* Arrow + Method badge */}
          <line x1="122" y1="70" x2="178" y2="70" stroke="#0f172a" strokeWidth="2.5" markerEnd="url(#sepArrow)" />
          <defs>
            <marker id="sepArrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <polygon points="0,0 8,4 0,8" fill="#0f172a" />
            </marker>
          </defs>
          <rect x="122" y="42" width="58" height="20" rx="6" fill={result.success ? '#16a34a' : '#d97706'} />
          <text x="151" y="55" textAnchor="middle" fontSize="8" fontWeight="800" fill="#fff">
            {currentMethod.nameEn.split(' ')[0]}
          </text>

          {/* Output Apparatus */}
          <rect x="192" y="20" width="168" height="100" rx="10" fill={result.success ? '#f0fdf4' : '#fffbeb'} stroke={result.success ? '#16a34a' : '#d97706'} strokeWidth="2" />
          <text x="276" y="44" textAnchor="middle" fontSize="11" fontWeight="800" fill={result.success ? '#15803d' : '#b45309'}>
            {result.success ? '✓ HIỆU QUẢ ' + result.efficiencyPct + '%' : '⚠ CHƯA ĐẠT ' + result.efficiencyPct + '%'}
          </text>
          <text x="276" y="68" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1e293b">
            Phần giữ: {result.residueLabel.slice(0, 32)}
          </text>
          <text x="276" y="88" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#334155">
            Phần qua: {result.filtrateLabel.slice(0, 32)}
          </text>
          <text x="276" y="133" textAnchor="middle" fontSize="10" fontWeight="700" fill="#334155">
            {currentMethod.nameVi}
          </text>
        </svg>
      </div>

      <div className="rounded-xl bg-[var(--bg-soft)] p-3.5 text-xs space-y-1">
        <div className="font-bold text-[var(--ink)]">{result.explanationVi}</div>
        <div className="italic text-[var(--muted)]" lang="en">Principle: {result.principleEn}</div>
      </div>
    </div>
  );
}
