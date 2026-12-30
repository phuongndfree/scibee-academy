import { describe, expect, it } from 'vitest';
import type { GlossaryEntry } from '../../types';
import {
  extractGlossaryStrands,
  filterGlossaryEntries,
  normalizeGlossaryStrand,
  stripDiacritics,
} from '../glossaryFilter';

const SAMPLE_GLOSSARY: Record<string, GlossaryEntry> = {
  photosynthesis: {
    vi: 'quang hợp',
    ipa: '/ˌfoʊ.təˈsɪn.θə.sɪs/',
    strand: 'Sinh học',
    explain: 'Quá trình cây xanh dùng ánh sáng tạo đường và thải oxy.',
    example: 'Plants carry out photosynthesis in leaves.',
  },
  orbit: {
    vi: 'quỹ đạo',
    ipa: '/ˈɔːr.bɪt/',
    strand: 'Thiên văn',
    explain: 'Đường đi của hành tinh quanh Mặt Trời.',
    example: 'Earth orbits the Sun.',
  },
  erosion: {
    vi: 'xói mòn',
    ipa: '/ɪˈroʊ.ʒən/',
    strand: 'Trái đất',
    explain: 'Sự cuốn trôi đất đá bởi nước hoặc gió.',
    example: 'Tree roots reduce soil erosion.',
  },
  weathering: {
    vi: 'phong hóa',
    ipa: '/ˈweð.ər.ɪŋ/',
    strand: 'Trái Đất',
    explain: 'Quá trình phá vỡ đá tại chỗ.',
    example: 'Ice causes weathering of rocks.',
  },
};

describe('Glossary filter domain', () => {
  it('strips Vietnamese diacritics accurately', () => {
    expect(stripDiacritics('Quang hợp & Đất đá')).toBe('quang hop & dat da');
  });

  it('merges inconsistent strand casing into clean labels', () => {
    expect(normalizeGlossaryStrand('Trái đất')).toBe('Trái Đất');
    expect(normalizeGlossaryStrand('Trái Đất')).toBe('Trái Đất');
    expect(extractGlossaryStrands(SAMPLE_GLOSSARY)).toEqual(['Sinh học', 'Trái Đất', 'Thiên văn']);
  });

  it('searches diacritic-insensitively across EN and VI fields', () => {
    const res = filterGlossaryEntries(SAMPLE_GLOSSARY, {
      query: 'quang hop',
      strand: 'all',
      savedOnly: false,
      savedKeys: new Set(),
    });
    expect(res.map((i) => i.key)).toEqual(['photosynthesis']);
  });

  it('filters by strand and savedOnly bookmarks', () => {
    const earth = filterGlossaryEntries(SAMPLE_GLOSSARY, {
      query: '',
      strand: 'Trái Đất',
      savedOnly: false,
      savedKeys: new Set(),
    });
    expect(earth.map((i) => i.key)).toEqual(['erosion', 'weathering']);

    const saved = filterGlossaryEntries(SAMPLE_GLOSSARY, {
      query: '',
      strand: 'all',
      savedOnly: true,
      savedKeys: new Set(['orbit']),
    });
    expect(saved.map((i) => i.key)).toEqual(['orbit']);
  });
});
