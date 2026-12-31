import { describe, expect, it } from 'vitest';
import { mapApprovedFreeQuestions, type RawQuestionRow } from '../catalogMapper';
import type { LabId, StrandKey } from '../../types';

const STRAND_LABELS: Record<StrandKey, string> = {
  physics: 'Vật lý',
  biology: 'Sinh học',
  chemistry: 'Hóa học',
  earth: 'Trái đất',
  space: 'Thiên văn',
};

const LAB_LABELS: Partial<Record<LabId, string>> = {
  circuit: '⚡ Lab Mạch điện',
  lever: '⚖ Lab Đòn bẩy',
};

function makeRawRow(overrides: Partial<RawQuestionRow> = {}): RawQuestionRow {
  return {
    id: 'PHY-B1-01',
    skill_node_id: 'PHY-MAT-01',
    grade: 4,
    strand: 'physics',
    level: 'L1',
    curriculum_tags: ['HKISO', 'IKSC'],
    lab_id: null,
    stem_en: 'Aluminium is malleable while glass is brittle.',
    stem_vi: 'Nhôm dễ dát mỏng còn thủy tinh giòn.',
    options_json: [
      { key: 'A', en: 'Wood', vi: 'Gỗ' },
      { key: 'B', en: 'Copper', vi: 'Đồng' },
      { key: 'C', en: 'Glass', vi: 'Thủy tinh' },
      { key: 'D', en: 'Plastic', vi: 'Nhựa' },
    ],
    correct_key: 'B',
    distractors_json: { A: 'Sai', B: 'Đúng', C: 'Sai', D: 'Sai' },
    vocab_keys: ['malleable', 'brittle'],
    socratic_json: ['Think about metal wires.'],
    audit_source: 'SciBee Clean-Room',
    svg_markup: null,
    qa_status: 'approved',
    access_tier: 'free',
    question_origin: 'past_paper',
    usage_type: 'exam',
    source_file: 'content-staging/questions/g4-5_phys_chem_b1.csv',
    ...overrides,
  };
}

describe('mapApprovedFreeQuestions — public student safety gate', () => {
  it('strictly excludes draft, teacher_reviewed, and paid questions', () => {
    const rows = [
      makeRawRow({ id: 'Q-DRAFT', qa_status: 'draft' }),
      makeRawRow({ id: 'Q-REVIEW', qa_status: 'teacher_reviewed' }),
      makeRawRow({ id: 'Q-PAID', qa_status: 'approved', access_tier: 'paid' }),
      makeRawRow({ id: 'Q-LIVE', qa_status: 'approved', access_tier: 'free' }),
    ];

    const mapped = mapApprovedFreeQuestions(rows, STRAND_LABELS, LAB_LABELS);
    expect(mapped.map((q) => q.id)).toEqual(['Q-LIVE']);
  });

  it('maps valid approved free rows without svg or brackets cleanly with metadata', () => {
    const mapped = mapApprovedFreeQuestions(
      [makeRawRow({ lab_id: 'lever', grade: 5 })],
      STRAND_LABELS,
      LAB_LABELS
    );

    expect(mapped).toHaveLength(1);
    expect(mapped[0]).toMatchObject({
      id: 'PHY-B1-01',
      grade: 5,
      strandKey: 'physics',
      strandLabel: 'Vật lý',
      labTarget: 'lever',
      labBtnLabel: '⚖ Lab Đòn bẩy',
      svg: '',
      questionOrigin: 'past_paper',
      usageType: 'exam',
      sourceFile: 'content-staging/questions/g4-5_phys_chem_b1.csv',
    });
  });

  it('drops malformed rows safely without throwing', () => {
    const rows = [
      makeRawRow({ id: 'BAD-STEM', stem_en: '   ' }),
      makeRawRow({ id: 'BAD-STRAND', strand: 'music' }),
      makeRawRow({ id: 'BAD-KEY', correct_key: 'E' }),
      makeRawRow({
        id: 'BAD-3OPTS',
        options_json: [
          { key: 'A', en: 'One', vi: '' },
          { key: 'B', en: 'Two', vi: '' },
          { key: 'C', en: 'Three', vi: '' },
        ],
      }),
      makeRawRow({
        id: 'BAD-BLANK-OPT',
        options_json: [
          { key: 'A', en: 'One', vi: '' },
          { key: 'B', en: '  ', vi: '' },
          { key: 'C', en: 'Three', vi: '' },
          { key: 'D', en: 'Four', vi: '' },
        ],
      }),
      makeRawRow({ id: 'GOOD-ONE' }),
    ];

    const mapped = mapApprovedFreeQuestions(rows, STRAND_LABELS, LAB_LABELS);
    expect(mapped.map((q) => q.id)).toEqual(['GOOD-ONE']);
  });
});
