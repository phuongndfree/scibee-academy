export type CsvAnswerKey = 'A' | 'B' | 'C' | 'D';
export type CsvStrandKey = 'physics' | 'biology' | 'chemistry' | 'earth' | 'space';

export const ANSWER_KEYS: CsvAnswerKey[] = ['A', 'B', 'C', 'D'];
export const STRAND_NAMES: Record<CsvStrandKey, string> = {
  physics: 'Vật lý',
  biology: 'Sinh học',
  chemistry: 'Hóa học',
  earth: 'Trái đất',
  space: 'Thiên văn',
};

export type CsvLabId = 'circuit' | 'lever' | 'eclipse' | 'photosynthesis' | 'separation' | 'water_cycle';
export type CsvOrigin = 'past_paper' | 'reconstructed' | 'practice_variant' | 'original';
export type CsvUsageType = 'exam' | 'practice' | 'both';
export type CsvMissingReason =
  | 'missing_text_or_watermark'
  | 'missing_diagram_or_table'
  | 'broken_official_key'
  | 'duplicate_or_unusable'
  | 'other';

const VALID_LABS: CsvLabId[] = ['circuit', 'lever', 'eclipse', 'photosynthesis', 'separation', 'water_cycle'];

export interface ImportedQuestionRow {
  id: string;
  skill_node_id: string;
  skill_title_vi: string;
  skill_title_en: string;
  grade: number;
  strand: CsvStrandKey;
  strand_label: string;
  level: 'L1' | 'L2' | 'L3';
  curriculum_tags: string[];
  stem_en: string;
  stem_vi: string;
  options_json: { key: CsvAnswerKey; en: string; vi: string }[];
  correct_key: CsvAnswerKey;
  distractors_json: Record<CsvAnswerKey, string>;
  vocab_keys: string[];
  socratic_json: string[];
  svg_markup: string | null;
  lab_id: CsvLabId | null;
  audit_source: string;
  question_origin?: CsvOrigin;
  usage_type?: CsvUsageType;
  source_file?: string;
  exam_slot?: number;
  missing_reason?: CsvMissingReason;
  replaces_ref?: string;
}

export interface ImportedGlossaryRow {
  term: string;
  ipa: string;
  vi: string;
  strand: string;
  explain_vi: string;
  example_vi: string;
}

export type CsvImportResult =
  | { kind: 'questions'; rows: ImportedQuestionRow[] }
  | { kind: 'glossary'; rows: ImportedGlossaryRow[] };

const OPTION_COLUMNS = ANSWER_KEYS.flatMap((k) => [`${k.toLowerCase()}_en`, `${k.toLowerCase()}_vi`]);
export const QUESTION_COLUMNS = [
  'ma_cau', 'mang', 'chu_de', 'ky_nang', 'ten_ky_nang_vi', 'ten_ky_nang_en', 'khoi', 'muc', 'ky_thi',
  'de_en', 'de_vi', ...OPTION_COLUMNS, 'dap_an', 'giai_a', 'giai_b', 'giai_c', 'giai_d',
  'tu_vung', 'goi_y_1', 'goi_y_2', 'goi_y_3', 'nguon', 'lab', 'nut_lab', 'hinh_svg',
];
export const GLOSSARY_COLUMNS = ['tu', 'phien_am', 'nghia_vi', 'mang', 'giai_thich', 'vi_du'];

/** Parses CSV text (auto-detects `,`, `;`, `\t` for Vietnamese Excel, supports BOM & multiline quotes). */
export function parseCsv(input: string): string[][] {
  const text = input.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const header = text.slice(0, (text.indexOf('\n') + 1 || text.length + 1) - 1);
  const sep = [',', ';', '\t'].sort((a, b) => header.split(b).length - header.split(a).length)[0];
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') cell += c;
      else if (text[i + 1] === '"') {
        cell += '"';
        i++;
      } else quoted = false;
    } else if (c === '"' && cell === '') quoted = true;
    else if (c === sep || c === '\n') {
      row.push(cell);
      cell = '';
      if (c === '\n') {
        rows.push(row);
        row = [];
      }
    } else cell += c;
  }
  if (quoted) throw new Error('File CSV có dấu ngoặc kép chưa đóng.');
  if (cell || row.length) rows.push([...row, cell]);
  return rows.filter((r) => r.some((v) => v.trim()));
}

const list = (s: string) => s.split('|').map((v) => v.trim()).filter(Boolean);

function strandKey(value: string): CsvStrandKey {
  const v = value.trim().normalize('NFC').toLowerCase();
  const found = Object.entries(STRAND_NAMES).find(([key, name]) => key === v || name.toLowerCase() === v);
  return (found?.[0] ?? 'physics') as CsvStrandKey;
}

export function readImport(text: string): CsvImportResult {
  const [head, ...body] = parseCsv(text);
  if (!head) throw new Error('File CSV trống.');
  const names = head.map((h) => h.trim().toLowerCase());
  const isGlossary = names.includes('tu');
  const required = isGlossary ? GLOSSARY_COLUMNS : QUESTION_COLUMNS;
  const missing = required.filter((c) => !names.includes(c));
  if (missing.length) throw new Error(`File thiếu cột: ${missing.join(', ')}. Vui lòng dùng file mẫu.`);
  if (!body.length) throw new Error('File chưa có dòng dữ liệu nào.');

  const records = body.map(
    (cells) => Object.fromEntries(names.map((n, i) => [n, (cells[i] ?? '').trim().normalize('NFC')])) as Record<string, string>
  );

  if (isGlossary) {
    return {
      kind: 'glossary',
      rows: records.map((r) => ({
        term: r.tu.toLowerCase(),
        ipa: r.phien_am,
        vi: r.nghia_vi,
        strand: r.mang,
        explain_vi: r.giai_thich,
        example_vi: r.vi_du,
      })),
    };
  }

  return {
    kind: 'questions',
    rows: records.map((r) => {
      const strand = strandKey(r.mang);
      const lab = VALID_LABS.includes(r.lab as CsvLabId) ? (r.lab as CsvLabId) : null;
      const gradeNum = Number(r.khoi);
      const rawOrigin = (r.nguon_goc || '').toLowerCase();
      const question_origin: CsvOrigin | undefined =
        rawOrigin === 'past_paper' ||
        rawOrigin === 'reconstructed' ||
        rawOrigin === 'practice_variant' ||
        rawOrigin === 'original'
          ? rawOrigin
          : undefined;
      const rawUsage = (r.muc_dich || '').toLowerCase();
      const usage_type: CsvUsageType | undefined =
        rawUsage === 'exam' || rawUsage === 'practice' || rawUsage === 'both'
          ? rawUsage
          : undefined;
      const rawSlot = Number(r.vi_tri_cau);
      const exam_slot =
        Number.isInteger(rawSlot) && rawSlot >= 1 && rawSlot <= 100 ? rawSlot : undefined;
      const rawReason = (r.ly_do_khuyet || '').toLowerCase();
      const missing_reason: CsvMissingReason | undefined =
        rawReason === 'missing_text_or_watermark' ||
        rawReason === 'missing_diagram_or_table' ||
        rawReason === 'broken_official_key' ||
        rawReason === 'duplicate_or_unusable' ||
        rawReason === 'other'
          ? rawReason
          : undefined;
      return {
        id: r.ma_cau,
        skill_node_id: r.ky_nang,
        skill_title_vi: r.ten_ky_nang_vi,
        skill_title_en: r.ten_ky_nang_en,
        grade: Number.isFinite(gradeNum) && gradeNum >= 1 && gradeNum <= 12 ? gradeNum : 4,
        strand,
        strand_label: [STRAND_NAMES[strand], r.chu_de].filter(Boolean).join(' · '),
        level: (['L1', 'L2', 'L3'].includes(r.muc.toUpperCase()) ? r.muc.toUpperCase() : 'L1') as 'L1' | 'L2' | 'L3',
        curriculum_tags: list(r.ky_thi),
        stem_en: r.de_en,
        stem_vi: r.de_vi,
        options_json: ANSWER_KEYS.map((key) => ({ key, en: r[`${key.toLowerCase()}_en`], vi: r[`${key.toLowerCase()}_vi`] })),
        correct_key: (ANSWER_KEYS.includes(r.dap_an.toUpperCase() as CsvAnswerKey) ? r.dap_an.toUpperCase() : 'A') as CsvAnswerKey,
        distractors_json: { A: r.giai_a, B: r.giai_b, C: r.giai_c, D: r.giai_d },
        vocab_keys: list(r.tu_vung),
        socratic_json: [r.goi_y_1, r.goi_y_2, r.goi_y_3].filter(Boolean),
        svg_markup: r.hinh_svg || null,
        lab_id: lab,
        audit_source: r.nguon,
        ...(question_origin ? { question_origin } : {}),
        ...(usage_type ? { usage_type } : {}),
        ...(r.file_nguon ? { source_file: r.file_nguon } : {}),
        ...(exam_slot !== undefined ? { exam_slot } : {}),
        ...(missing_reason ? { missing_reason } : {}),
        ...(r.thay_the_cho ? { replaces_ref: r.thay_the_cho } : {}),
      };
    }),
  };
}

const quoteCsv = (rows: string[][]) =>
  `\uFEFF${rows.map((r) => r.map((v) => `"${v.replace(/"/g, '""')}"`).join(',')).join('\r\n')}\r\n`;

export function templateCsv(kind: CsvImportResult['kind']): string {
  if (kind === 'glossary') {
    return quoteCsv([
      GLOSSARY_COLUMNS,
      ['friction', '/ˈfrɪkʃən/', 'lực ma sát', 'Vật lý · Physics', 'Lực cản sinh ra khi hai bề mặt cọ vào nhau.', 'Đi giày đế nhám đỡ trượt hơn.'],
    ]);
  }
  const example: Record<string, string> = {
    ma_cau: 'PHY-CSV-01', mang: 'Vật lý', chu_de: 'Điện học', ky_nang: 'PHY-ELEC-04',
    ten_ky_nang_vi: 'Vật dẫn điện', ten_ky_nang_en: 'Electrical Conductors',
    khoi: '4', muc: 'L1', ky_thi: 'VANDA|IKSC',
    de_en: 'Which material lets electricity flow through it easily?', de_vi: 'Vật liệu nào cho dòng điện chạy qua dễ dàng?',
    a_en: 'Rubber', a_vi: 'Cao su', b_en: 'Copper', b_vi: 'Đồng', c_en: 'Wood', c_vi: 'Gỗ', d_en: 'Glass', d_vi: 'Thủy tinh',
    dap_an: 'B',
    giai_a: 'Sai — cao su cách điện.', giai_b: 'Đúng — đồng là kim loại dẫn điện tốt.', giai_c: 'Sai — gỗ khô cách điện.', giai_d: 'Sai — thủy tinh cách điện.',
    tu_vung: 'conductor', goi_y_1: 'Dây điện trong nhà có lõi làm bằng gì?', nguon: 'Cambridge Primary Science Stage 4',
    lab: 'circuit', nut_lab: 'Thử Lab Mạch điện', hinh_svg: '<svg viewBox="0 0 100 40"><text x="10" y="25">Circuit</text></svg>',
  };
  return quoteCsv([QUESTION_COLUMNS, QUESTION_COLUMNS.map((col) => example[col] ?? '')]);
}
