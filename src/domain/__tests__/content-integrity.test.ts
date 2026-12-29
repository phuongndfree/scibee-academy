import { describe, expect, it } from 'vitest';
import { ALL_QUESTIONS, GLOSSARY } from '../../data';
import { extractGlossaryTags, GlossaryEntrySchema, QuestionSchema } from '../schemas';
import type { StrandKey } from '../../types';

describe('content integrity — ALL_QUESTIONS & GLOSSARY contract', () => {
  it('has exactly 30 unique questions with 6 per strand across all 5 strands', () => {
    expect(ALL_QUESTIONS.length).toBe(30);

    const ids = new Set(ALL_QUESTIONS.map((q) => q.id));
    expect(ids.size).toBe(30);

    const expectedStrands: StrandKey[] = ['physics', 'biology', 'chemistry', 'earth', 'space'];
    for (const strand of expectedStrands) {
      const count = ALL_QUESTIONS.filter((q) => q.strandKey === strand).length;
      expect(count, `Expected 6 questions for strand ${strand}`).toBe(6);
    }
  });

  it('validates every question against strict QuestionSchema', () => {
    for (const q of ALL_QUESTIONS) {
      const parsed = QuestionSchema.safeParse(q);
      expect(
        parsed.success,
        `Question ${q.id} failed schema: ${!parsed.success ? parsed.error.message : ''}`
      ).toBe(true);
    }
  });

  it('ensures every [[term]] glossary marker in enHtml exists in GLOSSARY (case-insensitive)', () => {
    const glossaryKeysLower = new Set(Object.keys(GLOSSARY).map((k) => k.toLowerCase()));
    const missing: string[] = [];

    for (const q of ALL_QUESTIONS) {
      const tags = extractGlossaryTags(q.enHtml);
      for (const term of tags) {
        if (!glossaryKeysLower.has(term.toLowerCase())) {
          missing.push(`${q.id}: [[${term}]]`);
        }
      }
    }

    expect(missing, `Missing glossary terms: ${missing.join(', ')}`).toEqual([]);
  });

  it('validates every glossary entry against GlossaryEntrySchema', () => {
    const entries = Object.entries(GLOSSARY);
    expect(entries.length).toBeGreaterThanOrEqual(40);
    for (const [term, entry] of entries) {
      const parsed = GlossaryEntrySchema.safeParse(entry);
      expect(
        parsed.success,
        `Glossary term "${term}" failed schema: ${!parsed.success ? parsed.error.message : ''}`
      ).toBe(true);
    }
  });
});
