import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Download, Plus, Trash2, Upload } from 'lucide-react';
import type { GlossaryEntry } from '../../types';
import {
  canTransitionQaStatus,
  sortAdminQuestions,
  type AdminQuestionSortMode,
  type QaStatus,
  type StaffRole,
} from '../../domain/admin';
import { QuestionSchema } from '../../domain/schemas';
import { readImport, templateCsv } from '../../domain/questionsCsv';
import {
  auditQuestionForQa,
  buildAiVerifierPrompt,
  isFastTrackPublishable,
  normalizeOrigin,
  normalizeUsageType,
  ORIGIN_META,
  USAGE_LABELS,
  type QuestionOrigin,
  type QuestionUsageType,
} from '../../domain/qaAudit';
import {
  bulkUpdateQuestionQaStatus,
  deleteAdminQuestion,
  deleteGlossaryTerm,
  downloadCsvFile,
  fetchAdminExamSets,
  fetchAdminGlossary,
  fetchAdminQuestionsResult,
  fetchExamSetInventory,
  fetchSkillNodes,
  updateQuestionQaStatus,
  upsertAdminQuestion,
  upsertGlossaryTerm,
  type GlossaryRow,
  type QuestionRow,
} from '../../lib/adminService';
import type { ExamSetInventoryRow } from '../../domain/examSetInventory';
import { GlossaryModal } from '../../components/GlossaryModal';
import { AdminExamSetInventoryPanel } from './AdminExamSetInventoryPanel';
import { AdminQuestionReviewCard } from './AdminQuestionReviewCard';
import { AdminQuestionEditorModal } from './AdminQuestionEditorModal';

const PAGE_SIZE = 20;

interface AdminCmsTabProps {
  role: StaffRole;
  userId?: string;
  initialSearch?: string;
  initialExamSetId?: string;
  onToast: (msg: string) => void;
}

export function AdminCmsTab({ role, userId, initialSearch = '', initialExamSetId = 'all', onToast }: AdminCmsTabProps) {
  const [sub, setSub] = useState<'questions' | 'glossary'>('questions');
  const [questions, setQuestions] = useState<QuestionRow[]>([]);
  const [glossary, setGlossary] = useState<GlossaryRow[]>([]);
  const [skillTitles, setSkillTitles] = useState<Record<string, string>>({});
  const [examSetNames, setExamSetNames] = useState<Record<string, string>>({});
  const [inventoryRows, setInventoryRows] = useState<ExamSetInventoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [page, setPage] = useState(1);
  const [originTab, setOriginTab] = useState<'all' | QuestionOrigin>('all');
  const [examFilter, setExamFilter] = useState('all');
  const [examSetFilter, setExamSetFilter] = useState(initialExamSetId || 'all');
  const [gradeFilter, setGradeFilter] = useState('all');
  const [strandFilter, setStrandFilter] = useState('all');
  const [fileFilter, setFileFilter] = useState('all');
  const [usageFilter, setUsageFilter] = useState<'all' | QuestionUsageType>('all');
  const [qaFilter, setQaFilter] = useState('all');
  const [sortMode, setSortMode] = useState<AdminQuestionSortMode>('review_first');
  const [onlyFlagged, setOnlyFlagged] = useState(false);
  const [search, setSearch] = useState(initialSearch);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [importOrigin, setImportOrigin] = useState<QuestionOrigin>('past_paper');
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkJson, setBulkJson] = useState('');
  const [editingQuestion, setEditingQuestion] = useState<QuestionRow | null>(null);
  const [previewTerm, setPreviewTerm] = useState<string | null>(null);
  const [gTerm, setGTerm] = useState({ term: '', ipa: '', vi: '', strand: 'physics', explain_vi: '', example_vi: '' });
  const fileRef = useRef<HTMLInputElement | null>(null);
  const questionsListRef = useRef<HTMLDivElement | null>(null);

  async function loadAll() {
    setLoading(true);
    setLoadError('');
    const [qsRes, gl, nodes, sets, inv] = await Promise.all([
      fetchAdminQuestionsResult(),
      fetchAdminGlossary(),
      fetchSkillNodes(),
      fetchAdminExamSets(),
      fetchExamSetInventory(),
    ]);
    if (qsRes.error) {
      setLoadError(`Không tải được câu hỏi: ${qsRes.error}`);
    }
    setQuestions(qsRes.data);
    setGlossary(gl);
    setSkillTitles(Object.fromEntries(nodes.map((n) => [n.id, n.title_vi])));
    setExamSetNames(Object.fromEntries(sets.map((s) => [s.id, s.name])));
    setInventoryRows(inv);
    setLoading(false);
  }

  useEffect(() => {
    void loadAll();
  }, []);

  useEffect(() => {
    if (initialSearch) setSearch(initialSearch);
  }, [initialSearch]);

  useEffect(() => {
    if (initialExamSetId && initialExamSetId !== 'all') {
      setSub('questions');
      setExamSetFilter(initialExamSetId);
      setPage(1);
      window.setTimeout(() => {
        questionsListRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }
  }, [initialExamSetId]);

  useEffect(() => {
    setPage(1);
  }, [originTab, examFilter, examSetFilter, gradeFilter, strandFilter, fileFilter, usageFilter, qaFilter, sortMode, onlyFlagged, search]);

  const glossaryKeys = useMemo(() => glossary.map((g) => g.term), [glossary]);
  const glossaryMap = useMemo<Record<string, GlossaryEntry>>(
    () =>
      Object.fromEntries(
        glossary.map((g) => [g.term, { vi: g.vi, ipa: g.ipa, strand: g.strand, explain: g.explain_vi, example: g.example_vi }])
      ),
    [glossary]
  );

  const originCounts = useMemo(() => {
    const counts = { all: questions.length, past_paper: 0, reconstructed: 0, practice_variant: 0, original: 0 };
    for (const q of questions) counts[normalizeOrigin(q.question_origin)] += 1;
    return counts;
  }, [questions]);

  const examOptions = useMemo(() => Array.from(new Set(questions.flatMap((q) => q.curriculum_tags || []))).sort(), [questions]);
  const gradeOptions = useMemo(() => Array.from(new Set(questions.map((q) => q.grade))).sort((a, b) => a - b), [questions]);
  const fileOptions = useMemo(() => Array.from(new Set(questions.map((q) => q.source_file || '').filter(Boolean))).sort(), [questions]);

  const scopedQs = useMemo(() => {
    const s = search.trim().toLowerCase();
    return questions.filter((q) => {
      if (originTab !== 'all' && normalizeOrigin(q.question_origin) !== originTab) return false;
      if (examFilter !== 'all' && !(q.curriculum_tags || []).includes(examFilter)) return false;
      if (examSetFilter === 'unassigned' && q.exam_set_id) return false;
      if (examSetFilter !== 'all' && examSetFilter !== 'unassigned' && q.exam_set_id !== examSetFilter) return false;
      if (gradeFilter !== 'all' && String(q.grade) !== gradeFilter) return false;
      if (strandFilter !== 'all' && q.strand !== strandFilter) return false;
      if (fileFilter !== 'all' && (q.source_file || '') !== fileFilter) return false;
      if (usageFilter !== 'all' && normalizeUsageType(q.usage_type) !== usageFilter) return false;
      if (onlyFlagged && auditQuestionForQa(q, glossaryKeys).length === 0) return false;
      if (!s) return true;
      return (
        q.id.toLowerCase().includes(s) ||
        q.stem_en.toLowerCase().includes(s) ||
        (q.source_file || '').toLowerCase().includes(s) ||
        (q.replaces_ref || '').toLowerCase().includes(s) ||
        (q.vocab_keys || []).some((k) => k.toLowerCase().includes(s))
      );
    });
  }, [questions, originTab, examFilter, examSetFilter, gradeFilter, strandFilter, fileFilter, usageFilter, onlyFlagged, search, glossaryKeys]);

  const qaCounts = useMemo(() => {
    const counts = { all: scopedQs.length, draft: 0, teacher_reviewed: 0, approved: 0 };
    for (const q of scopedQs) {
      if (q.qa_status === 'draft') counts.draft += 1;
      else if (q.qa_status === 'teacher_reviewed') counts.teacher_reviewed += 1;
      else if (q.qa_status === 'approved') counts.approved += 1;
    }
    return counts;
  }, [scopedQs]);

  const filteredQs = useMemo(() => {
    const byQa = qaFilter === 'all' ? scopedQs : scopedQs.filter((q) => q.qa_status === qaFilter);
    return sortAdminQuestions(byQa, sortMode);
  }, [scopedQs, qaFilter, sortMode]);

  async function handleCsvFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const parsed = readImport(await file.text());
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
          const origin = q.question_origin ?? importOrigin;
          const usage =
            q.usage_type ??
            (origin === 'past_paper' || origin === 'reconstructed'
              ? 'exam'
              : origin === 'practice_variant'
                ? 'practice'
                : 'both');
          const res = await upsertAdminQuestion({
            id: q.id, skill_node_id: q.skill_node_id, grade: q.grade, strand: q.strand, level: q.level,
            curriculum_tags: q.curriculum_tags, stem_en: q.stem_en, stem_vi: q.stem_vi,
            options_json: q.options_json, correct_key: q.correct_key, distractors_json: q.distractors_json,
            vocab_keys: q.vocab_keys, socratic_json: q.socratic_json, svg_markup: q.svg_markup,
            lab_id: q.lab_id, audit_source: q.audit_source, qa_status: 'draft',
            question_origin: origin, usage_type: usage, source_file: q.source_file || file.name,
            exam_slot: q.exam_slot ?? null,
            missing_reason: q.missing_reason ?? null,
            replaces_ref: q.replaces_ref ?? '',
          });
          if (res.error) return onToast(`Lỗi nhập câu "${q.id}": ${res.error}`);
          count += 1;
        }
        onToast(`✓ Đã nhập ${count} câu (${ORIGIN_META[importOrigin].shortLabel}) từ ${file.name}.`);
      }
      void loadAll();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Không đọc được file CSV.');
    }
  }

  const totalPages = Math.max(1, Math.ceil(filteredQs.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const pageQs = filteredQs.slice(startIdx, startIdx + PAGE_SIZE);

  async function refreshInventoryQuietly() {
    const inv = await fetchExamSetInventory();
    setInventoryRows(inv);
  }

  async function handleQaChange(q: QuestionRow, next: QaStatus) {
    if (!canTransitionQaStatus(role, next)) return onToast('Chỉ Admin mới có quyền ký phát hành (approved).');
    const res = await updateQuestionQaStatus(q.id, next, userId);
    if (res.error) return onToast(`Lỗi cập nhật QA: ${res.error}`);
    setQuestions((prev) =>
      prev.map((item) =>
        item.id === q.id
          ? { ...item, qa_status: next, approved_by: next === 'approved' ? (userId ?? null) : null }
          : item
      )
    );
    onToast(`Câu ${q.id} → ${next}`);
    void refreshInventoryQuietly();
  }

  async function handleBulkStatus(next: QaStatus) {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    if (!canTransitionQaStatus(role, next)) return onToast('Chỉ Admin mới có quyền phát hành hàng loạt.');
    const res = await bulkUpdateQuestionQaStatus(ids, next, userId);
    if (res.error) return onToast(`Lỗi cập nhật hàng loạt: ${res.error}`);
    const idSet = new Set(ids);
    setQuestions((prev) =>
      prev.map((item) =>
        idSet.has(item.id)
          ? { ...item, qa_status: next, approved_by: next === 'approved' ? (userId ?? null) : null }
          : item
      )
    );
    onToast(`✓ Đã chuyển ${ids.length} câu sang "${next}".`);
    setSelectedIds(new Set());
    void refreshInventoryQuietly();
  }

  function handleSelectCurrentPage() {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      for (const q of pageQs) next.add(q.id);
      return next;
    });
    onToast(`Đã chọn ${pageQs.length} câu trên trang ${safePage}.`);
  }

  function handleSelectCleanFiltered() {
    const cleanIds = filteredQs.filter((q) => isFastTrackPublishable(q, auditQuestionForQa(q, glossaryKeys))).map((q) => q.id);
    setSelectedIds(new Set(cleanIds));
    onToast(`Đã chọn ${cleanIds.length} câu đạt điều kiện Fast-Track.`);
  }

  async function handleCopyVerifier(q: QuestionRow) {
    try {
      await navigator.clipboard.writeText(buildAiVerifierPrompt(q));
      onToast(`✓ Đã copy Prompt AI Verifier cho câu ${q.id}.`);
    } catch {
      onToast('Không thể copy tự động trên trình duyệt này.');
    }
  }

  async function handleSaveEditor(patch: Partial<QuestionRow> & { id: string }) {
    const base = editingQuestion;
    if (!base) return;
    const res = await upsertAdminQuestion({ ...base, ...patch });
    if (res.error) return onToast(`Lỗi lưu câu ${patch.id}: ${res.error}`);
    onToast(`✓ Đã lưu thay đổi cho câu ${patch.id}.`);
    setEditingQuestion(null);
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
        if (!checked.success) return onToast(`Câu lỗi schema: ${checked.error.issues[0]?.message}`);
        const q = checked.data;
        const res = await upsertAdminQuestion({
          id: q.id, skill_node_id: q.skillNode, grade: 4, strand: q.strandKey, level: q.level,
          curriculum_tags: q.tags, stem_en: q.enHtml, stem_vi: q.viText, options_json: q.options,
          correct_key: q.correct, distractors_json: q.distractors, vocab_keys: q.vocabKeys,
          socratic_json: q.socratic, svg_markup: q.svg, lab_id: q.labTarget ?? null,
          audit_source: q.audit, qa_status: 'draft', question_origin: importOrigin,
          usage_type:
            importOrigin === 'past_paper' || importOrigin === 'reconstructed'
              ? 'exam'
              : importOrigin === 'practice_variant'
                ? 'practice'
                : 'both',
          source_file: 'bulk_json_import',
        });
        if (res.error) return onToast(`Lỗi lưu ${q.id}: ${res.error}`);
        imported += 1;
      }
      onToast(`✓ Đã import ${imported} câu (${ORIGIN_META[importOrigin].shortLabel}).`);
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
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setSub('questions')} className={`rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${sub === 'questions' ? 'bg-[var(--primary)] text-white' : 'bg-[var(--bg)] text-[var(--muted)]'}`}>
              Trạm duyệt câu hỏi ({questions.length})
            </button>
            <button type="button" onClick={() => setSub('glossary')} className={`rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${sub === 'glossary' ? 'bg-[var(--primary)] text-white' : 'bg-[var(--bg)] text-[var(--muted)]'}`}>
              Từ điển chuyên ngành ({glossary.length})
            </button>
          </div>
          {sub === 'questions' && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <select value={importOrigin} onChange={(e) => setImportOrigin(e.target.value as QuestionOrigin)} className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2 py-1.5 font-bold" title="Chọn luồng nguồn gốc cho file CSV/JSON sắp nhập">
                <option value="past_paper">Luồng nhập: Đề thi thật</option>
                <option value="reconstructed">Luồng nhập: Phục dựng theo khung đề</option>
                <option value="practice_variant">Luồng nhập: Luyện tập tự sinh</option>
                <option value="original">Luồng nhập: Biên soạn gốc</option>
              </select>
              <button type="button" onClick={() => setBulkOpen((v) => !v)} className="inline-flex items-center gap-1 rounded-lg bg-[var(--primary)] px-3 py-1.5 font-bold text-white cursor-pointer"><Upload size={13} /> JSON</button>
              <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1 rounded-lg border border-[var(--primary)] bg-[var(--primary-soft)] px-3 py-1.5 font-bold text-[var(--primary)] cursor-pointer"><Upload size={13} /> CSV</button>
              <button type="button" onClick={() => downloadCsvFile('ANBEE Science-questions-template.csv', templateCsv('questions'))} className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-1.5 font-bold cursor-pointer"><Download size={12} /> Mẫu câu hỏi</button>
              <button type="button" onClick={() => downloadCsvFile('ANBEE Science-glossary-template.csv', templateCsv('glossary'))} className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-1.5 font-bold cursor-pointer"><Download size={12} /> Mẫu từ điển</button>
              <input ref={fileRef} type="file" accept=".csv,text/csv" className="hidden" onChange={(e) => void handleCsvFile(e)} />
            </div>
          )}
        </div>

        {sub === 'questions' && (
          <>
            <div className="rounded-lg border border-sky-500/30 bg-sky-500/10 px-3 py-1.5 text-[11px] text-sky-900 dark:text-sky-200">
              <strong>Quy trình nhanh:</strong> ① Chọn bộ đề hoặc lọc trạng thái (draft / approved) → ② Bấm &quot;Xem câu&quot; / &quot;Sửa nhanh&quot; → ③ Bấm &quot;Phát hành&quot; từng câu hoặc tick chọn để &quot;Phát hành cả lô&quot;.
            </div>

            <div className="flex flex-wrap gap-1.5 border-t border-[var(--border)] pt-3">
              {([['all', `Tất cả (${originCounts.all})`], ['past_paper', `📄 Đề thi thật (${originCounts.past_paper})`], ['reconstructed', `🧩 Phục dựng (${originCounts.reconstructed})`], ['practice_variant', `✨ Luyện tập tự sinh (${originCounts.practice_variant})`], ['original', `✍️ Biên soạn gốc (${originCounts.original})`]] as const).map(([key, label]) => (
                <button key={key} type="button" onClick={() => setOriginTab(key)} className={`rounded-full border px-3 py-1 text-xs font-bold cursor-pointer ${originTab === key ? 'border-[var(--primary)] bg-[var(--primary)] text-white' : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-soft)]'}`}>
                  {label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-xs">
              <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Tìm mã / đề EN / file / từ khóa..." className="col-span-2 sm:col-span-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-1.5 outline-none" />
              <select value={examFilter} onChange={(e) => setExamFilter(e.target.value)} className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2 py-1.5"><option value="all">Mọi kỳ thi</option>{examOptions.map((t) => <option key={t} value={t}>{t}</option>)}</select>
              <select value={gradeFilter} onChange={(e) => setGradeFilter(e.target.value)} className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2 py-1.5"><option value="all">Mọi lớp</option>{gradeOptions.map((g) => <option key={g} value={String(g)}>Lớp {g}</option>)}</select>
              <select value={strandFilter} onChange={(e) => setStrandFilter(e.target.value)} className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2 py-1.5"><option value="all">Mọi trụ cột</option><option value="physics">Vật lý</option><option value="biology">Sinh học</option><option value="chemistry">Hóa học</option><option value="earth">Trái đất</option><option value="space">Thiên văn</option></select>
              <select value={qaFilter} onChange={(e) => setQaFilter(e.target.value)} className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2 py-1.5"><option value="all">Mọi trạng thái</option><option value="draft">draft</option><option value="teacher_reviewed">teacher_reviewed</option><option value="approved">approved</option></select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-3">
                <select value={examSetFilter} onChange={(e) => setExamSetFilter(e.target.value)} className="max-w-xs rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-[11px] font-bold" aria-label="Lọc theo bộ đề cụ thể">
                  <option value="all">Mọi bộ đề ({inventoryRows.length})</option>
                  <option value="unassigned">Chưa gắn bộ đề (kho rời rạc)</option>
                  {inventoryRows.map((s) => (
                    <option key={s.id} value={s.id}>{s.name} ({s.total_questions}/{s.expected_question_count ?? '?'})</option>
                  ))}
                </select>
                <select value={fileFilter} onChange={(e) => setFileFilter(e.target.value)} className="max-w-xs rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-1 font-mono text-[11px]"><option value="all">Mọi file nguồn ({fileOptions.length})</option>{fileOptions.map((f) => <option key={f} value={f}>{f}</option>)}</select>
                <select value={usageFilter} onChange={(e) => setUsageFilter(e.target.value as 'all' | QuestionUsageType)} className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-[11px] font-bold" aria-label="Lọc theo mục đích sử dụng">
                  <option value="all">Mọi mục đích</option>
                  <option value="exam">{USAGE_LABELS.exam} (exam)</option>
                  <option value="practice">{USAGE_LABELS.practice} (practice)</option>
                  <option value="both">{USAGE_LABELS.both} (both)</option>
                </select>
                <label className="inline-flex items-center gap-1.5 font-bold text-amber-800 dark:text-amber-300 cursor-pointer"><input type="checkbox" checked={onlyFlagged} onChange={(e) => setOnlyFlagged(e.target.checked)} className="accent-amber-600" /> Chỉ câu có cảnh báo QA</label>
                <span className="text-[var(--muted)]">Hiển thị <strong>{filteredQs.length}</strong> câu</span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button type="button" onClick={handleSelectCurrentPage} disabled={pageQs.length === 0} className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-1 font-bold text-[var(--ink)] cursor-pointer disabled:opacity-40">Chọn cả trang ({pageQs.length})</button>
                <button type="button" onClick={handleSelectCleanFiltered} className="rounded-lg border border-[var(--primary)]/40 bg-[var(--primary-soft)] px-2.5 py-1 font-bold text-[var(--primary)] cursor-pointer">Chọn câu sạch Fast-Track</button>
                {selectedIds.size > 0 && (
                  <>
                    <button type="button" onClick={() => setSelectedIds(new Set())} className="rounded-lg border border-[var(--border)] px-2 py-1 font-bold cursor-pointer">Bỏ chọn</button>
                    <button type="button" onClick={() => void handleBulkStatus('teacher_reviewed')} className="rounded-lg bg-amber-500/20 px-2.5 py-1 font-bold text-amber-800 cursor-pointer">GV duyệt ({selectedIds.size})</button>
                    <button type="button" disabled={!canTransitionQaStatus(role, 'approved')} onClick={() => void handleBulkStatus('approved')} className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 font-bold text-white cursor-pointer disabled:opacity-40"><Check size={12} /> Phát hành cả lô ({selectedIds.size})</button>
                  </>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      {sub === 'questions' && loadError && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-red-500/50 bg-red-500/10 px-4 py-3 text-xs font-bold text-red-700 dark:text-red-300">
          <span>{loadError}</span>
          <button type="button" onClick={() => void loadAll()} className="rounded-lg border border-red-500/50 bg-[var(--card)] px-3 py-1 font-bold text-red-700 cursor-pointer">
            Thử lại
          </button>
        </div>
      )}

      {sub === 'questions' && (
        <AdminExamSetInventoryPanel
          rows={inventoryRows}
          activeExamSetId={examSetFilter}
          onSelectExamSet={(id) => {
            setExamSetFilter(id);
            setPage(1);
            window.setTimeout(() => {
              questionsListRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 60);
          }}
        />
      )}

      {sub === 'questions' && bulkOpen && (
        <div className="rounded-2xl border border-[var(--primary)] bg-[var(--card)] p-4 space-y-2 text-xs">
          <div className="font-bold">Dán mảng JSON câu hỏi (kiểm tra bằng `QuestionSchema` trước khi lưu `draft`):</div>
          <textarea rows={5} value={bulkJson} onChange={(e) => setBulkJson(e.target.value)} className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] p-2 font-mono text-[11px]" placeholder='[{"id":"PHY-NEW-1",...}]' />
          <div className="flex gap-2">
            <button type="button" onClick={() => void handleBulkImport()} className="rounded-lg bg-[var(--primary)] px-3 py-1.5 font-bold text-white cursor-pointer">Kiểm tra &amp; Import</button>
            <button type="button" onClick={() => setBulkOpen(false)} className="rounded-lg border border-[var(--border)] px-3 py-1.5 font-bold cursor-pointer">Đóng</button>
          </div>
        </div>
      )}

      {sub === 'questions' ? (
        <div ref={questionsListRef} className="space-y-3 scroll-mt-24">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-3 space-y-2 text-xs">
            {examSetFilter !== 'all' && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-2">
                <span className="font-bold text-[var(--ink)]">
                  Đang xem bộ đề:{' '}
                  <span className="text-[var(--primary)]">
                    {examSetFilter === 'unassigned'
                      ? 'Chưa gắn bộ đề (kho rời rạc)'
                      : (examSetNames[examSetFilter] ?? examSetFilter)}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setExamSetFilter('all')}
                  className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[11px] font-bold text-[var(--ink-soft)] cursor-pointer hover:border-[var(--primary)]"
                >
                  Xem tất cả bộ đề
                </button>
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Lọc câu hỏi theo trạng thái duyệt">
                {([
                  ['all', `Tất cả (${qaCounts.all})`, false],
                  ['draft', `⏳ Chờ duyệt · draft (${qaCounts.draft})`, qaCounts.draft > 0],
                  ['teacher_reviewed', `👀 GV đã duyệt (${qaCounts.teacher_reviewed})`, false],
                  ['approved', `✅ Đã duyệt (${qaCounts.approved})`, false],
                ] as const).map(([key, label, emphasize]) => {
                  const active = qaFilter === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setQaFilter(key)}
                      className={`rounded-full border px-3 py-1 text-[11px] font-bold cursor-pointer transition-colors ${
                        active
                          ? key === 'draft'
                            ? 'border-amber-600 bg-amber-600 text-white'
                            : 'border-[var(--primary)] bg-[var(--primary)] text-white'
                          : emphasize
                            ? 'border-amber-500/60 bg-amber-500/15 text-amber-900 dark:text-amber-200'
                            : 'border-[var(--border)] bg-[var(--bg)] text-[var(--ink-soft)] hover:border-[var(--primary)]/50'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
              <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[var(--muted)]">
                <span>Sắp xếp:</span>
                <select
                  value={sortMode}
                  onChange={(e) => setSortMode(e.target.value as AdminQuestionSortMode)}
                  aria-label="Sắp xếp danh sách câu hỏi"
                  className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2 py-1 text-[11px] font-bold text-[var(--ink)]"
                >
                  <option value="review_first">Ưu tiên câu cần duyệt lên đầu</option>
                  <option value="slot_asc">Theo thứ tự câu (1→N)</option>
                  <option value="id_asc">Theo mã câu (A→Z)</option>
                </select>
              </label>
            </div>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 text-center text-xs text-[var(--muted)]">
              Đang tải danh sách câu hỏi từ Supabase…
            </div>
          ) : filteredQs.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 text-center text-xs text-[var(--muted)]">
              Không có câu hỏi nào khớp bộ lọc hiện tại.
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-xs">
                <span className="text-[var(--muted)]">
                  Trang <strong className="text-[var(--ink)]">{safePage} / {totalPages}</strong> · Hiển thị <strong className="text-[var(--ink)]">{startIdx + 1}–{startIdx + pageQs.length}</strong> / <strong className="text-[var(--ink)]">{filteredQs.length}</strong> câu
                </span>
                <div className="flex items-center gap-1.5">
                  <button type="button" disabled={safePage <= 1} onClick={() => { setPage((p) => Math.max(1, p - 1)); questionsListRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }} className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 font-bold cursor-pointer disabled:opacity-40">← Trước</button>
                  <button type="button" disabled={safePage >= totalPages} onClick={() => { setPage((p) => Math.min(totalPages, p + 1)); questionsListRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }} className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 font-bold cursor-pointer disabled:opacity-40">Sau →</button>
                </div>
              </div>
              {pageQs.map((q) => (
                <AdminQuestionReviewCard
                  key={q.id}
                  question={q}
                  skillTitle={skillTitles[q.skill_node_id]}
                  examSetName={q.exam_set_id ? examSetNames[q.exam_set_id] : undefined}
                  glossaryKeys={glossaryKeys}
                  role={role}
                  selected={selectedIds.has(q.id)}
                  onToggleSelect={(id) => setSelectedIds((prev) => { const next = new Set(prev); if (next.has(id)) next.delete(id); else next.add(id); return next; })}
                  onOpenGlossary={setPreviewTerm}
                  onEdit={setEditingQuestion}
                  onCopyVerifierPrompt={(item) => void handleCopyVerifier(item)}
                  onQaChange={(item, next) => void handleQaChange(item, next)}
                  onDelete={(id) => void handleDeleteQ(id)}
                />
              ))}
              {totalPages > 1 && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-xs">
                  <span className="text-[var(--muted)]">
                    Trang <strong className="text-[var(--ink)]">{safePage} / {totalPages}</strong> · Hiển thị <strong className="text-[var(--ink)]">{startIdx + 1}–{startIdx + pageQs.length}</strong> / <strong className="text-[var(--ink)]">{filteredQs.length}</strong> câu
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button type="button" disabled={safePage <= 1} onClick={() => { setPage((p) => Math.max(1, p - 1)); questionsListRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }} className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 font-bold cursor-pointer disabled:opacity-40">← Trước</button>
                    <button type="button" disabled={safePage >= totalPages} onClick={() => { setPage((p) => Math.min(totalPages, p + 1)); questionsListRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }} className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 font-bold cursor-pointer disabled:opacity-40">Sau →</button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <form onSubmit={(e) => void handleSaveGlossary(e)} className="grid grid-cols-1 sm:grid-cols-3 gap-2 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 text-xs">
            <input required placeholder="Thuật ngữ EN (vd: refraction)" value={gTerm.term} onChange={(e) => setGTerm({ ...gTerm, term: e.target.value })} className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-1.5" />
            <input placeholder="IPA (vd: /rɪˈfræk.ʃən/)" value={gTerm.ipa} onChange={(e) => setGTerm({ ...gTerm, ipa: e.target.value })} className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-1.5" />
            <input required placeholder="Nghĩa tiếng Việt" value={gTerm.vi} onChange={(e) => setGTerm({ ...gTerm, vi: e.target.value })} className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-1.5" />
            <input required placeholder="Giải thích ngắn" value={gTerm.explain_vi} onChange={(e) => setGTerm({ ...gTerm, explain_vi: e.target.value })} className="sm:col-span-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-1.5" />
            <button type="submit" className="inline-flex items-center justify-center gap-1 rounded-lg bg-[var(--primary)] px-3 py-1.5 font-bold text-white cursor-pointer"><Plus size={13} /> Lưu thuật ngữ</button>
          </form>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
            {glossary.map((g) => (
              <div key={g.term} className="flex items-start justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5">
                <div><div className="font-bold text-[var(--ink)]">{g.term} <span className="font-normal text-[var(--muted)]">{g.ipa}</span></div><div className="text-[var(--primary)] font-semibold">{g.vi}</div></div>
                {role === 'admin' && <button type="button" onClick={async () => { await deleteGlossaryTerm(g.term); void loadAll(); }} className="p-1 text-red-600 cursor-pointer"><Trash2 size={12} /></button>}
              </div>
            ))}
          </div>
        </div>
      )}

      {editingQuestion && (
        <AdminQuestionEditorModal question={editingQuestion} role={role} userId={userId} onSave={handleSaveEditor} onClose={() => setEditingQuestion(null)} />
      )}
      <GlossaryModal termKey={previewTerm} glossary={glossaryMap} onClose={() => setPreviewTerm(null)} />
    </div>
  );
}
