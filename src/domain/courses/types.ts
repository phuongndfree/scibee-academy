// Cấu trúc một khóa học, theo bản demo pj-course1: một khóa là một chủ đề.
export type CircuitId = 'simple' | 'series' | 'parallel';

export interface CourseTerm {
  term_id: string;
  term_en: string;
  ipa: string;
  term_vi: string;
  def_vi_simple: string;
  example_en: string;
}
export interface CourseConcept {
  concept_id: string;
  topic: string;
  topic_vi: string;
}
export interface Misconception {
  misconception_id: string;
  concept_id: string;
  label_vi: string;
  fix_vi: string;
  lab_preset_id?: CircuitId;
}
export interface CourseQuestion {
  question_id: string;
  stage: 'diagnostic' | 'practice';
  concept_id: string;
  term_ids: string[];
  stem_en: string;
  stem_vi_hint: string;
  options: { id: string; text_en: string; is_correct: boolean; misconception_id?: string }[];
  explanation_vi: string;
  lab_preset_id?: CircuitId;
}
export interface CourseInfo {
  title_vi: string;
  title_en: string;
  strand: string;
  grades: string;
  summary: string;
  access: 'free' | 'paid';
  /** Lab đi kèm. 'none': khóa không có bước Lab. */
  lab: 'circuit' | 'photosynthesis' | 'lever' | 'eclipse' | 'separation' | 'water_cycle' | 'optics' | 'human_body' | 'none';
  /** Thứ tự trên trang /course, số nhỏ lên trước. */
  position: number;
}
export interface CourseContent extends CourseInfo {
  terms: CourseTerm[];
  concepts: CourseConcept[];
  misconceptions: Misconception[];
  questions: CourseQuestion[];
}
export interface Course extends CourseContent {
  id: string;
}
export interface CourseCard extends CourseInfo {
  id: string;
  term_count: number;
  diagnostic_count: number;
  practice_count: number;
}
