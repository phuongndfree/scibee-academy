import { describe, expect, it } from 'vitest';
import {
  auditQuestionForQa,
  buildAiVerifierPrompt,
  isFastTrackPublishable,
  type QuestionQaInput,
} from '../qaAudit';

function makeValidQuestion(overrides: Partial<QuestionQaInput> = {}): QuestionQaInput {
  return {
    id: 'PHY-PP-01',
    stem_en: 'Which material is a good electrical conductor?',
    options_json: [
      { key: 'A', en: 'Rubber', vi: 'Cao su' },
      { key: 'B', en: 'Copper', vi: 'Đồng' },
      { key: 'C', en: 'Glass', vi: 'Thủy tinh' },
      { key: 'D', en: 'Plastic', vi: 'Nhựa' },
    ],
    correct_key: 'B',
    distractors_json: {
      A: 'Rubber is an insulator.',
      B: 'Copper is a metal conductor.',
      C: 'Glass is an insulator.',
      D: 'Plastic is an insulator.',
    },
    vocab_keys: ['conductor'],
    socratic_json: ['Think about wires inside a plug.', 'Which option is a metal?'],
    curriculum_tags: ['HKISO', 'IKSC'],
    source_file: 'iksc_2025_p4.pdf',
    question_origin: 'past_paper',
    usage_type: 'exam',
    ai_verifier_json: null,
    ...overrides,
  };
}

describe('qaAudit', () => {
  it('marks clean past_paper question as fast-track publishable', () => {
    const q = makeValidQuestion();
    const flags = auditQuestionForQa(q, ['conductor']);
    expect(flags).toEqual([]);
    expect(isFastTrackPublishable(q, flags)).toBe(true);
  });

  it('catches broken OCR char, duplicate options, and blank stem as errors', () => {
    const q = makeValidQuestion({
      stem_en: 'Water formula is H\uFFFD0?',
      options_json: [
        { key: 'A', en: 'Copper', vi: '' },
        { key: 'B', en: 'copper', vi: '' },
        { key: 'C', en: 'Glass', vi: '' },
        { key: 'D', en: 'Wood', vi: '' },
      ],
    });
    const flags = auditQuestionForQa(q, ['conductor']);
    expect(flags.map((f) => f.code)).toContain('ocr_broken_char');
    expect(flags.map((f) => f.code)).toContain('duplicate_option');
    expect(isFastTrackPublishable(q, flags)).toBe(false);
  });

  it('warns when vocab_keys or distractor explanations or source_file are missing', () => {
    const q = makeValidQuestion({
      vocab_keys: ['conductor', 'missing_word'],
      distractors_json: { A: 'ok', B: '', C: 'ok', D: '' },
      source_file: '',
    });
    const flags = auditQuestionForQa(q, ['conductor']);
    const codes = flags.map((f) => f.code);
    expect(codes).toContain('missing_glossary');
    expect(codes).toContain('missing_distractors');
    expect(codes).toContain('missing_source_file');
    expect(flags.every((f) => f.severity === 'warn')).toBe(true);
  });

  it('blocks fast-track publish for unverified practice_variant and allows when verified', () => {
    const unverified = makeValidQuestion({
      question_origin: 'practice_variant',
      usage_type: 'practice',
      ai_verifier_json: null,
    });
    const flags1 = auditQuestionForQa(unverified, ['conductor']);
    expect(flags1.map((f) => f.code)).toContain('missing_ai_verifier');
    expect(isFastTrackPublishable(unverified, flags1)).toBe(false);

    const risky = makeValidQuestion({
      question_origin: 'practice_variant',
      ai_verifier_json: { verified: false, secondCorrectRisk: true, notes: ['C could also apply.'] },
    });
    const flags2 = auditQuestionForQa(risky, ['conductor']);
    expect(flags2.map((f) => f.code)).toContain('second_correct_risk');
    expect(isFastTrackPublishable(risky, flags2)).toBe(false);

    const verified = makeValidQuestion({
      question_origin: 'practice_variant',
      usage_type: 'practice',
      ai_verifier_json: { verified: true, secondCorrectRisk: false, notes: ['All distractors strictly false.'] },
    });
    const flags3 = auditQuestionForQa(verified, ['conductor']);
    expect(flags3).toEqual([]);
    expect(isFastTrackPublishable(verified, flags3)).toBe(true);
  });

  it('enforces missing_reason, replaces_ref, and AI Verifier for reconstructed questions', () => {
    const missingMeta = makeValidQuestion({
      question_origin: 'reconstructed',
      missing_reason: null,
      replaces_ref: '',
      ai_verifier_json: null,
    });
    const f1 = auditQuestionForQa(missingMeta, ['conductor']);
    expect(f1.map((f) => f.code)).toContain('missing_reconstruction_reason');
    expect(f1.map((f) => f.code)).toContain('missing_ai_verifier');
    expect(isFastTrackPublishable(missingMeta, f1)).toBe(false);

    const verifiedRecon = makeValidQuestion({
      question_origin: 'reconstructed',
      missing_reason: 'missing_diagram_or_table',
      replaces_ref: 'Q06 — thiếu hình minh họa mạch điện gốc',
      ai_verifier_json: { verified: true, secondCorrectRisk: false, notes: ['Unambiguous replacement.'] },
    });
    const f2 = auditQuestionForQa(verifiedRecon, ['conductor']);
    expect(f2).toEqual([]);
    expect(isFastTrackPublishable(verifiedRecon, f2)).toBe(true);
  });

  it('builds structured copy-ready AI Verifier prompt', () => {
    const prompt = buildAiVerifierPrompt(makeValidQuestion());
    expect(prompt).toContain('PHY-PP-01');
    expect(prompt).toContain('B: Copper');
    expect(prompt).toContain('secondCorrectRisk');
  });
});
