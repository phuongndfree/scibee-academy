import { useEffect, useRef, useState } from 'react';
import { Check, Download, Plus, Trash2, Upload } from 'lucide-react';
import { canTransitionQaStatus, type QaStatus, type StaffRole } from '../../domain/admin';
import { QuestionSchema } from '../../domain/schemas';
import { readImport, templateCsv } from '../../domain/questionsCsv';
import {
  deleteAdminQuestion,
  deleteGlossaryTerm,
  downloadCsvFile,
  fetchAdminGlossary,
  fetchAdminQuestions,
  updateQuestionQaStatus,
  upsertAdminQuestion,
  upsertGlossaryTerm,
  type GlossaryRow,
  type QuestionRow,
} from '../../lib/adminService';

interface AdminCmsTabProps {
  role: StaffRole;
  userId?: string;
  initialSearch?: string;
  onToast: (msg: string) => void;
}

const QA_BADGE: Record<string, string> = {
  draft: 'bg-slate-200 text-slate-700',
  teacher_reviewed: 'bg-amber-500/20 text-amber-800',
  approved: 'bg-emerald-500/20 text-emerald-800',
};

export function AdminCmsTab({ role, userId, initialSearch = '', onToast }: AdminCmsTabProps) {
  const [sub, setSub] = useState<'questions' | 'glossary'>('questions');
  const [questions, setQuestions] = useState<QuestionRow[]>([]);
  const [glossary, setGlossary] = useState<GlossaryRow[]>([]);
  const [strandFilter, setStrandFilter] = useState('all');
  const [qaFilter, setQaFilter] = useState('all');
  const [search, setSearch] = useState(initialSearch);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkJson, setBulkJson] = useState('');
  const [gTerm, setGTerm] = useState({ term: '', ipa: '', vi: '', strand: 'physics', explain_vi: '', example_vi: '' });
  const fileRef = useRef<HTMLInputElement | null>(null);

  async function handleCsvFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = readImport(text);
      let count = 0;
      if (parsed.kind === 'glossary') {
        for (const row of parsed.rows) {
          const res = await upsertGlossaryTerm(row);
          if (res.error) return onToast(`Lỗi nhập từ "${row.term}": ${res.error}`);
          count += 1;
        }
        onToast(`✓ Đã nhập ${count} thuật ngữ từ CSV.`);
      } else {
        for (const q of parsed.rows) {
          const res = await upsertAdminQuestion({
            id: q.id,
            skill_node_id: q.skill_node_id,
            grade: q.grade,
            strand: q.strand,
            level: q.level,
            curriculum_tags: q.curriculum_tags,
            stem_en: q.stem_en,
            stem_vi: q.stem_vi,
            options_json: q.options_json,
            correct_key: q.correct_key,
            distractors_json: q.distractors_json,
            vocab_keys: q.vocab_keys,
            socratic_json: q.socratic_json,
            svg_markup: q.svg_markup,
            lab_id: q.lab_id,
            audit_source: q.audit_source,
            qa_status: 'draft',
          });
          if (res.error) return onToast(`Lỗi nhập câu "${q.id}": ${res.error}`);
          count += 1;
        }
        onToast(`✓ Đã nhập ${count} câu hỏi từ CSV (trạng thái draft chờ QA).`);
      }
      void loadAll();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Không đọc được file CSV.');
    }
  }

  async function loadAll() {
    const [qs, gl] = await Promise.all([fetchAdminQuestions(), fetchAdminGlossary()]);
    setQuestions(qs);
    setGlossary(gl);
  }

  useEffect(() => {
    void loadAll();
  }, []);

  useEffect(() => {
    if (initialSearch) setSearch(initialSearch);
  }, [initialSearch]);

  const filteredQs = questions.filter((q) => {
    if (strandFilter !== 'all' && q.strand !== strandFilter) return false;
    if (qaFilter !== 'all' && q.qa_status !== qaFilter) return false;
    const s = search.trim().toLowerCase();
    if (!s) return true;
    return q.id.toLowerCase().includes(s) || q.stem_en.toLowerCase().includes(s) || q.stem_vi.toLowerCase().includes(s);
  });

  async function handleQaChange(q: QuestionRow, next: QaStatus) {
    if (!canTransitionQaStatus(role, next)) {
      onToast('Chỉ Admin mới có quyền ký phát hành (approved).');
      return;
    }
    const res = await updateQuestionQaStatus(q.id, next, userId);
    if (res.error) return onToast(`Lỗi cập nhật QA: ${res.error}`);
    onToast(`Câu ${q.id} → ${next}`);
    void loadAll();
  }

  async function handleDeleteQ(id: string) {
    if (!window.confirm(`Xóa câu hỏi ${id}?`)) return;
    const res = await deleteAdminQuestion(id);
    if (res.error) return onToast(`Lỗi xóa câu hỏi: ${res.error}`);
    onToast(`Đã xóa câu ${id}`);
    void loadAll();
  }

  async function handleBulkImport() {
    try {
      const parsed = JSON.parse(bulkJson);
      const list = Array.isArray(parsed) ? parsed : [parsed];
      let imported = 0;
      for (const item of list) {
        const checked = QuestionSchema.safeParse(item);
        if (!checked.success) {
          onToast(`Câu lỗi schema: ${checked.error.issues[0]?.message}`);
          return;
        }
        const q = checked.data;
        const res = await upsertAdminQuestion({
          id: q.id,
          skill_node_id: q.skillNode,
          grade: 4,
          strand: q.strandKey,
          level: q.level,
          curriculum_tags: q.tags,
          stem_en: q.enHtml,
          stem_vi: q.viText,
          options_json: q.options,
          correct_key: q.correct,
          distractors_json: q.distractors,
          vocab_keys: q.vocabKeys,
          socratic_json: q.socratic,
          svg_markup: q.svg,
          lab_id: q.labTarget ?? null,
          audit_source: q.audit,
          qa_status: 'draft',
        });
        if (res.error) {
          onToast(`Lỗi lưu ${q.id}: ${res.error}`);
          return;
        }
        imported += 1;
      }
      onToast(`✓ Đã import ${imported} câu (trạng thái draft để duyệt QA).`);
      setBulkJson('');
      setBulkOpen(false);
      void loadAll();
    } catch {
      onToast('JSON không hợp lệ. Vui lòng kiểm tra cú pháp.');
    }
  }

  async function handleSaveGlossary(e: React.FormEvent) {
    e.preventDefault();
    if (!gTerm.term.trim() || !gTerm.vi.trim()) return;
    const res = await upsertGlossaryTerm(gTerm);
    if (res.error) return onToast(`Lỗi lưu thuật ngữ: ${res.error}`);
    onToast(`Đã lưu từ "${gTerm.term}".`);
    setGTerm({ term: '', ipa: '', vi: '', strand: 'physics', explain_vi: '', example_vi: '' });
    void loadAll();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
        <div className="flex gap-2">
          <button type="button" onClick={() => setSub('questions')} className={`rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${sub === 'questions' ? 'bg-[var(--primary)] text-white' : 'bg-[var(--bg)] text-[var(--muted)]'}`}>
            Câu hỏi ({questions.length})
          </button>
          <button type="button" onClick={() => setSub('glossary')} className={`rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${sub === 'glossary' ? 'bg-[var(--primary)] text-white' : 'bg-[var(--bg)] text-[var(--muted)]'}`}>
            Từ điển ({glossary.length})
          </button>
        </div>

        {sub === 'questions' && (
          <div className="flex flex-wrap gap-2">
            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Tìm mã / nội dung..." className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-1.5 text-xs outline-none" />
            <select value={strandFilter} onChange={(e) => setStrandFilter(e.target.value)} className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-1.5 text-xs">
              <option value="all">Tất cả mảng</option>
              <option value="physics">Vật lý</option>
              <option value="biology">Sinh học</option>
              <option value="chemistry">Hóa học</option>
              <option value="earth">Trái đất</option>
              <option value="space">Thiên văn</option>
            </select>
            <select value={qaFilter} onChange={(e) => setQaFilter(e.target.value)} className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-1.5 text-xs">
              <option value="all">Mọi trạng thái QA</option>
              <option value="draft">draft</option>
              <option value="teacher_reviewed">teacher_reviewed</option>
              <option value="approved">approved</option>
            </select>
            <button type="button" onClick={() => setBulkOpen((v) => !v)} className="inline-flex items-center gap-1 rounded-lg bg-[var(--primary)] px-3 py-1.5 text-xs font-bold text-white cursor-pointer">
              <Upload size={13} /> Import JSON
            </button>
            <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1 rounded-lg border border-[var(--primary)] bg-[var(--primary-soft)] px-3 py-1.5 text-xs font-bold text-[var(--primary)] cursor-pointer">
              <Upload size={13} /> Import CSV
            </button>
            <button type="button" onClick={() => downloadCsvFile('scibee-questions-template.csv', templateCsv('questions'))} className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-xs font-bold cursor-pointer">
              <Download size={12} /> Mẫu CSV câu hỏi
            </button>
            <button type="button" onClick={() => downloadCsvFile('scibee-glossary-template.csv', templateCsv('glossary'))} className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-xs font-bold cursor-pointer">
              <Download size={12} /> Mẫu CSV từ điển
            </button>
            <input ref={fileRef} type="file" accept=".csv,text/csv" className="hidden" onChange={(e) => void handleCsvFile(e)} />
          </div>
        )}
      </div>

      {sub === 'questions' && bulkOpen && (
        <div className="rounded-2xl border border-[var(--primary)] bg-[var(--card)] p-4 space-y-2">
          <div className="text-xs font-bold">Dán mảng JSON câu hỏi (sẽ được kiểm duyệt bằng `QuestionSchema` của Zod trước khi lưu `draft`):</div>
          <textarea rows={5} value={bulkJson} onChange={(e) => setBulkJson(e.target.value)} className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] p-2 font-mono text-[11px]" placeholder='[{"id":"PHY-NEW-1",...}]' />
          <div className="flex gap-2">
            <button type="button" onClick={handleBulkImport} className="rounded-lg bg-[var(--primary)] px-3 py-1.5 text-xs font-bold text-white cursor-pointer">Kiểm tra & Import</button>
            <button type="button" onClick={() => setBulkOpen(false)} className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-bold cursor-pointer">Đóng</button>
          </div>
        </div>
      )}

      {sub === 'questions' ? (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 space-y-2">
          {filteredQs.map((q) => (
            <div key={q.id} className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-xs">
              <div className="space-y-1 flex-1 min-w-[240px]">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-mono font-black text-[var(--ink)]">{q.id}</span>
                  <span className="rounded bg-blue-500/10 px-1.5 py-0.5 text-[10px] font-bold text-blue-700">{q.strand}</span>
                  <span className="rounded bg-slate-500/10 px-1.5 py-0.5 text-[10px] font-bold">{q.level}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${QA_BADGE[q.qa_status] || ''}`}>{q.qa_status}</span>
                </div>
                <div className="text-[var(--ink-soft)] line-clamp-2">{q.stem_vi}</div>
                <div className="text-[10px] text-[var(--muted)]">Đáp án: <strong>{q.correct_key}</strong> · Nguồn: {q.audit_source}</div>
              </div>
              <div className="flex flex-wrap items-center gap-1">
                <button type="button" onClick={() => handleQaChange(q, 'draft')} className="rounded border border-[var(--border)] bg-[var(--card)] px-2 py-1 text-[10px] font-bold cursor-pointer">draft</button>
                <button type="button" onClick={() => handleQaChange(q, 'teacher_reviewed')} className="rounded bg-amber-500/20 px-2 py-1 text-[10px] font-bold text-amber-800 cursor-pointer">GV duyệt</button>
                <button
                  type="button"
                  disabled={!canTransitionQaStatus(role, 'approved')}
                  onClick={() => handleQaChange(q, 'approved')}
                  title={canTransitionQaStatus(role, 'approved') ? 'Ký phát hành câu hỏi' : 'Chỉ Admin mới được ký phát hành'}
                  className="inline-flex items-center gap-0.5 rounded bg-emerald-600 px-2 py-1 text-[10px] font-bold text-white cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Check size={11} /> Phát hành
                </button>
                {role === 'admin' && (
                  <button type="button" onClick={() => handleDeleteQ(q.id)} className="rounded p-1 text-red-600 hover:bg-red-500/10 cursor-pointer" title="Xóa câu hỏi">
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          <form onSubmit={handleSaveGlossary} className="grid grid-cols-1 sm:grid-cols-3 gap-2 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 text-xs">
            <input required placeholder="Thuật ngữ EN (vd: refraction)" value={gTerm.term} onChange={(e) => setGTerm({ ...gTerm, term: e.target.value })} className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-1.5" />
            <input placeholder="IPA (vd: /rɪˈfræk.ʃən/)" value={gTerm.ipa} onChange={(e) => setGTerm({ ...gTerm, ipa: e.target.value })} className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-1.5" />
            <input required placeholder="Nghĩa tiếng Việt" value={gTerm.vi} onChange={(e) => setGTerm({ ...gTerm, vi: e.target.value })} className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-1.5" />
            <input required placeholder="Giải thích ngắn" value={gTerm.explain_vi} onChange={(e) => setGTerm({ ...gTerm, explain_vi: e.target.value })} className="sm:col-span-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-1.5" />
            <button type="submit" className="inline-flex items-center justify-center gap-1 rounded-lg bg-[var(--primary)] px-3 py-1.5 font-bold text-white cursor-pointer">
              <Plus size={13} /> Lưu thuật ngữ
            </button>
          </form>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
            {glossary.map((g) => (
              <div key={g.term} className="flex items-start justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5">
                <div>
                  <div className="font-bold text-[var(--ink)]">{g.term} <span className="font-normal text-[var(--muted)]">{g.ipa}</span></div>
                  <div className="text-[var(--primary)] font-semibold">{g.vi}</div>
                </div>
                {role === 'admin' && (
                  <button type="button" onClick={async () => { await deleteGlossaryTerm(g.term); void loadAll(); }} className="p-1 text-red-600 cursor-pointer"><Trash2 size={12} /></button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
