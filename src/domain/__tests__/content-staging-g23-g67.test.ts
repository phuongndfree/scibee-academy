import { describe, expect, it } from 'vitest';
import { GLOSSARY } from '../../data/glossary';
import { ANSWER_KEYS, GLOSSARY_COLUMNS, parseCsv, QUESTION_COLUMNS, readImport } from '../questionsCsv';

const load = (files: Record<string, string>) =>
  Object.fromEntries(Object.entries(files).map(([path, text]) => [path.split('/').pop()!, text]));
const questions = load(import.meta.glob<string>('../../../content-staging/questions/*.csv', { query: '?raw', import: 'default', eager: true }));
const glossary = load(import.meta.glob<string>('../../../content-staging/glossary/*.csv', { query: '?raw', import: 'default', eager: true }));
const mined = load(import.meta.glob<string>('../../../content-staging/mined/*glossary*.csv', { query: '?raw', import: 'default', eager: true }));

const PACKS = [
  { q: 'g2-3_hkiso_iksc.csv', g: 'g2-3_science_core.csv', grades: [2, 3], levels: ['L1', 'L2'], minQ: 20, minTerms: 30 },
  { q: 'g6-7_hkiso_imso.csv', g: 'g6-7_bio_imso.csv', grades: [6, 7], levels: ['L2', 'L3'], minQ: 20, minTerms: 30 },
  { q: 'g2-3_hkiso_iksc_b2.csv', g: 'g2-3_science_core_b2.csv', grades: [2, 3], levels: ['L1', 'L2'], minQ: 40, minTerms: 20 },
  { q: 'g6-7_hkiso_imso_b2.csv', g: 'g6-7_bio_imso_b2.csv', grades: [6, 7], levels: ['L1', 'L2', 'L3'], minQ: 40, minTerms: 20 },
];
const questionRows = (text: string) => {
  const parsed = readImport(text);
  return parsed.kind === 'questions' ? parsed.rows : [];
};
const terms = (text: string) => {
  const parsed = readImport(text);
  return parsed.kind === 'glossary' ? parsed.rows.map((r) => r.term) : [];
};
const duplicates = (list: string[]) => list.filter((v, i) => list.indexOf(v) !== i);

describe('Gói Khối 2–3 và 6–7 trong content-staging/', () => {
  // readImport tự đoán khi ô lệch cột (đáp án sai thành 'A'), nên phải soát trên ô thô.
  it.each(PACKS)('$q: mỗi dòng đủ cột, đáp án A–D, chỉ đáp án đúng được giải là "Đúng"', ({ q, g }) => {
    const [head, ...body] = parseCsv(questions[q]);
    expect(head).toEqual(QUESTION_COLUMNS);
    for (const cells of body) {
      expect(cells.length, cells[0]).toBe(QUESTION_COLUMNS.length);
      const row = Object.fromEntries(head.map((name, i) => [name, cells[i]]));
      expect(ANSWER_KEYS, cells[0]).toContain(row.dap_an);
      for (const key of ANSWER_KEYS) {
        expect(row[`giai_${key.toLowerCase()}`], `${cells[0]} ${key}`).toMatch(key === row.dap_an ? /^Đúng — / : /^Sai — /);
      }
      expect(new Set(ANSWER_KEYS.map((k) => row[`${k.toLowerCase()}_en`])).size, cells[0]).toBe(4);
    }
    for (const cells of parseCsv(glossary[g])) expect(cells.length, cells[0]).toBe(GLOSSARY_COLUMNS.length);
  });

  it.each(PACKS)('$q: đủ số câu, 5 trụ cột, đúng lớp và mức; đáp án đúng rải đều', ({ q, g, grades, levels, minQ, minTerms }) => {
    const rows = questionRows(questions[q]);
    expect(rows.length).toBeGreaterThanOrEqual(minQ);
    expect(terms(glossary[g]).length).toBeGreaterThanOrEqual(minTerms);
    expect(new Set(rows.map((r) => r.strand)).size).toBe(5);
    expect(rows.filter((r) => !grades.includes(r.grade) || !levels.includes(r.level))).toEqual([]);
    for (const key of ANSWER_KEYS) {
      expect(rows.filter((r) => r.correct_key === key).length, key).toBeLessThanOrEqual(rows.length * 0.4);
    }
    if (q.endsWith('_b2.csv')) {
      expect(rows.filter((r) => r.socratic_json.length < 3).map((r) => r.id), `${q} missing goi_y_3`).toEqual([]);
    }
  });

  it('không trùng mã câu, mã kỹ năng hay thuật ngữ với gói khác; từ vựng nào cũng tra được', () => {
    const all = Object.values(questions).flatMap(questionRows);
    expect(duplicates(all.map((r) => r.id))).toEqual([]);
    expect(duplicates(all.map((r) => r.skill_node_id))).toEqual([]);

    const staged = Object.values(glossary).flatMap(terms);
    expect(duplicates(staged)).toEqual([]);
    const minedTerms = Object.values(mined).flatMap(terms);
    expect(minedTerms.length).toBeGreaterThan(0);
    // Nạp Cloud là ghi đè theo từ, nên lô mới không được định nghĩa lại từ đã có trong mined/.
    for (const { g } of PACKS.filter((p) => p.g.endsWith('_b2.csv'))) {
      expect(terms(glossary[g]).filter((t) => minedTerms.includes(t)), g).toEqual([]);
    }
    const known = new Set([...staged, ...minedTerms, ...Object.keys(GLOSSARY)]);
    for (const { q, g } of PACKS) {
      expect(questionRows(questions[q]).flatMap((r) => r.vocab_keys).filter((v) => !known.has(v))).toEqual([]);
      expect(terms(glossary[g]).filter((t) => t in GLOSSARY)).toEqual([]);
    }
  });
});
