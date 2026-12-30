import { findCleanroomViolations } from './exams/catalog';
import { ANSWER_KEYS, GLOSSARY_COLUMNS, parseCsv, QUESTION_COLUMNS, readImport } from './questionsCsv';

function checkCleanroom(text: string, filename: string): string[] {
  const leaks = findCleanroomViolations(text);
  return leaks.map((pattern) => `${filename}: Vi phạm Clean-room (khớp mẫu cấm "${pattern}")`);
}

function checkColumnCounts(csvText: string, expectedCols: number, filename: string): string[] {
  const errs: string[] = [];
  const rows = parseCsv(csvText);
  rows.forEach((cells, idx) => {
    if (idx === 0) return;
    if (cells.length !== expectedCols) {
      errs.push(`${filename} [dòng ${idx + 1}]: Có ${cells.length} cột nhưng chuẩn là ${expectedCols} cột (kiểm tra dấu phẩy chưa bọc ngoặc kép).`);
    }
  });
  return errs;
}

/**
 * Validates a clean-room questions CSV inside content-staging/questions/.
 * Returns an array of human-readable error strings (empty array = PASS).
 */
export function validateStagingQuestionsCsv(csvText: string, filename: string): string[] {
  const errors: string[] = [
    ...checkCleanroom(csvText, filename),
    ...checkColumnCounts(csvText, QUESTION_COLUMNS.length, filename),
  ];

  let parsed;
  try {
    parsed = readImport(csvText);
  } catch (err) {
    errors.push(`${filename}: Lỗi parse CSV — ${err instanceof Error ? err.message : String(err)}`);
    return errors;
  }

  if (parsed.kind !== 'questions') {
    errors.push(`${filename}: File nằm trong questions/ nhưng thiếu bộ cột QUESTION_COLUMNS.`);
    return errors;
  }

  const seenIds = new Set<string>();
  parsed.rows.forEach((row, idx) => {
    const tag = `${filename} [dòng ${idx + 2} · ${row.id || 'không mã'}]`;
    if (!row.id) errors.push(`${tag}: Thiếu ma_cau.`);
    else if (seenIds.has(row.id)) errors.push(`${tag}: Trùng ma_cau "${row.id}".`);
    seenIds.add(row.id);

    if (!row.stem_en) errors.push(`${tag}: Thiếu de_en.`);
    if (!row.stem_vi) errors.push(`${tag}: Thiếu de_vi.`);
    if (!row.curriculum_tags.length) errors.push(`${tag}: Thiếu ky_thi (cần ít nhất 1 tag như HKISO|IKSC).`);
    if (!row.audit_source) errors.push(`${tag}: Thiếu nguon (bắt buộc nguồn kiểm chứng Clean-room).`);

    for (const opt of row.options_json) {
      if (!opt.en) errors.push(`${tag}: Thiếu đáp án ${opt.key} (EN).`);
      if (!opt.vi) errors.push(`${tag}: Thiếu đáp án ${opt.key} (VI).`);
    }

    for (const key of ANSWER_KEYS) {
      if (!row.distractors_json[key]) {
        errors.push(`${tag}: Thiếu giải thích đáp án giai_${key.toLowerCase()}.`);
      }
    }

    if (row.socratic_json.length < 2) {
      errors.push(`${tag}: Cần ít nhất 2 gợi ý Socratic (goi_y_1..3).`);
    }

    if (row.grade <= 3 && row.level === 'L3') {
      errors.push(`${tag}: Không đưa câu mức L3 vào khối Tiểu học nhỏ (Lớp 1–3).`);
    }
  });

  return errors;
}

/**
 * Validates a clean-room glossary CSV inside content-staging/glossary/.
 * Returns an array of human-readable error strings (empty array = PASS).
 */
export function validateStagingGlossaryCsv(csvText: string, filename: string): string[] {
  const errors: string[] = [
    ...checkCleanroom(csvText, filename),
    ...checkColumnCounts(csvText, GLOSSARY_COLUMNS.length, filename),
  ];

  let parsed;
  try {
    parsed = readImport(csvText);
  } catch (err) {
    errors.push(`${filename}: Lỗi parse CSV — ${err instanceof Error ? err.message : String(err)}`);
    return errors;
  }

  if (parsed.kind !== 'glossary') {
    errors.push(`${filename}: File nằm trong glossary/ nhưng thiếu bộ cột GLOSSARY_COLUMNS.`);
    return errors;
  }

  const seenTerms = new Set<string>();
  parsed.rows.forEach((row, idx) => {
    const tag = `${filename} [dòng ${idx + 2} · ${row.term || 'không từ'}]`;
    if (!row.term) errors.push(`${tag}: Thiếu tu.`);
    else if (seenTerms.has(row.term)) errors.push(`${tag}: Trùng thuật ngữ "${row.term}".`);
    seenTerms.add(row.term);

    if (!row.ipa) errors.push(`${tag}: Thiếu phien_am.`);
    if (!row.vi) errors.push(`${tag}: Thiếu nghia_vi.`);
    if (!row.strand) errors.push(`${tag}: Thiếu mang.`);
    if (!row.explain_vi) errors.push(`${tag}: Thiếu giai_thich.`);
    if (!row.example_vi) errors.push(`${tag}: Thiếu vi_du.`);
  });

  return errors;
}
