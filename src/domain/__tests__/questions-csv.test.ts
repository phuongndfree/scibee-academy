import { describe, expect, it } from 'vitest';
import { parseCsv, readImport, templateCsv } from '../questionsCsv';

describe('questionsCsv — Vietnamese Excel CSV importer', () => {
  it('parses semicolon-delimited CSV with multiline quoted cells', () => {
    const csv = '\uFEFFma_cau;de_vi\r\n"Q1";"Dòng 1\nDòng 2 ""đặc biệt"""';
    const rows = parseCsv(csv);
    expect(rows).toEqual([
      ['ma_cau', 'de_vi'],
      ['Q1', 'Dòng 1\nDòng 2 "đặc biệt"'],
    ]);
  });

  it('round-trips templateCsv("questions") cleanly through readImport()', () => {
    const result = readImport(templateCsv('questions'));
    expect(result.kind).toBe('questions');
    if (result.kind === 'questions') {
      expect(result.rows.length).toBe(1);
      expect(result.rows[0].id).toBe('PHY-CSV-01');
      expect(result.rows[0].strand).toBe('physics');
      expect(result.rows[0].correct_key).toBe('B');
      expect(result.rows[0].curriculum_tags).toEqual(['VANDA', 'IKSC']);
    }
  });

  it('round-trips templateCsv("glossary") cleanly through readImport()', () => {
    const result = readImport(templateCsv('glossary'));
    expect(result.kind).toBe('glossary');
    if (result.kind === 'glossary') {
      expect(result.rows[0].term).toBe('friction');
      expect(result.rows[0].vi).toBe('lực ma sát');
    }
  });

  it('throws clear Vietnamese error when required columns are missing', () => {
    expect(() => readImport('col_a,col_b\n1,2')).toThrow(/File thiếu cột/);
  });
});
