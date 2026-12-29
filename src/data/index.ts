import type { ExamMode, Question, StrandMeta } from '../types';
import { PHYSICS_QUESTIONS } from './questions_physics';
import { BIOLOGY_QUESTIONS } from './questions_biology';
import { CHEMISTRY_QUESTIONS } from './questions_chemistry';
import { EARTH_QUESTIONS } from './questions_earth';
import { SPACE_QUESTIONS } from './questions_space';

export { GLOSSARY } from './glossary';

export const STRANDS: StrandMeta[] = [
  { key: 'physics', label: 'Vật lý', en: 'Physics', colorVar: '--c-physics' },
  { key: 'biology', label: 'Sinh học', en: 'Biology', colorVar: '--c-biology' },
  { key: 'chemistry', label: 'Hóa học', en: 'Chemistry', colorVar: '--c-chemistry' },
  { key: 'earth', label: 'Trái đất', en: 'Earth Sci', colorVar: '--c-earth' },
  { key: 'space', label: 'Thiên văn', en: 'Space Sci', colorVar: '--c-space' },
];

export const ALL_QUESTIONS: Question[] = [
  ...PHYSICS_QUESTIONS,
  ...BIOLOGY_QUESTIONS,
  ...CHEMISTRY_QUESTIONS,
  ...EARTH_QUESTIONS,
  ...SPACE_QUESTIONS,
];

export function getQuestionsForMode(mode: ExamMode): Question[] {
  if (mode === 'full30') return ALL_QUESTIONS;
  // Balanced 10-question diagnostic: 2 per strand
  return [
    PHYSICS_QUESTIONS[0],
    PHYSICS_QUESTIONS[1],
    BIOLOGY_QUESTIONS[0],
    BIOLOGY_QUESTIONS[1],
    CHEMISTRY_QUESTIONS[0],
    CHEMISTRY_QUESTIONS[1],
    EARTH_QUESTIONS[0],
    EARTH_QUESTIONS[2],
    SPACE_QUESTIONS[0],
    SPACE_QUESTIONS[3],
  ];
}
