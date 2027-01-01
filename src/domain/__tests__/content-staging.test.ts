import { describe, expect, it } from 'vitest';
import {
  validateStagingGlossaryCsv,
  validateStagingQuestionsCsv,
} from '../contentStaging';
import { ANSWER_KEYS, GLOSSARY_COLUMNS, QUESTION_COLUMNS, readImport } from '../questionsCsv';

const questionFiles = import.meta.glob<string>('../../../content-staging/questions/*.csv', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const glossaryFiles = import.meta.glob<string>('../../../content-staging/glossary/*.csv', {
  query: '?raw',
  import: 'default',
  eager: true,
});

describe('Automated CI validator for content-staging/ (Zero-PDF Clean-Room)', () => {
  it('validates every CSV file in content-staging/questions/', () => {
    const entries = Object.entries(questionFiles);
    expect(entries.length).toBeGreaterThanOrEqual(1);

    for (const [path, csvText] of entries) {
      const errors = validateStagingQuestionsCsv(csvText, path);
      expect(errors, errors.join('\n')).toEqual([]);
    }
  });

  it('validates every CSV file in content-staging/glossary/', () => {
    const entries = Object.entries(glossaryFiles);
    expect(entries.length).toBeGreaterThanOrEqual(1);

    for (const [path, csvText] of entries) {
      const errors = validateStagingGlossaryCsv(csvText, path);
      expect(errors, errors.join('\n')).toEqual([]);
    }
  });

  it('verifies pilot pack g4-5_hkiso_iksc_pilot.csv covers all 5 strands (>=20 Qs, >=30 terms)', () => {
    const qEntry = Object.entries(questionFiles).find(([p]) => p.endsWith('g4-5_hkiso_iksc_pilot.csv'));
    const gEntry = Object.entries(glossaryFiles).find(([p]) => p.endsWith('g4-5_hkiso_iksc_pilot.csv'));
    expect(qEntry).toBeDefined();
    expect(gEntry).toBeDefined();

    const qParsed = readImport(qEntry![1]);
    expect(qParsed.kind).toBe('questions');
    if (qParsed.kind === 'questions') {
      expect(qParsed.rows.length).toBeGreaterThanOrEqual(20);
      const strands = new Set(qParsed.rows.map((r) => r.strand));
      expect(strands.size).toBe(5);
      expect(qParsed.rows.every((r) => r.grade === 4 || r.grade === 5)).toBe(true);
      expect(qParsed.rows.every((r) => r.level !== 'L3')).toBe(true);
    }

    const gParsed = readImport(gEntry![1]);
    expect(gParsed.kind).toBe('glossary');
    if (gParsed.kind === 'glossary') {
      expect(gParsed.rows.length).toBeGreaterThanOrEqual(30);
    }
  });

  it('catches clean-room leaks, missing explanations, and L3 in Grade 1-3', () => {
    const header = QUESTION_COLUMNS.join(',');
    const badRow = [
      'TST-01', 'Vật lý', 'Điện', 'PHY-T1', 'Kỹ năng', 'Skill', '2', 'L3', 'IKSC',
      'See https://drive.google.com/file/d/abc/demo.pdf', 'Xem câu hỏi',
      'A', 'A', 'B', 'B', 'C', 'C', 'D', 'D',
      'A', 'Giải A', 'Giải B', 'Giải C', '',
      'circuit', 'Gợi ý 1', '', '', 'SciBee Test', '', '', '',
    ].join(',');
    const errs = validateStagingQuestionsCsv(`${header}\n${badRow}\n`, 'bad.csv');
    expect(errs.some((e) => e.includes('drive\\.google\\.com'))).toBe(true);
    expect(errs.some((e) => e.includes('\\.pdf'))).toBe(true);
    expect(errs.some((e) => e.includes('giai_d'))).toBe(true);
    expect(errs.some((e) => e.includes('Socratic'))).toBe(true);
    expect(errs.some((e) => e.includes('L3'))).toBe(true);

    const gHeader = GLOSSARY_COLUMNS.join(',');
    const badGloss = `${gHeader}\ncell,/sɛl/,tế bào,Sinh học,,`;
    const gErrs = validateStagingGlossaryCsv(badGloss, 'bad_glossary.csv');
    expect(gErrs.some((e) => e.includes('giai_thich'))).toBe(true);
  });

  it('guards against unbalanced, clumped, or cyclic A/B/C/D answer patterns across all content-staging/questions/*.csv', () => {
    const CYCLIC_BAD_8 = [
      'ABCDABCD', 'BCDABCDA', 'CDABCDAB', 'DABCDABC',
      'DCBADCBA', 'CBADCBAD', 'BADCBADC', 'ADCBADCB',
    ];
    for (const [path, csvText] of Object.entries(questionFiles)) {
      const parsed = readImport(csvText);
      expect(parsed.kind, path).toBe('questions');
      if (parsed.kind !== 'questions') continue;

      const seq = parsed.rows.map((r) => r.correct_key);
      if (seq.length < 12) continue;

      for (const key of ANSWER_KEYS) {
        const count = seq.filter((k) => k === key).length;
        const ratio = count / seq.length;
        expect(ratio, `${path}: key ${key} count=${count}/${seq.length} too low`).toBeGreaterThanOrEqual(0.15);
        expect(ratio, `${path}: key ${key} count=${count}/${seq.length} too high`).toBeLessThanOrEqual(0.4);
      }

      let maxRun = 1;
      let run = 1;
      let fwdSteps = 0;
      let revSteps = 0;
      for (let i = 1; i < seq.length; i++) {
        if (seq[i] === seq[i - 1]) {
          run++;
          if (run > maxRun) maxRun = run;
        } else {
          run = 1;
        }
        const prev = ANSWER_KEYS.indexOf(seq[i - 1]);
        const cur = ANSWER_KEYS.indexOf(seq[i]);
        if (cur === (prev + 1) % 4) fwdSteps++;
        if (cur === (prev + 3) % 4) revSteps++;
      }
      expect(maxRun, `${path}: too many consecutive identical answers (${seq.join('')})`).toBeLessThanOrEqual(3);

      const joined = seq.join('');
      for (const pat of CYCLIC_BAD_8) {
        expect(joined.includes(pat), `${path}: cyclic pattern "${pat}" detected`).toBe(false);
      }
      expect(fwdSteps / (seq.length - 1), `${path}: forward cyclic ratio too high`).toBeLessThan(0.6);
      expect(revSteps / (seq.length - 1), `${path}: reverse cyclic ratio too high`).toBeLessThan(0.6);
    }
  });
});
