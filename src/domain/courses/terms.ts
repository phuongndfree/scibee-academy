import type { CourseTerm } from './types';

const EXTRA_FORMS: Record<string, string[]> = {
  t_current: ['current'],
  t_series: ['series'],
  t_parallel: ['parallel'],
  t_short_circuit: ['short-circuit'],
};

/** "ampere (amp)" -> ampere, amp; thêm số nhiều: bulbs, switches, batteries. */
function formsOf(term: CourseTerm): string[] {
  const base = [...term.term_en.split(/[()]/), ...(EXTRA_FORMS[term.term_id] ?? [])].map((f) => f.trim().toLowerCase()).filter(Boolean);
  return base.flatMap((f) => [f, `${f}s`, `${f}es`, ...(f.endsWith('y') ? [`${f.slice(0, -1)}ies`] : [])]);
}

export interface TextPart {
  text: string;
  term?: CourseTerm;
}

/** Tách câu thành các đoạn, đoạn là thuật ngữ thì kèm `term`. Cụm dài thắng: "short circuit" trước "circuit". */
export function splitByTerms(text: string, terms: CourseTerm[]): TextPart[] {
  const byForm = new Map<string, CourseTerm>();
  for (const t of terms) for (const f of formsOf(t)) byForm.set(f, t);
  const forms = [...byForm.keys()].sort((a, b) => b.length - a.length).map((f) => f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (!forms.length) return [{ text }];
  const parts: TextPart[] = [];
  let last = 0;
  for (const m of text.matchAll(new RegExp(`\\b(?:${forms.join('|')})\\b`, 'gi'))) {
    if (m.index > last) parts.push({ text: text.slice(last, m.index) });
    parts.push({ text: m[0], term: byForm.get(m[0].toLowerCase()) });
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last) });
  return parts;
}
