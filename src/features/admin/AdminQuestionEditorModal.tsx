import { useState } from 'react';
import { Save, X } from 'lucide-react';
import { canTransitionQaStatus, type QaStatus, type StaffRole } from '../../domain/admin';
import {
  MISSING_REASON_META,
  normalizeMissingReason,
  normalizeOrigin,
  normalizeUsageType,
  parseAiVerifierReport,
  type MissingReason,
} from '../../domain/qaAudit';
import type { QuestionRow } from '../../lib/adminService';
import type { Json } from '../../lib/database.generated';

interface AdminQuestionEditorModalProps {
  question: QuestionRow;
  role: StaffRole;
  userId?: string;
  onSave: (patch: Partial<QuestionRow> & { id: string }) => Promise<void>;
  onClose: () => void;
}

const KEYS = ['A', 'B', 'C', 'D'] as const;

export function AdminQuestionEditorModal({
  question: q,
  role,
  userId,
  onSave,
  onClose,
}: AdminQuestionEditorModalProps) {
  const initialOpts = Array.isArray(q.options_json)
    ? (q.options_json as { key: string; en: string; vi: string }[])
    : [];
  const initialDist =
    q.distractors_json && typeof q.distractors_json === 'object' && !Array.isArray(q.distractors_json)
      ? (q.distractors_json as Record<string, string>)
      : {};
  const initialVerifier = parseAiVerifierReport(q.ai_verifier_json);

  const [origin, setOrigin] = useState(normalizeOrigin(q.question_origin));
  const [usageType, setUsageType] = useState(normalizeUsageType(q.usage_type));
  const [sourceFile, setSourceFile] = useState(q.source_file || '');
  const [examSlot, setExamSlot] = useState<string>(typeof q.exam_slot === 'number' ? String(q.exam_slot) : '');
  const [missingReason, setMissingReason] = useState<MissingReason | ''>(normalizeMissingReason(q.missing_reason) ?? '');
  const [replacesRef, setReplacesRef] = useState(q.replaces_ref || '');
  const [grade, setGrade] = useState(q.grade);
  const [strand, setStrand] = useState(q.strand);
  const [level, setLevel] = useState(q.level);
  const [tagsText, setTagsText] = useState((q.curriculum_tags || []).join(', '));
  const [auditSource, setAuditSource] = useState(q.audit_source || '');
  const [stemEn, setStemEn] = useState(q.stem_en || '');
  const [stemVi, setStemVi] = useState(q.stem_vi || '');
  const [correctKey, setCorrectKey] = useState<'A' | 'B' | 'C' | 'D'>(
    (['A', 'B', 'C', 'D'].includes(q.correct_key) ? q.correct_key : 'A') as 'A' | 'B' | 'C' | 'D'
  );
  const [opts, setOpts] = useState(() =>
    KEYS.map((k) => {
      const found = initialOpts.find((o) => o.key === k);
      return { key: k, en: found?.en || '', vi: found?.vi || '' };
    })
  );
  const [distractors, setDistractors] = useState<Record<'A' | 'B' | 'C' | 'D', string>>({
    A: initialDist.A || '',
    B: initialDist.B || '',
    C: initialDist.C || '',
    D: initialDist.D || '',
  });
  const [vocabText, setVocabText] = useState((q.vocab_keys || []).join(', '));
  const [qaNote, setQaNote] = useState(q.qa_note || '');
  const [verifierStatus, setVerifierStatus] = useState<'none' | 'pass' | 'risk'>(() => {
    if (!initialVerifier) return 'none';
    return initialVerifier.verified && !initialVerifier.secondCorrectRisk ? 'pass' : 'risk';
  });
  const [verifierNote, setVerifierNote] = useState(initialVerifier?.notes?.join('\n') || '');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const nextQaStatus: QaStatus =
      q.qa_status === 'approved' && !canTransitionQaStatus(role, 'approved')
        ? 'teacher_reviewed'
        : (q.qa_status as QaStatus);

    const verifierJson: Json | null =
      verifierStatus === 'none'
        ? null
        : {
            verified: verifierStatus === 'pass',
            secondCorrectRisk: verifierStatus === 'risk',
            checkedAt: new Date().toISOString(),
            notes: verifierNote
              .split('\n')
              .map((line) => line.trim())
              .filter(Boolean),
          };

    const parsedSlot = examSlot.trim() === '' ? null : Number(examSlot);
    await onSave({
      id: q.id,
      question_origin: origin,
      usage_type: usageType,
      source_file: sourceFile.trim(),
      exam_slot: parsedSlot && Number.isInteger(parsedSlot) && parsedSlot >= 1 && parsedSlot <= 100 ? parsedSlot : null,
      missing_reason: origin === 'reconstructed' ? (missingReason || null) : null,
      replaces_ref: origin === 'reconstructed' ? replacesRef.trim() : '',
      grade,
      strand,
      level,
      curriculum_tags: tagsText.split(',').map((t) => t.trim()).filter(Boolean),
      audit_source: auditSource.trim(),
      stem_en: stemEn.trim(),
      stem_vi: stemVi.trim(),
      options_json: opts as unknown as NonNullable<Json>,
      correct_key: correctKey,
      distractors_json: distractors as unknown as NonNullable<Json>,
      vocab_keys: vocabText.split(',').map((v) => v.trim()).filter(Boolean),
      qa_note: qaNote.trim(),
      ai_verifier_json: verifierJson,
      qa_status: nextQaStatus,
      approved_by: nextQaStatus === 'approved' ? (q.approved_by ?? userId ?? null) : null,
    });
    setSaving(false);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 sm:p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-2xl text-xs"
      >
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[var(--border)] px-5 py-3.5">
          <div>
            <h3 className="text-base font-black text-[var(--ink)]">Sửa nhanh câu hỏi: <span className="font-mono">{q.id}</span></h3>
            <p className="text-[11px] text-[var(--muted)]">Sửa trực tiếp lỗi OCR, đáp án đúng, từ chuyên ngành hoặc ghi chú GV.</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg border border-[var(--border)] p-1.5 cursor-pointer" aria-label="Đóng">
            <X size={16} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <label className="space-y-1 font-bold">
            Luồng nguồn gốc
            <select value={origin} onChange={(e) => setOrigin(e.target.value as typeof origin)} className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2 py-1.5 font-normal">
              <option value="past_paper">Đề thi thật (Past Paper)</option>
              <option value="reconstructed">Phục dựng theo khung đề</option>
              <option value="practice_variant">Luyện tập tự sinh</option>
              <option value="original">Biên soạn gốc</option>
            </select>
          </label>
          <label className="space-y-1 font-bold">
            Mục đích sử dụng
            <select value={usageType} onChange={(e) => setUsageType(e.target.value as typeof usageType)} className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2 py-1.5 font-normal">
              <option value="exam">Phần Thi</option>
              <option value="practice">Phần Luyện tập</option>
              <option value="both">Thi &amp; Luyện</option>
            </select>
          </label>
          <label className="space-y-1 font-bold">
            Khối lớp / Mức
            <div className="flex gap-1">
              <input type="number" min={1} max={12} value={grade} onChange={(e) => setGrade(Number(e.target.value) || 4)} className="w-1/2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2 py-1.5 font-normal" />
              <select value={level} onChange={(e) => setLevel(e.target.value)} className="w-1/2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-1 py-1.5 font-normal">
                <option value="L1">L1</option>
                <option value="L2">L2</option>
                <option value="L3">L3</option>
              </select>
            </div>
          </label>
          <label className="space-y-1 font-bold">
            Trụ cột
            <select value={strand} onChange={(e) => setStrand(e.target.value)} className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2 py-1.5 font-normal">
              <option value="physics">Vật lý</option>
              <option value="biology">Sinh học</option>
              <option value="chemistry">Hóa học</option>
              <option value="earth">Trái đất</option>
              <option value="space">Thiên văn</option>
            </select>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <label className="space-y-1 font-bold">
            File nguồn (source_file)
            <input value={sourceFile} onChange={(e) => setSourceFile(e.target.value)} placeholder="vd: iksc_2025_p4.pdf" className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-1.5 font-mono font-normal" />
          </label>
          <label className="space-y-1 font-bold">
            Kỳ thi (phân cách dấu phẩy)
            <input value={tagsText} onChange={(e) => setTagsText(e.target.value)} placeholder="HKISO, IKSC, VANDA" className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-1.5 font-normal" />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <label className="space-y-1 font-bold">
            Vị trí câu trong bộ đề (#Q)
            <input type="number" min={1} max={100} value={examSlot} onChange={(e) => setExamSlot(e.target.value)} placeholder="1..100" className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-1.5 font-normal" />
          </label>
          {origin === 'reconstructed' && (
            <>
              <label className="space-y-1 font-bold text-amber-800 dark:text-amber-300">
                Lý do khuyết câu gốc *
                <select value={missingReason} onChange={(e) => setMissingReason(e.target.value as MissingReason | '')} className="w-full rounded-lg border border-amber-500/60 bg-amber-500/5 px-2 py-1.5 font-normal text-[var(--ink)]">
                  <option value="">-- Chọn lý do --</option>
                  {(Object.keys(MISSING_REASON_META) as MissingReason[]).map((k) => (
                    <option key={k} value={k}>{MISSING_REASON_META[k].label}</option>
                  ))}
                </select>
              </label>
              <label className="space-y-1 font-bold text-amber-800 dark:text-amber-300">
                Thay thế cho (replaces_ref) *
                <input value={replacesRef} onChange={(e) => setReplacesRef(e.target.value)} placeholder="vd: Q06 — thiếu hình minh họa" className="w-full rounded-lg border border-amber-500/60 bg-amber-500/5 px-2.5 py-1.5 font-normal text-[var(--ink)]" />
              </label>
            </>
          )}
        </div>

        <label className="block space-y-1 font-bold">
          Đề gốc tiếng Anh (stem_en) *
          <textarea required rows={3} value={stemEn} onChange={(e) => setStemEn(e.target.value)} className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] p-2.5 font-normal" />
        </label>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold">4 Đáp án A/B/C/D &amp; Giải thích</span>
            <label className="inline-flex items-center gap-1.5 font-bold text-emerald-700">
              Đáp án đúng:
              <select value={correctKey} onChange={(e) => setCorrectKey(e.target.value as 'A' | 'B' | 'C' | 'D')} className="rounded border border-emerald-500 bg-emerald-500/10 px-2 py-0.5 font-black">
                {KEYS.map((k) => <option key={k} value={k}>{k}</option>)}
              </select>
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {opts.map((opt, idx) => (
              <div key={opt.key} className={`rounded-xl border p-2.5 space-y-1.5 ${correctKey === opt.key ? 'border-emerald-500 bg-emerald-500/5' : 'border-[var(--border)] bg-[var(--bg)]'}`}>
                <div className="font-black">{opt.key}{correctKey === opt.key ? ' ✓ ĐÚNG' : ''}</div>
                <input
                  required
                  value={opt.en}
                  placeholder={`Đáp án ${opt.key} (EN)`}
                  onChange={(e) => setOpts((prev) => prev.map((item, i) => (i === idx ? { ...item, en: e.target.value } : item)))}
                  className="w-full rounded border border-[var(--border-strong)] bg-[var(--card)] px-2 py-1 font-normal"
                />
                <input
                  value={distractors[opt.key]}
                  placeholder={`Giải thích ${opt.key} (VI)`}
                  onChange={(e) => setDistractors((prev) => ({ ...prev, [opt.key]: e.target.value }))}
                  className="w-full rounded border border-[var(--border)] bg-[var(--card)] px-2 py-1 font-normal text-[11px]"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <label className="space-y-1 font-bold">
            Từ chuyên ngành cần highlight (vocab_keys)
            <input value={vocabText} onChange={(e) => setVocabText(e.target.value)} placeholder="photosynthesis, chlorophyll" className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-1.5 font-normal" />
          </label>
          <label className="space-y-1 font-bold">
            Nguồn tham chiếu (audit_source)
            <input value={auditSource} onChange={(e) => setAuditSource(e.target.value)} className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-1.5 font-normal" />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <label className="space-y-1 font-bold">
            Ghi chú giáo viên (qa_note)
            <textarea rows={2} value={qaNote} onChange={(e) => setQaNote(e.target.value)} placeholder="vd: Đáp án C mơ hồ, cần đổi..." className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] p-2 font-normal" />
          </label>
          <label className="space-y-1 font-bold">
            Kết quả AI Verifier (cho kho tự sinh)
            <select value={verifierStatus} onChange={(e) => setVerifierStatus(e.target.value as typeof verifierStatus)} className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2 py-1 font-normal mb-1">
              <option value="none">Chưa chạy kiểm định</option>
              <option value="pass">✓ Đạt (không có đáp án đúng thứ 2)</option>
              <option value="risk">⚠ Có nguy cơ đáp án đúng thứ 2</option>
            </select>
            <input value={verifierNote} onChange={(e) => setVerifierNote(e.target.value)} placeholder="Ghi chú ngắn từ AI Verifier..." className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-1 font-normal" />
          </label>
        </div>

        <label className="block space-y-1 font-bold text-[var(--muted)]">
          Bản dịch tiếng Việt tham khảo (tùy chọn)
          <input value={stemVi} onChange={(e) => setStemVi(e.target.value)} className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 font-normal" />
        </label>
        </div>

        <div className="flex shrink-0 justify-end gap-2 border-t border-[var(--border)] bg-[var(--card)] px-5 py-3">
          <button type="button" onClick={onClose} className="rounded-xl border border-[var(--border)] px-4 py-2 font-bold cursor-pointer">Hủy</button>
          <button type="submit" disabled={saving} className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--primary)] px-5 py-2 font-extrabold text-white cursor-pointer disabled:opacity-50">
            <Save size={14} /> {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
          </button>
        </div>
      </form>
    </div>
  );
}
