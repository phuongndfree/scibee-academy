import { z } from 'zod';

export const StrandKeySchema = z.enum(['physics', 'biology', 'chemistry', 'earth', 'space']);
export const OptionKeySchema = z.enum(['A', 'B', 'C', 'D']);

export const QuestionOptionSchema = z.object({
  key: OptionKeySchema,
  en: z.string().min(1),
  vi: z.string().min(1),
});

export const QuestionSchema = z.object({
  id: z.string().min(2),
  skillNode: z.string().min(2),
  strandKey: StrandKeySchema,
  strandLabel: z.string().min(1),
  level: z.enum(['L1', 'L2', 'L3']),
  tags: z.array(z.string().min(1)).min(1),
  labTarget: z.enum(['circuit', 'lever', 'eclipse', 'photosynthesis', 'separation', 'water_cycle', 'optics', 'human_body']).optional(),
  labBtnLabel: z.string().optional(),
  enHtml: z.string().min(5),
  viText: z.string().min(5),
  options: z
    .array(QuestionOptionSchema)
    .length(4)
    .refine(
      (opts) => {
        const keys = opts.map((o) => o.key).sort().join('');
        return keys === 'ABCD';
      },
      { message: 'Question must contain exact option keys A, B, C, D' }
    ),
  correct: OptionKeySchema,
  distractors: z.object({
    A: z.string().min(1),
    B: z.string().min(1),
    C: z.string().min(1),
    D: z.string().min(1),
  }),
  vocabKeys: z.array(z.string()),
  socratic: z.array(z.string().min(1)).min(2),
  audit: z.string().trim().min(6),
  svg: z.string().refine((s) => s.includes('<svg'), {
    message: 'Question diagram must include inline <svg markup',
  }),
});

export const GlossaryEntrySchema = z.object({
  vi: z.string().min(1),
  ipa: z.string().min(1),
  strand: z.string().min(1),
  explain: z.string().min(3),
  example: z.string().min(3),
  explainEn: z.string().optional(),
  exampleEn: z.string().optional(),
});

export const SiteConfigSchema = z.object({
  brandName: z.string().min(1),
  tagline: z.string().min(1),
  parentPin: z.string().regex(/^\d{4,6}$/),
  bank: z.object({
    name: z.string().min(1),
    code: z.string().min(2),
    accountNumber: z.string().min(5),
    accountNameAscii: z.string().min(3),
    accountNameDisplay: z.string().min(3),
  }),
  pricing: z.object({
    earlyBird: z.number().int().positive(),
    listPrice: z.number().int().positive(),
    bundleTwo: z.number().int().positive(),
    exam90: z.number().int().positive(),
    exam90List: z.number().int().positive(),
    pro365: z.number().int().positive(),
    earlyBirdDeadline: z.string().min(1),
  }),
  contact: z.object({
    zaloPhone: z.string(),
    zaloGroupUrl: z.string(),
    email: z.string(),
  }),
  expert: z.object({
    name: z.string().min(1),
    title: z.string().min(1),
    institution: z.string().min(1),
    bio: z.string().min(1),
    highlights: z.array(z.string()),
  }),
});

export const PreSaleOrderSchema = z.object({
  orderCode: z.string().min(4),
  parentName: z.string().min(1),
  zaloPhone: z.string().min(8),
  childGrade: z.string().min(1),
  refCode: z.string(),
  amount: z.number().int().positive(),
  memo: z.string().min(4),
  createdAt: z.string().min(1),
  status: z.enum(['pending_transfer', 'notified_paid']),
});

/**
 * Extracts all glossary marker terms `[[term]]` from question `enHtml`.
 */
export function extractGlossaryTags(enHtml: string): string[] {
  const regex = /\[\[([^\]]+)\]\]/g;
  const results: string[] = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(enHtml)) !== null) {
    results.push(match[1]);
  }
  return results;
}
