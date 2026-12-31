import { describe, expect, it } from 'vitest';
import {
  findMissingGlossaryKeys,
  stripGlossaryBrackets,
  tokenizeScienceTerms,
} from '../highlightTerms';

describe('highlightTerms', () => {
  it('strips [[...]] markers cleanly when keyword highlight is toggled off', () => {
    expect(stripGlossaryBrackets('During [[photosynthesis]], [[chlorophyll]] absorbs sunlight.')).toBe(
      'During photosynthesis, chlorophyll absorbs sunlight.'
    );
  });

  it('auto-highlights specialist terms without [[...]] brackets and preserves casing', () => {
    const segments = tokenizeScienceTerms(
      'Aluminium is Malleable while glass is brittle.',
      ['malleable', 'brittle'],
      ['malleable', 'brittle', 'cell wall']
    );
    const highlighted = segments.filter((s) => s.termKey);
    expect(highlighted).toEqual([
      { text: 'Malleable', termKey: 'malleable' },
      { text: 'brittle', termKey: 'brittle' },
    ]);
  });

  it('prefers longest multi-word term and handles regular plural inflections', () => {
    const segments = tokenizeScienceTerms(
      'A plant cell wall differs from animal capillaries and chloroplasts.',
      ['cell wall', 'capillary', 'chloroplast'],
      ['cell', 'cell wall', 'capillary', 'chloroplast']
    );
    const highlighted = segments.filter((s) => s.termKey);
    expect(highlighted).toEqual([
      { text: 'cell wall', termKey: 'cell wall' },
      { text: 'capillaries', termKey: 'capillary' },
      { text: 'chloroplasts', termKey: 'chloroplast' },
    ]);
  });

  it('never highlights substrings inside longer unrelated words or basic blocked English words', () => {
    const segments = tokenizeScienceTerms(
      'The water heats slowly near the classroom star.',
      [],
      ['water', 'heat', 'star', 'mass', 'cell']
    );
    expect(segments.filter((s) => s.termKey)).toEqual([]);
  });

  it('respects explicit [[term]] markers and resolves canonical glossary key', () => {
    const segments = tokenizeScienceTerms(
      'During [[Photosynthesis]], plants use light.',
      ['photosynthesis'],
      ['photosynthesis']
    );
    expect(segments.find((s) => s.termKey)).toEqual({
      text: 'Photosynthesis',
      termKey: 'photosynthesis',
    });
  });

  it('finds vocabKeys missing from glossary case-insensitively and deduplicates', () => {
    expect(
      findMissingGlossaryKeys(['Photosynthesis', 'xylem', 'XYLEM', 'brittle'], ['photosynthesis', 'brittle'])
    ).toEqual(['xylem']);
  });

  it('matches specialist terms cleanly next to punctuation and inside plain option text', () => {
    const segments = tokenizeScienceTerms(
      'During photosynthesis, (chlorophyll) traps energy; brittle.',
      ['photosynthesis', 'chlorophyll', 'brittle'],
      ['photosynthesis', 'chlorophyll', 'brittle']
    );
    expect(segments.filter((s) => s.termKey)).toEqual([
      { text: 'photosynthesis', termKey: 'photosynthesis' },
      { text: 'chlorophyll', termKey: 'chlorophyll' },
      { text: 'brittle', termKey: 'brittle' },
    ]);
  });

  it('highlights only the first occurrence of each unique term while preserving full text', () => {
    const sentence = 'The speed v is half of the speed of the attacker; [[speed]] matters and the current river current flows.';
    const segments = tokenizeScienceTerms(
      sentence,
      ['speed', 'current'],
      ['speed', 'current']
    );
    expect(segments.filter((s) => s.termKey)).toEqual([
      { text: 'speed', termKey: 'speed' },
      { text: 'current', termKey: 'current' },
    ]);
    expect(segments.map((s) => s.text).join('')).toBe(
      'The speed v is half of the speed of the attacker; speed matters and the current river current flows.'
    );
  });
});
