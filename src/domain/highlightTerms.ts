export interface TextSegment {
  text: string;
  termKey?: string;
}

/**
 * Basic non-specialist words that should never be auto-highlighted even if a
 * glossary entry collides with them accidentally.
 */
const BASIC_ENGLISH_BLOCKLIST = new Set([
  'water',
  'light',
  'heat',
  'food',
  'time',
  'mass',
  'size',
  'area',
  'rock',
  'soil',
  'seed',
  'root',
  'leaf',
  'stem',
  'star',
  'moon',
  'earth',
  'sun',
  'air',
  'gas',
  'cold',
  'warm',
  'fast',
  'slow',
  'force',
  'work',
  'cell',
  'atom',
]);

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Builds a regex fragment matching the phrase and simple regular English plurals
 * (`s`, `es`, or trailing `y` -> `ies`), keeping whole-word boundaries.
 */
function buildTermPattern(term: string): string {
  const escaped = escapeRegExp(term.trim());
  const parts = escaped.split(/\s+/);
  const last = parts[parts.length - 1];

  let lastPattern = last;
  if (/^[a-zA-Z]+y$/i.test(last) && last.length >= 4) {
    const stem = last.slice(0, -1);
    lastPattern = `(?:${stem}y|${stem}ies)`;
  } else if (/^[a-zA-Z]+(?:s|x|z|ch|sh)$/i.test(last)) {
    lastPattern = `${last}(?:es)?`;
  } else if (/^[a-zA-Z]+$/i.test(last)) {
    lastPattern = `${last}s?`;
  }

  parts[parts.length - 1] = lastPattern;
  return parts.join('\\s+');
}

/**
 * Strips explicit `[[term]]` markers while preserving the inner English word(s).
 */
export function stripGlossaryBrackets(raw: string): string {
  return raw.replace(/\[\[([^\]]+)\]\]/g, '$1');
}

interface CompiledMatcher {
  canonicalMap: Map<string, string>;
  candidateMap: Map<string, string>;
  candidates: string[];
  candidatePatternMap: Map<string, RegExp>;
  autoRegex: RegExp | null;
}

const MATCHER_CACHE = new Map<string, CompiledMatcher>();
const MATCHER_CACHE_LIMIT = 200;

function getCompiledMatcher(vocabKeys: string[], glossaryKeys: string[]): CompiledMatcher {
  const normVocab = vocabKeys.map((k) => k.trim().toLowerCase()).filter(Boolean).sort();
  const normGloss = glossaryKeys.map((k) => k.trim().toLowerCase()).filter(Boolean).sort();
  const cacheKey = `${normVocab.join('\u0001')}\u0002${normGloss.join('\u0001')}`;

  const cached = MATCHER_CACHE.get(cacheKey);
  if (cached) return cached;

  const canonicalMap = new Map<string, string>();
  for (const key of glossaryKeys) {
    const clean = key.trim();
    if (!clean) continue;
    canonicalMap.set(clean.toLowerCase(), clean);
  }

  const vocabSet = new Set<string>();
  const candidateMap = new Map<string, string>();

  for (const vk of vocabKeys) {
    const clean = vk.trim();
    if (!clean) continue;
    const lower = clean.toLowerCase();
    vocabSet.add(lower);
    candidateMap.set(lower, canonicalMap.get(lower) ?? clean);
  }

  for (const gk of glossaryKeys) {
    const clean = gk.trim();
    if (!clean) continue;
    const lower = clean.toLowerCase();
    const isMultiWord = /\s/.test(lower);
    if (vocabSet.has(lower) || isMultiWord || (lower.length >= 4 && !BASIC_ENGLISH_BLOCKLIST.has(lower))) {
      if (!candidateMap.has(lower)) {
        candidateMap.set(lower, clean);
      }
    }
  }

  const candidates = Array.from(candidateMap.keys()).sort(
    (a, b) => b.length - a.length || a.localeCompare(b)
  );
  const candidatePatternMap = new Map<string, RegExp>();
  const fragments: string[] = [];
  for (const candidate of candidates) {
    const frag = buildTermPattern(candidate);
    fragments.push(frag);
    candidatePatternMap.set(candidate, new RegExp(`^${frag}$`, 'i'));
  }

  const autoRegex =
    fragments.length > 0
      ? new RegExp(`(?<![A-Za-z0-9])(${fragments.join('|')})(?![A-Za-z0-9])`, 'gi')
      : null;

  const compiled: CompiledMatcher = {
    canonicalMap,
    candidateMap,
    candidates,
    candidatePatternMap,
    autoRegex,
  };

  if (MATCHER_CACHE.size >= MATCHER_CACHE_LIMIT) {
    const firstKey = MATCHER_CACHE.keys().next().value;
    if (firstKey !== undefined) MATCHER_CACHE.delete(firstKey);
  }
  MATCHER_CACHE.set(cacheKey, compiled);
  return compiled;
}

/**
 * Tokenizes English science text into plain text and clickable specialist-term segments.
 * - Explicit `[[term]]` markers are always respected.
 * - Plain chunks (including CSV/OCR stems without `[[...]]` and A/B/C/D options) are
 *   auto-matched longest-first against `vocabKeys` + `glossaryKeys` with whole-word bounds.
 * - Each unique specialist term is highlighted only on its FIRST occurrence per call.
 * - Original casing is preserved in `segment.text`; `segment.termKey` holds the canonical key.
 */
export function tokenizeScienceTerms(
  rawText: string,
  vocabKeys: string[] = [],
  glossaryKeys: string[] = []
): TextSegment[] {
  if (!rawText) return [];

  const { canonicalMap, candidateMap, candidates, candidatePatternMap, autoRegex } =
    getCompiledMatcher(vocabKeys, glossaryKeys);

  const resolveCandidateKey = (matchedText: string): string => {
    const lower = matchedText.replace(/\s+/g, ' ').trim().toLowerCase();
    const direct = candidateMap.get(lower);
    if (direct) return direct;

    for (const candidate of candidates) {
      const re = candidatePatternMap.get(candidate);
      if (re && re.test(lower)) {
        return candidateMap.get(candidate) ?? candidate;
      }
    }
    return canonicalMap.get(lower) ?? matchedText;
  };

  const segments: TextSegment[] = [];
  const seenTerms = new Set<string>();

  const pushTermOrPlain = (text: string, termKey: string) => {
    const norm = termKey.trim().toLowerCase();
    if (seenTerms.has(norm)) {
      segments.push({ text });
    } else {
      seenTerms.add(norm);
      segments.push({ text, termKey });
    }
  };

  const pushPlainChunk = (chunk: string) => {
    if (!chunk) return;
    if (!autoRegex) {
      segments.push({ text: chunk });
      return;
    }

    autoRegex.lastIndex = 0;
    let cursor = 0;
    let match: RegExpExecArray | null;
    while ((match = autoRegex.exec(chunk)) !== null) {
      if (match.index > cursor) {
        segments.push({ text: chunk.slice(cursor, match.index) });
      }
      const text = match[0];
      pushTermOrPlain(text, resolveCandidateKey(text));
      cursor = match.index + text.length;
    }
    if (cursor < chunk.length) {
      segments.push({ text: chunk.slice(cursor) });
    }
  };

  const bracketParts = rawText.split(/(\[\[[^\]]+\]\])/g);
  for (const part of bracketParts) {
    const bracketMatch = part.match(/^\[\[([^\]]+)\]\]$/);
    if (bracketMatch) {
      const term = bracketMatch[1];
      pushTermOrPlain(term, canonicalMap.get(term.trim().toLowerCase()) ?? term);
    } else {
      pushPlainChunk(part);
    }
  }

  return segments;
}

/**
 * Returns `vocabKeys` that do not have a case-insensitive entry in `glossaryKeys`.
 */
export function findMissingGlossaryKeys(vocabKeys: string[], glossaryKeys: string[]): string[] {
  const known = new Set(glossaryKeys.map((k) => k.trim().toLowerCase()).filter(Boolean));
  const missing: string[] = [];
  const seen = new Set<string>();

  for (const vk of vocabKeys) {
    const clean = vk.trim();
    if (!clean) continue;
    const lower = clean.toLowerCase();
    if (!known.has(lower) && !seen.has(lower)) {
      seen.add(lower);
      missing.push(clean);
    }
  }
  return missing;
}
