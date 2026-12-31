#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

/**
 * Pure Node.js ESM CLI validator for mined question/glossary CSV batches.
 * Usage:
 *   node scripts/validate-mined-batch.mjs <questions.csv> [glossary.csv] [--sql-out <path>]
 */

const ANSWER_KEYS = ['A', 'B', 'C', 'D'];
const QUESTION_COLUMNS = [
  'ma_cau', 'mang', 'chu_de', 'ky_nang', 'ten_ky_nang_vi', 'ten_ky_nang_en', 'khoi', 'muc', 'ky_thi',
  'de_en', 'de_vi', 'a_en', 'a_vi', 'b_en', 'b_vi', 'c_en', 'c_vi', 'd_en', 'd_vi',
  'dap_an', 'giai_a', 'giai_b', 'giai_c', 'giai_d',
  'tu_vung', 'goi_y_1', 'goi_y_2', 'goi_y_3', 'nguon', 'lab', 'nut_lab', 'hinh_svg',
];
const VALID_MISSING_REASONS = new Set([
  'missing_text_or_watermark',
  'missing_diagram_or_table',
  'broken_official_key',
  'duplicate_or_unusable',
  'other',
]);
const GLOSSARY_COLUMNS = ['tu', 'phien_am', 'nghia_vi', 'mang', 'giai_thich', 'vi_du'];

const FORBIDDEN_PATTERNS = [
  { label: 'file extension .pdf', regex: /\.pdf\b/i },
  { label: 'Google Drive URL', regex: /drive\.google\.com/i },
  { label: 'watermark globalscienceacademy', regex: /globalscienceacademy/i },
  { label: 'watermark Fermat Edu', regex: /fermat\s+edu/i },
  { label: 'internal term cổ đông', regex: /cổ\s*đông/i },
  { label: 'internal term MRR', regex: /\bmrr\b/i },
  { label: 'unsourced claim 90% phụ huynh', regex: /90%\s*phụ\s*huynh/i },
];

const STRAND_TO_KEY = {
  'vật lý': 'physics',
  'vat ly': 'physics',
  physics: 'physics',
  'sinh học': 'biology',
  'sinh hoc': 'biology',
  biology: 'biology',
  'hóa học': 'chemistry',
  'hoa hoc': 'chemistry',
  chemistry: 'chemistry',
  'trái đất': 'earth',
  'trai dat': 'earth',
  earth: 'earth',
  'thiên văn': 'space',
  'thien van': 'space',
  space: 'space',
};

function parseCsv(input) {
  const text = input.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const firstNl = text.indexOf('\n');
  const headerLine = text.slice(0, firstNl === -1 ? text.length : firstNl);
  const sep = [',', ';', '\t'].sort((a, b) => headerLine.split(b).length - headerLine.split(a).length)[0];

  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') {
        cell += c;
      } else if (text[i + 1] === '"') {
        cell += '"';
        i++;
      } else {
        quoted = false;
      }
    } else if (c === '"' && cell === '') {
      quoted = true;
    } else if (c === sep || c === '\n') {
      row.push(cell);
      cell = '';
      if (c === '\n') {
        if (row.some((v) => v.trim() !== '')) rows.push(row);
        row = [];
      }
    } else {
      cell += c;
    }
  }
  row.push(cell);
  if (row.some((v) => v.trim() !== '')) rows.push(row);
  return rows;
}

function normalizeStem(stem) {
  return String(stem || '')
    .toLowerCase()
    .replace(/\[\[|\]\]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function checkDistribution(keys) {
  const counts = { A: 0, B: 0, C: 0, D: 0 };
  let maxConsecutiveSame = 0;
  let run = 0;
  let prev = null;

  for (const k of keys) {
    if (k in counts) counts[k]++;
    if (k === prev) run++;
    else {
      run = 1;
      prev = k;
    }
    if (run > maxConsecutiveSame) maxConsecutiveSame = run;
  }

  let hasCyclic = false;
  if (keys.length >= 8) {
    let p4Streak = 0;
    let p4Total = 0;
    let bestStreak = 0;
    let bestStart = -1;
    for (let i = 4; i < keys.length; i++) {
      if (keys[i] === keys[i - 4]) {
        p4Total++;
        p4Streak++;
        if (p4Streak > bestStreak) {
          bestStreak = p4Streak;
          bestStart = i - p4Streak - 3;
        }
      } else {
        p4Streak = 0;
      }
    }
    if (bestStreak >= 4 && bestStart >= 0 && new Set(keys.slice(bestStart, bestStart + 8)).size >= 3) {
      hasCyclic = true;
    }
    if (keys.length >= 12 && p4Total / (keys.length - 4) >= 0.75) {
      hasCyclic = true;
    }
  }

  const issues = [];
  if (maxConsecutiveSame > 2) {
    issues.push(`${maxConsecutiveSame} câu liên tiếp trùng cùng 1 đáp án đúng (tối đa: 2).`);
  }
  if (hasCyclic) {
    issues.push('Phát hiện chuỗi đáp án lặp chu kỳ 4 bước (ví dụ A-B-C-D-A-B-C-D).');
  }
  if (keys.length >= 12) {
    for (const k of ANSWER_KEYS) {
      const ratio = counts[k] / keys.length;
      if (ratio < 0.15 || ratio > 0.35) {
        issues.push(`Đáp án ${k} chiếm ${counts[k]}/${keys.length} (${Math.round(ratio * 100)}%), ngoài ngưỡng 15%–35%.`);
      }
    }
  }

  return { total: keys.length, counts, maxConsecutiveSame, hasCyclic, issues };
}

function sqlLiteral(val) {
  if (val === null || val === undefined || val === '') return 'NULL';
  return `'${String(val).replace(/'/g, "''")}'`;
}

function sqlTextArray(items) {
  const clean = items.map((s) => s.trim()).filter(Boolean);
  if (clean.length === 0) return 'ARRAY[]::text[]';
  return `ARRAY[${clean.map((s) => sqlLiteral(s)).join(', ')}]`;
}

function parseArgs(argv) {
  const positionals = [];
  let sqlOut = null;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--sql-out' && argv[i + 1]) {
      sqlOut = argv[++i];
    } else {
      positionals.push(argv[i]);
    }
  }
  return {
    questionsPath: positionals[0] ?? null,
    glossaryPath: positionals[1] ?? null,
    sqlOut,
  };
}

function main() {
  const { questionsPath, glossaryPath, sqlOut } = parseArgs(process.argv.slice(2));
  if (!questionsPath) {
    console.error('Usage: node scripts/validate-mined-batch.mjs <questions.csv> [glossary.csv] [--sql-out <path>]');
    process.exit(1);
  }

  const errors = [];
  const warnings = [];
  const qText = fs.readFileSync(questionsPath, 'utf8');
  const qName = path.basename(questionsPath);

  for (const p of FORBIDDEN_PATTERNS) {
    if (p.regex.test(qText)) {
      errors.push(`${qName}: Clean-room violation — detected ${p.label}.`);
    }
  }

  const qRows = parseCsv(qText);
  if (qRows.length < 2) {
    errors.push(`${qName}: CSV has no data rows.`);
    printReportAndExit(errors, warnings, { total: 0, counts: { A: 0, B: 0, C: 0, D: 0 }, maxConsecutiveSame: 0, hasCyclic: false, issues: [] }, 0, 0);
  }

  const qHeader = qRows[0].map((h) => h.trim().toLowerCase());
  const missingCols = QUESTION_COLUMNS.filter((c) => !qHeader.includes(c));
  if (missingCols.length > 0) {
    errors.push(`${qName}: Missing columns: ${missingCols.join(', ')}`);
  }

  const idxOf = (col) => qHeader.indexOf(col);
  const seenIds = new Set();
  const seenStems = new Map();
  const correctKeys = [];
  const parsedQuestions = [];

  for (let r = 1; r < qRows.length; r++) {
    const cells = qRows[r];
    if (cells.length !== qHeader.length) {
      errors.push(`${qName} [row ${r + 1}]: Expected ${qHeader.length} columns, got ${cells.length}.`);
      continue;
    }

    const get = (col) => {
      const i = idxOf(col);
      return i >= 0 ? (cells[i] ?? '').trim() : '';
    };

    const id = get('ma_cau');
    const tag = `${qName} [row ${r + 1} · ${id || 'no-id'}]`;
    if (!id) errors.push(`${tag}: Missing ma_cau.`);
    else if (seenIds.has(id)) errors.push(`${tag}: Duplicate ma_cau.`);
    seenIds.add(id);

    const stemEn = get('de_en');
    const stemVi = get('de_vi');
    if (!stemEn) errors.push(`${tag}: Missing de_en.`);
    if (!stemVi) errors.push(`${tag}: Missing de_vi.`);
    if (stemEn.includes('\uFFFD')) errors.push(`${tag}: Broken OCR character (U+FFFD) in de_en.`);

    const normStem = normalizeStem(stemEn);
    if (normStem) {
      if (seenStems.has(normStem)) {
        errors.push(`${tag}: Near-duplicate stem with ${seenStems.get(normStem)}.`);
      } else {
        seenStems.set(normStem, id);
      }
    }

    const opts = ANSWER_KEYS.map((k) => ({
      key: k,
      en: get(`${k.toLowerCase()}_en`),
      vi: get(`${k.toLowerCase()}_vi`),
    }));

    for (const o of opts) {
      if (!o.en) errors.push(`${tag}: Missing ${o.key.toLowerCase()}_en.`);
      if (!o.vi) errors.push(`${tag}: Missing ${o.key.toLowerCase()}_vi.`);
      if (o.en.includes('\uFFFD')) errors.push(`${tag}: Broken OCR character (U+FFFD) in option ${o.key}.`);
    }
    const optTexts = opts.map((o) => o.en.toLowerCase()).filter(Boolean);
    if (new Set(optTexts).size !== optTexts.length) {
      errors.push(`${tag}: Duplicate English option texts.`);
    }

    const correctKey = get('dap_an').toUpperCase();
    if (!ANSWER_KEYS.includes(correctKey)) {
      errors.push(`${tag}: Invalid dap_an "${correctKey}".`);
    } else {
      correctKeys.push(correctKey);
    }

    const distractors = {};
    for (const k of ANSWER_KEYS) {
      const val = get(`giai_${k.toLowerCase()}`);
      distractors[k] = val;
      if (!val) errors.push(`${tag}: Missing giai_${k.toLowerCase()}.`);
    }

    const hints = [get('goi_y_1'), get('goi_y_2'), get('goi_y_3')].filter(Boolean);
    if (hints.length < 2) errors.push(`${tag}: Needs at least 2 Socratic hints (goi_y_1..3).`);

    const grade = Number(get('khoi'));
    const level = get('muc').toUpperCase();
    if (grade <= 3 && level === 'L3') {
      errors.push(`${tag}: Level L3 is forbidden for Grade 1–3.`);
    }

    const source = get('nguon');
    if (!source) errors.push(`${tag}: Missing nguon (audit source).`);

    const tags = get('ky_thi').split('|').map((s) => s.trim()).filter(Boolean);
    if (tags.length === 0) errors.push(`${tag}: Missing ky_thi exam tags.`);

    // Optional reconstruction & exam-slot columns (backward-compatible)
    const rawOrigin = get('nguon_goc').toLowerCase() || 'past_paper';
    if (!['past_paper', 'reconstructed', 'practice_variant', 'original'].includes(rawOrigin)) {
      errors.push(`${tag}: Invalid nguon_goc "${rawOrigin}".`);
    }
    const rawSlot = get('vi_tri_cau');
    let examSlot = null;
    if (rawSlot) {
      const n = Number(rawSlot);
      if (!Number.isInteger(n) || n < 1 || n > 100) {
        errors.push(`${tag}: Invalid vi_tri_cau "${rawSlot}" (must be integer 1..100).`);
      } else {
        examSlot = n;
      }
    }
    const missingReason = get('ly_do_khuyet').toLowerCase() || null;
    const replacesRef = get('thay_the_cho');
    if (rawOrigin === 'reconstructed') {
      if (!missingReason || !VALID_MISSING_REASONS.has(missingReason)) {
        errors.push(
          `${tag}: Reconstructed question requires valid ly_do_khuyet (${[...VALID_MISSING_REASONS].join('|')}).`,
        );
      }
      if (!replacesRef) {
        errors.push(`${tag}: Reconstructed question requires non-empty thay_the_cho (e.g. "Q06 — thiếu hình").`);
      }
    }

    parsedQuestions.push({
      id,
      skill_node_id: get('ky_nang'),
      skill_title_vi: get('ten_ky_nang_vi'),
      skill_title_en: get('ten_ky_nang_en'),
      grade,
      strand: STRAND_TO_KEY[get('mang').toLowerCase()] ?? 'physics',
      level,
      curriculum_tags: tags,
      stem_en: stemEn,
      stem_vi: stemVi,
      options_json: opts,
      correct_key: correctKey,
      distractors_json: distractors,
      vocab_keys: get('tu_vung').split('|').map((s) => s.trim()).filter(Boolean),
      socratic_json: hints,
      svg_markup: get('hinh_svg') || null,
      lab_id: get('lab') || null,
      audit_source: source,
      question_origin: rawOrigin,
      usage_type: rawOrigin === 'practice_variant' ? 'practice' : rawOrigin === 'original' ? 'both' : 'exam',
      exam_slot: examSlot,
      missing_reason: rawOrigin === 'reconstructed' ? missingReason : null,
      replaces_ref: rawOrigin === 'reconstructed' ? replacesRef : '',
    });
  }

  let glossaryCount = 0;
  const parsedGlossary = [];
  if (glossaryPath) {
    const gText = fs.readFileSync(glossaryPath, 'utf8');
    const gName = path.basename(glossaryPath);
    for (const p of FORBIDDEN_PATTERNS) {
      if (p.regex.test(gText)) {
        errors.push(`${gName}: Clean-room violation — detected ${p.label}.`);
      }
    }
    const gRows = parseCsv(gText);
    const gHeader = (gRows[0] ?? []).map((h) => h.trim().toLowerCase());
    const gMissing = GLOSSARY_COLUMNS.filter((c) => !gHeader.includes(c));
    if (gMissing.length > 0) errors.push(`${gName}: Missing columns: ${gMissing.join(', ')}`);

    const seenTerms = new Set();
    const gi = (col) => gHeader.indexOf(col);
    for (let r = 1; r < gRows.length; r++) {
      const cells = gRows[r];
      const term = (cells[gi('tu')] ?? '').trim();
      if (!term) {
        errors.push(`${gName} [row ${r + 1}]: Missing tu.`);
        continue;
      }
      if (seenTerms.has(term.toLowerCase())) {
        errors.push(`${gName} [row ${r + 1}]: Duplicate term "${term}".`);
      }
      seenTerms.add(term.toLowerCase());
      glossaryCount++;
      parsedGlossary.push({
        term,
        ipa: (cells[gi('phien_am')] ?? '').trim(),
        vi: (cells[gi('nghia_vi')] ?? '').trim(),
        strand: (cells[gi('mang')] ?? '').trim(),
        explain_vi: (cells[gi('giai_thich')] ?? '').trim(),
        example_vi: (cells[gi('vi_du')] ?? '').trim(),
      });
    }
  }

  const dist = checkDistribution(correctKeys);
  for (const issue of dist.issues) {
    warnings.push(`Answer distribution: ${issue}`);
  }

  if (sqlOut && errors.length === 0) {
    const lines = [
      '-- Auto-generated idempotent draft staging SQL (scripts/validate-mined-batch.mjs)',
      '-- Always inserts with qa_status = \'draft\' and ON CONFLICT DO NOTHING.',
      '',
    ];

    const skillNodes = new Map();
    for (const q of parsedQuestions) {
      if (q.skill_node_id && !skillNodes.has(q.skill_node_id)) {
        skillNodes.set(q.skill_node_id, {
          id: q.skill_node_id,
          title_vi: q.skill_title_vi || q.skill_node_id,
          title_en: q.skill_title_en || q.skill_node_id,
          strand: q.strand,
          grade: q.grade,
        });
      }
    }

    for (const node of skillNodes.values()) {
      lines.push(
        `INSERT INTO public.skill_nodes (id, title_vi, title_en, strand, grade) VALUES (${sqlLiteral(node.id)}, ${sqlLiteral(node.title_vi)}, ${sqlLiteral(node.title_en)}, ${sqlLiteral(node.strand)}, ${node.grade}) ON CONFLICT (id) DO NOTHING;`,
      );
    }
    if (skillNodes.size > 0) lines.push('');

    for (const g of parsedGlossary) {
      lines.push(
        `INSERT INTO public.glossary_terms (term, ipa, vi, strand, explain_vi, example_vi) VALUES (${sqlLiteral(g.term)}, ${sqlLiteral(g.ipa)}, ${sqlLiteral(g.vi)}, ${sqlLiteral(g.strand)}, ${sqlLiteral(g.explain_vi)}, ${sqlLiteral(g.example_vi)}) ON CONFLICT (term) DO NOTHING;`,
      );
    }
    if (parsedGlossary.length > 0) lines.push('');

    for (const q of parsedQuestions) {
      lines.push(
        `INSERT INTO public.questions (id, skill_node_id, grade, strand, level, curriculum_tags, stem_en, stem_vi, options_json, correct_key, distractors_json, vocab_keys, socratic_json, svg_markup, lab_id, audit_source, question_origin, usage_type, source_file, exam_slot, missing_reason, replaces_ref, access_tier, qa_status) VALUES (` +
          `${sqlLiteral(q.id)}, ${sqlLiteral(q.skill_node_id)}, ${q.grade}, ${sqlLiteral(q.strand)}, ${sqlLiteral(q.level)}, ${sqlTextArray(q.curriculum_tags)}, ` +
          `${sqlLiteral(q.stem_en)}, ${sqlLiteral(q.stem_vi)}, ${sqlLiteral(JSON.stringify(q.options_json))}::jsonb, ${sqlLiteral(q.correct_key)}, ${sqlLiteral(JSON.stringify(q.distractors_json))}::jsonb, ` +
          `${sqlTextArray(q.vocab_keys)}, ${sqlLiteral(JSON.stringify(q.socratic_json))}::jsonb, ${sqlLiteral(q.svg_markup)}, ${sqlLiteral(q.lab_id)}, ${sqlLiteral(q.audit_source)}, ` +
          `${sqlLiteral(q.question_origin)}, ${sqlLiteral(q.usage_type)}, ${sqlLiteral(q.audit_source)}, ${q.exam_slot ?? 'NULL'}, ${sqlLiteral(q.missing_reason)}, ${sqlLiteral(q.replaces_ref)}, 'free', 'draft') ON CONFLICT (id) DO NOTHING;`,
      );
    }

    fs.mkdirSync(path.dirname(sqlOut), { recursive: true });
    fs.writeFileSync(sqlOut, `${lines.join('\n')}\n`, 'utf8');
    console.log(`Generated idempotent draft SQL: ${sqlOut}`);
  }

  printReportAndExit(errors, warnings, dist, parsedQuestions.length, glossaryCount);
}

function printReportAndExit(errors, warnings, dist, qCount, gCount) {
  console.log('=== SciBee Mined Batch Validator ===');
  console.log(`Questions: ${qCount} | Glossary terms: ${gCount}`);
  console.log(
    `Answer distribution: A=${dist.counts.A}, B=${dist.counts.B}, C=${dist.counts.C}, D=${dist.counts.D} | maxRun=${dist.maxConsecutiveSame} | cyclic=${dist.hasCyclic}`,
  );

  if (warnings.length > 0) {
    console.log(`\nWarnings (${warnings.length}):`);
    for (const w of warnings) console.log(`  [WARN] ${w}`);
  }
  if (errors.length > 0) {
    console.log(`\nErrors (${errors.length}):`);
    for (const e of errors) console.log(`  [FAIL] ${e}`);
    console.log('\nRESULT: FAIL');
    process.exit(1);
  }
  console.log('\nRESULT: PASS');
  process.exit(0);
}

main();
