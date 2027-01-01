import type { GlossaryEntry } from '../types';

export interface GlossaryListItem {
  key: string;
  entry: GlossaryEntry;
  normalizedStrand: string;
}

export interface GlossaryFilterOptions {
  query: string;
  strand: string;
  savedOnly: boolean;
  savedKeys: Set<string>;
}

/**
 * Strips Vietnamese diacritics for forgiving client-side keyword search.
 */
export function stripDiacritics(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

/**
 * Normalizes inconsistent strand casing from Cloud/local glossary rows into clean UI pills.
 */
export function normalizeGlossaryStrand(strand: string): string {
  const clean = stripDiacritics((strand || '').trim());
  if (!clean) return 'Tổng hợp';
  if (clean.includes('vat ly') || clean.includes('physics') || clean.includes('co hoc') || clean.includes('dien') || clean.includes('nhiet') || clean.includes('luc') || clean.includes('quang hoc')) {
    return 'Vật lý';
  }
  if (clean.includes('sinh') || clean.includes('bio') || clean.includes('thuc vat') || clean.includes('dong vat') || clean.includes('te bao')) {
    return 'Sinh học';
  }
  if (clean.includes('hoa') || clean.includes('chem') || clean.includes('dung dich') || clean.includes('chat')) {
    return 'Hóa học';
  }
  if (clean.includes('thien van') || clean.includes('space') || clean.includes('vu tru') || clean.includes('astro')) {
    return 'Thiên văn';
  }
  if (clean.includes('trai dat') || clean.includes('earth') || clean.includes('dia chat') || clean.includes('thoi tiet') || clean.includes('khi quyen')) {
    return 'Trái Đất';
  }
  return strand.trim();
}

const PREFERRED_ORDER = ['Vật lý', 'Sinh học', 'Hóa học', 'Trái Đất', 'Thiên văn', 'Tổng hợp'];

export function extractGlossaryStrands(glossary: Record<string, GlossaryEntry>): string[] {
  const set = new Set<string>();
  for (const entry of Object.values(glossary)) {
    set.add(normalizeGlossaryStrand(entry.strand));
  }
  return Array.from(set).sort((a, b) => {
    const ia = PREFERRED_ORDER.indexOf(a);
    const ib = PREFERRED_ORDER.indexOf(b);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.localeCompare(b, 'vi');
  });
}

export function filterGlossaryEntries(
  glossary: Record<string, GlossaryEntry>,
  options: GlossaryFilterOptions
): GlossaryListItem[] {
  const normQuery = stripDiacritics(options.query.trim());

  const items: GlossaryListItem[] = [];
  for (const [key, entry] of Object.entries(glossary)) {
    const normalizedStrand = normalizeGlossaryStrand(entry.strand);
    if (options.strand !== 'all' && normalizedStrand !== options.strand) continue;
    if (options.savedOnly && !options.savedKeys.has(key)) continue;

    if (normQuery) {
      const haystack = stripDiacritics(
        `${key} ${entry.vi} ${entry.explain} ${entry.example} ${entry.explainEn ?? ''} ${entry.exampleEn ?? ''} ${normalizedStrand}`
      );
      if (!haystack.includes(normQuery)) continue;
    }

    items.push({ key, entry, normalizedStrand });
  }

  return items.sort((a, b) => a.key.localeCompare(b.key, 'en', { sensitivity: 'base' }));
}
