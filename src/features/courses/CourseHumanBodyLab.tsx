import { useState } from 'react';
import { Activity, Heart, Wind } from 'lucide-react';
import { ACTIVITY_OPTIONS, simulateCardioResp, type ActivityLevel } from '../../domain/courses/humanBody';

export function CourseHumanBodyLab() {
  const [activity, setActivity] = useState<ActivityLevel>('rest');
  const res = simulateCardioResp(activity);

  const tone =
    activity === 'sprint'
      ? 'border-[var(--bad)] bg-[var(--bad-soft)] text-[var(--bad)]'
      : activity === 'run'
        ? 'border-[var(--amber)] bg-[var(--amber-soft)] text-[var(--amber)]'
        : 'border-[var(--ok)] bg-[var(--ok-soft)] text-[var(--ok)]';

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-black text-[var(--ink)]">Lab Sinh học: Tim &amp; Phổi Phối hợp</h2>
          <p className="text-xs text-[var(--muted)]">Chọn mức độ vận động để thấy nhịp tim, nhịp thở và lưu lượng máu tăng đồng bộ.</p>
        </div>
        <span className={`rounded-full border px-3 py-1 text-xs font-extrabold ${tone}`}>{res.labelVi}</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
        {ACTIVITY_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => setActivity(opt.id)}
            className={`rounded-xl border p-2.5 text-center font-bold cursor-pointer transition ${
              activity === opt.id ? 'border-[var(--primary)] bg-[var(--primary)] text-white shadow-xs' : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-soft)] hover:border-[var(--primary)]'
            }`}
          >
            <div>{opt.labelVi}</div>
            <div className={`text-[10px] font-normal ${activity === opt.id ? 'text-blue-100' : 'text-[var(--muted)]'}`}>{opt.labelEn}</div>
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 flex justify-center">
        <svg viewBox="0 0 380 140" className="w-full max-w-md h-auto" role="img" aria-label="Vòng tuần hoàn tim phổi và tế bào cơ">
          {/* Lungs */}
          <rect x="18" y="34" width="90" height="72" rx="14" fill="#bae6fd" stroke="#0284c7" strokeWidth="2.5" />
          <text x="63" y="64" textAnchor="middle" fontSize="11" fontWeight="800" fill="#0369a1">PHỔI</text>
          <text x="63" y="82" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#075985">{res.breathsPerMin} thở/phút</text>

          {/* Heart */}
          <rect x="145" y="34" width="90" height="72" rx="14" fill="#fecaca" stroke="#dc2626" strokeWidth="2.5" />
          <text x="190" y="64" textAnchor="middle" fontSize="11" fontWeight="800" fill="#991b1b">TIM</text>
          <text x="190" y="82" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#7f1d1d">{res.heartRateBpm} BPM</text>

          {/* Muscles */}
          <rect x="272" y="34" width="90" height="72" rx="14" fill="#bbf7d0" stroke="#15803d" strokeWidth="2.5" />
          <text x="317" y="64" textAnchor="middle" fontSize="11" fontWeight="800" fill="#14532d">CƠ BẮP</text>
          <text x="317" y="82" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#166534">O₂ {res.oxygenDemandPct}%</text>

          {/* Oxygenated arteries (red) */}
          <line x1="108" y1="54" x2="145" y2="54" stroke="#dc2626" strokeWidth={2 + res.bloodFlowLpm * 0.14} />
          <line x1="235" y1="54" x2="272" y2="54" stroke="#dc2626" strokeWidth={2 + res.bloodFlowLpm * 0.14} />
          <text x="190" y="24" textAnchor="middle" fontSize="9" fontWeight="700" fill="#dc2626">→ Máu giàu O₂: Phổi → Tim → Cơ bắp ({res.bloodFlowLpm.toFixed(1)} L/phút)</text>

          {/* Deoxygenated veins (blue) */}
          <line x1="272" y1="86" x2="235" y2="86" stroke="#2563eb" strokeWidth={2 + res.bloodFlowLpm * 0.12} />
          <line x1="145" y1="86" x2="108" y2="86" stroke="#2563eb" strokeWidth={2 + res.bloodFlowLpm * 0.12} />
          <text x="190" y="126" textAnchor="middle" fontSize="9" fontWeight="700" fill="#2563eb">← Máu giàu CO₂: Cơ bắp → Tim → Phổi</text>
        </svg>
      </div>
      <p className="text-[11px] text-[var(--muted)]">
        Máu giàu O₂ đi qua tĩnh mạch phổi về tim rồi theo động mạch chủ tới cơ bắp; máu giàu CO₂ về tim rồi theo động mạch phổi lên phổi.
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center text-xs">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5">
          <div className="inline-flex items-center gap-1 text-[10px] font-bold text-[var(--muted)]"><Heart size={11} className="text-red-500" /> NHỊP TIM</div>
          <div className="text-base font-black text-red-600">{res.heartRateBpm} BPM</div>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5">
          <div className="inline-flex items-center gap-1 text-[10px] font-bold text-[var(--muted)]"><Wind size={11} className="text-blue-500" /> NHỊP THỞ</div>
          <div className="text-base font-black text-blue-600">{res.breathsPerMin} lần/phút</div>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5">
          <div className="inline-flex items-center gap-1 text-[10px] font-bold text-[var(--muted)]"><Activity size={11} className="text-emerald-600" /> LƯU LƯỢNG</div>
          <div className="text-base font-black text-emerald-600">{res.bloodFlowLpm.toFixed(1)} L/phút</div>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5">
          <div className="text-[10px] font-bold text-[var(--muted)]">NHU CẦU O₂</div>
          <div className="text-base font-black text-amber-600">{res.oxygenDemandPct}%</div>
        </div>
      </div>

      <p className="rounded-xl bg-[var(--bg-soft)] p-3 text-xs text-[var(--ink-soft)]">
        <strong>Kết luận khoa học:</strong> {res.explanationVi}
      </p>
    </div>
  );
}
