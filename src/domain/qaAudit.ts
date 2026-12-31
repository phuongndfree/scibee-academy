import { findMissingGlossaryKeys } from './highlightTerms';

export type QuestionOrigin = 'past_paper' | 'reconstructed' | 'practice_variant' | 'original';
export type QuestionUsageType = 'exam' | 'practice' | 'both';
export type MissingReason =
  | 'missing_text_or_watermark'
  | 'missing_diagram_or_table'
  | 'broken_official_key'
  | 'duplicate_or_unusable'
  | 'other';

export const MISSING_REASON_META: Record<
  MissingReason,
  { label: string; shortLabel: string; fidelityHint: string }
> = {
  missing_text_or_watermark: {
    label: 'Mờ chữ / bị đè watermark',
    shortLabel: 'Mờ/Watermark',
    fidelityHint: 'Dễ phục dựng sát câu gốc',
  },
  missing_diagram_or_table: {
    label: 'Thiếu hình vẽ / bảng biểu',
    shortLabel: 'Thiếu hình/bảng',
    fidelityHint: 'Cần soạn thay thế cùng chủ đề & kiểm định kỹ',
  },
  broken_official_key: {
    label: 'Đáp án gốc lỗi / mâu thuẫn khoa học',
    shortLabel: 'Key gốc lỗi',
    fidelityHint: 'Cần thẩm định chuyên gia độc lập',
  },
  duplicate_or_unusable: {
    label: 'Trùng câu / mơ hồ không dùng được',
    shortLabel: 'Trùng/Mơ hồ',
    fidelityHint: 'Soạn mới thay thế cùng kỹ năng',
  },
  other: {
    label: 'Lý do khác',
    shortLabel: 'Khác',
    fidelityHint: 'Kiểm tra ghi chú replaces_ref',
  },
};

export interface AiVerifierReport {
  verified: boolean;
  checkedAt?: string;
  secondCorrectRisk?: boolean;
  notes?: string[];
}

export interface QaFlag {
  severity: 'error' | 'warn';
  code: string;
  message: string;
}

export interface QuestionQaInput {
  id: string;
  stem_en: string;
  options_json: unknown;
  correct_key: string;
  distractors_json: unknown;
  vocab_keys: string[] | null;
  socratic_json: unknown;
  curriculum_tags: string[] | null;
  source_file?: string | null;
  question_origin?: string | null;
  usage_type?: string | null;
  ai_verifier_json?: unknown;
  exam_set_id?: string | null;
  exam_slot?: number | null;
  missing_reason?: string | null;
  replaces_ref?: string | null;
}

export const ORIGIN_META: Record<
  QuestionOrigin,
  { label: string; shortLabel: string; badgeClass: string; desc: string }
> = {
  past_paper: {
    label: '📄 Đề thi thật (Past Paper)',
    shortLabel: 'Past Paper',
    badgeClass: 'bg-sky-500/15 text-sky-800 dark:text-sky-300 border-sky-500/40',
    desc: 'Luồng Fast-Track: kiểm nhanh Answer Key / hình vẽ / ký tự OCR rồi phát hành cả lô.',
  },
  reconstructed: {
    label: '🧩 Phục dựng theo khung đề (Reconstructed)',
    shortLabel: 'Phục dựng',
    badgeClass: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/40',
    desc: 'Câu thay thế vị trí bị khuyết/lỗi trong bộ đề: bắt buộc ghi rõ lý do khuyết và qua AI Verifier/chuyên gia.',
  },
  practice_variant: {
    label: '✨ Luyện tập tự sinh (Variant)',
    shortLabel: 'Tự sinh',
    badgeClass: 'bg-violet-500/15 text-violet-800 dark:text-violet-300 border-violet-500/40',
    desc: 'Nhân bản cho kho luyện tập: bắt buộc qua AI Verifier chống đáp án đúng thứ 2.',
  },
  original: {
    label: '✍️ Biên soạn gốc (Original)',
    shortLabel: 'Biên soạn',
    badgeClass: 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/40',
    desc: 'Câu hỏi biên soạn mới 100%, duyệt theo quy trình QA 2 lớp.',
  },
};

export const USAGE_LABELS: Record<QuestionUsageType, string> = {
  exam: 'Phần Thi',
  practice: 'Phần Luyện tập',
  both: 'Thi & Luyện',
};

export function normalizeOrigin(value?: string | null): QuestionOrigin {
  if (
    value === 'past_paper' ||
    value === 'reconstructed' ||
    value === 'practice_variant' ||
    value === 'original'
  ) {
    return value;
  }
  return 'original';
}

export function normalizeMissingReason(value?: string | null): MissingReason | null {
  if (
    value === 'missing_text_or_watermark' ||
    value === 'missing_diagram_or_table' ||
    value === 'broken_official_key' ||
    value === 'duplicate_or_unusable' ||
    value === 'other'
  ) {
    return value;
  }
  return null;
}

export function normalizeUsageType(value?: string | null): QuestionUsageType {
  if (value === 'exam' || value === 'practice' || value === 'both') return value;
  return 'both';
}

export function parseAiVerifierReport(raw: unknown): AiVerifierReport | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  if (typeof obj.verified !== 'boolean') return null;
  return {
    verified: obj.verified,
    checkedAt: typeof obj.checkedAt === 'string' ? obj.checkedAt : undefined,
    secondCorrectRisk: typeof obj.secondCorrectRisk === 'boolean' ? obj.secondCorrectRisk : undefined,
    notes: Array.isArray(obj.notes) ? obj.notes.filter((n): n is string => typeof n === 'string') : undefined,
  };
}

function getOptionList(raw: unknown): { key: string; en: string; vi: string }[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((item) => ({
      key: typeof item.key === 'string' ? item.key.trim().toUpperCase() : '',
      en: typeof item.en === 'string' ? item.en : '',
      vi: typeof item.vi === 'string' ? item.vi : '',
    }));
}

function getDistractorsMap(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const obj = raw as Record<string, unknown>;
  return {
    A: typeof obj.A === 'string' ? obj.A : '',
    B: typeof obj.B === 'string' ? obj.B : '',
    C: typeof obj.C === 'string' ? obj.C : '',
    D: typeof obj.D === 'string' ? obj.D : '',
  };
}

export function auditQuestionForQa(q: QuestionQaInput, glossaryKeys: string[]): QaFlag[] {
  const flags: QaFlag[] = [];
  const stem = (q.stem_en || '').trim();
  const options = getOptionList(q.options_json);
  const distractors = getDistractorsMap(q.distractors_json);
  const correctKey = (q.correct_key || '').trim().toUpperCase();
  const origin = normalizeOrigin(q.question_origin);
  const verifier = parseAiVerifierReport(q.ai_verifier_json);

  if (!stem) {
    flags.push({ severity: 'error', code: 'empty_stem', message: 'Thiếu đề gốc tiếng Anh (stem_en).' });
  }
  if (stem.includes('\uFFFD') || options.some((o) => o.en.includes('\uFFFD'))) {
    flags.push({ severity: 'error', code: 'ocr_broken_char', message: 'Phát hiện ký tự OCR bị vỡ ().' });
  }

  const keys = options.map((o) => o.key).sort().join('');
  if (options.length !== 4 || keys !== 'ABCD') {
    flags.push({ severity: 'error', code: 'invalid_options', message: 'Phải có đúng 4 đáp án A, B, C, D.' });
  } else {
    if (options.some((o) => !o.en.trim())) {
      flags.push({ severity: 'error', code: 'blank_option', message: 'Có đáp án tiếng Anh đang bỏ trống.' });
    }
    const normalizedTexts = options.map((o) => o.en.trim().toLowerCase()).filter(Boolean);
    if (new Set(normalizedTexts).size !== normalizedTexts.length) {
      flags.push({ severity: 'error', code: 'duplicate_option', message: 'Có hai đáp án trùng nội dung tiếng Anh.' });
    }
  }

  if (!['A', 'B', 'C', 'D'].includes(correctKey)) {
    flags.push({ severity: 'error', code: 'invalid_correct_key', message: 'Đáp án đúng (correct_key) không hợp lệ.' });
  }

  if (verifier?.secondCorrectRisk === true) {
    flags.push({
      severity: 'error',
      code: 'second_correct_risk',
      message: 'AI Verifier cảnh báo có nguy cơ đáp án đúng thứ 2.',
    });
  } else if (verifier && verifier.verified === false) {
    flags.push({
      severity: 'error',
      code: 'verifier_rejected',
      message: 'AI Verifier đánh dấu câu hỏi CHƯA đạt.',
    });
  }

  const missingVocab = findMissingGlossaryKeys(q.vocab_keys || [], glossaryKeys);
  if (missingVocab.length > 0) {
    flags.push({
      severity: 'warn',
      code: 'missing_glossary',
      message: `Thiếu nghĩa từ điển cho: ${missingVocab.join(', ')}.`,
    });
  }

  const missingDistractors = ['A', 'B', 'C', 'D'].filter((k) => !distractors[k]?.trim());
  if (missingDistractors.length > 0) {
    flags.push({
      severity: 'warn',
      code: 'missing_distractors',
      message: `Thiếu giải thích cho đáp án: ${missingDistractors.join(', ')}.`,
    });
  }

  if (!q.curriculum_tags || q.curriculum_tags.length === 0) {
    flags.push({ severity: 'warn', code: 'missing_tags', message: 'Chưa gắn nhãn kỳ thi (curriculum_tags).' });
  }
  if (!q.source_file || !q.source_file.trim()) {
    flags.push({ severity: 'warn', code: 'missing_source_file', message: 'Chưa ghi tên file/đề nguồn (source_file).' });
  }

  if (origin === 'reconstructed') {
    if (!normalizeMissingReason(q.missing_reason) || !q.replaces_ref?.trim()) {
      flags.push({
        severity: 'error',
        code: 'missing_reconstruction_reason',
        message: 'Câu phục dựng bắt buộc chọn lý do khuyết (missing_reason) và ghi vị trí thay thế (replaces_ref).',
      });
    }
    if (!verifier) {
      flags.push({
        severity: 'warn',
        code: 'missing_ai_verifier',
        message: 'Câu phục dựng cần qua AI Verifier / chuyên gia thẩm định trước khi phát hành.',
      });
    }
  }

  if (origin === 'practice_variant') {
    if (!verifier) {
      flags.push({
        severity: 'warn',
        code: 'missing_ai_verifier',
        message: 'Chưa chạy AI Verifier kiểm tra đáp án nhiễu.',
      });
    }
    const hints = Array.isArray(q.socratic_json) ? q.socratic_json.filter((h) => typeof h === 'string' && h.trim()) : [];
    if (hints.length < 2) {
      flags.push({
        severity: 'warn',
        code: 'few_hints',
        message: `Câu luyện tập tự sinh nên có ít nhất 2 gợi ý Socratic (hiện có ${hints.length}).`,
      });
    }
  }

  return flags;
}

export function isFastTrackPublishable(q: QuestionQaInput, flags: QaFlag[]): boolean {
  if (flags.some((f) => f.severity === 'error')) return false;
  const origin = normalizeOrigin(q.question_origin);
  if (origin === 'practice_variant' || origin === 'reconstructed') {
    const verifier = parseAiVerifierReport(q.ai_verifier_json);
    return Boolean(verifier?.verified === true && verifier.secondCorrectRisk !== true);
  }
  return true;
}

export function buildAiVerifierPrompt(q: QuestionQaInput): string {
  const options = getOptionList(q.options_json);
  const formattedOptions = options.map((o) => `  ${o.key}: ${o.en}`).join('\n');
  return [
    'You are a strict International Science Olympiad QA verifier.',
    'Check if the question below has EXACTLY ONE scientifically unambiguous correct answer and NO possible second correct answer among the distractors.',
    '',
    `Question ID: ${q.id}`,
    `Stem (EN): ${q.stem_en}`,
    'Options:',
    formattedOptions,
    `Marked Correct Key: ${q.correct_key}`,
    '',
    'Return ONLY valid JSON with this exact schema:',
    '{',
    '  "verified": true | false,',
    '  "secondCorrectRisk": true | false,',
    '  "notes": ["Brief Vietnamese explanation of why each wrong option is strictly false or where ambiguity exists"]',
    '}',
  ].join('\n');
}
