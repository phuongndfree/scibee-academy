import type { GlossaryEntry, Question } from '../types';
import {
  mapDbGlossaryRow,
  mapDbQuestionRow,
  type DbGlossaryRow,
  type DbQuestionRow,
} from './contentService';
import { supabase } from './supabase';

export interface ExamSetSummary {
  id: string;
  name: string;
  certificationId: string;
  certification: string;
  gradeFrom: number;
  gradeTo: number;
  accessTier: 'free' | 'paid';
  durationMinutes: number | null;
  questionCount: number;
  unlocked: boolean;
}

export interface ExamSetPayload {
  questions: Question[];
  glossary: Record<string, GlossaryEntry>;
}

/**
 * Lists open exam sets visible to the current visitor/household via RPC `list_exam_sets`.
 * Gracefully returns an empty list when offline / Supabase is not configured.
 */
export async function fetchExamSets(): Promise<{ sets: ExamSetSummary[]; error?: string }> {
  if (!supabase) return { sets: [] };

  try {
    const { data, error } = await supabase.rpc('list_exam_sets');
    if (error) {
      if (error.code === 'PGRST202') return { sets: [] };
      return { sets: [], error: 'Chưa tải được danh sách bộ đề chính thức. Vui lòng thử lại.' };
    }

    const sets: ExamSetSummary[] = (data ?? []).map((row) => ({
      id: row.id,
      name: row.name,
      certificationId: row.certification_id,
      certification: row.certification,
      gradeFrom: row.grade_from,
      gradeTo: row.grade_to,
      accessTier: row.access_tier === 'free' ? 'free' : 'paid',
      durationMinutes: row.duration_minutes,
      questionCount: Number(row.question_count ?? 0),
      unlocked: Boolean(row.unlocked),
    }));

    return { sets };
  } catch {
    return { sets: [], error: 'Lỗi mạng khi tải danh sách bộ đề chính thức.' };
  }
}

/**
 * Fetches questions and glossary terms of an unlocked exam set via RPC `get_exam_set`.
 */
export async function fetchExamSetContent(
  setId: string
): Promise<{ data?: ExamSetPayload; error?: string }> {
  if (!supabase) {
    return { error: 'Bản web này chưa kết nối máy chủ để tải bộ đề đã mua.' };
  }

  try {
    const { data, error } = await supabase.rpc('get_exam_set', { p_set_id: setId });
    if (error) {
      if (error.code === '42501' || error.message.includes('not_entitled')) {
        return { error: 'Tài khoản chưa mở khóa gói chứa bộ đề này. Vui lòng đăng nhập đúng tài khoản hoặc kích hoạt gói.' };
      }
      if (error.message.includes('exam_set_not_found')) {
        return { error: 'Bộ đề này hiện không còn mở.' };
      }
      return { error: 'Chưa tải được nội dung bộ đề. Vui lòng thử lại.' };
    }

    const raw = (data ?? {}) as { questions?: DbQuestionRow[]; glossary?: DbGlossaryRow[] };
    const questions = Array.isArray(raw.questions)
      ? raw.questions.map(mapDbQuestionRow).filter((q): q is Question => q !== null)
      : [];
    const glossary = Array.isArray(raw.glossary)
      ? Object.fromEntries(raw.glossary.map(mapDbGlossaryRow))
      : {};

    if (questions.length === 0) {
      return { error: 'Bộ đề chưa có câu hỏi hợp lệ nào được phát hành.' };
    }

    return { data: { questions, glossary } };
  } catch {
    return { error: 'Lỗi mạng khi tải bộ đề. Vui lòng kiểm tra kết nối.' };
  }
}
