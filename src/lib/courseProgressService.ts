import { getActiveStudent, getCourseProgress, saveCourseProgress, type CourseProgress } from './storage';
import { supabase } from './supabase';

function scopedKey(courseId: string, studentId: string | null): string {
  return studentId ? `scibee_course_progress_${courseId}_${studentId}` : `scibee_course_progress_${courseId}`;
}

function readLocalScoped(courseId: string, studentId: string | null): CourseProgress | null {
  try {
    const raw = localStorage.getItem(scopedKey(courseId, studentId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CourseProgress;
    return parsed && parsed.seed && parsed.answers ? parsed : null;
  } catch {
    return null;
  }
}

function writeLocalScoped(courseId: string, studentId: string | null, progress: CourseProgress): void {
  try {
    localStorage.setItem(scopedKey(courseId, studentId), JSON.stringify(progress));
  } catch {
    // ignore storage quota errors gracefully
  }
}

export type CourseSyncStatus = 'local' | 'synced' | 'error';

export interface CourseProgressLoadResult {
  progress: CourseProgress;
  syncStatus: CourseSyncStatus;
  error?: string;
}

export interface CourseSyncResult {
  ok: boolean;
  status: CourseSyncStatus;
  error?: string;
}

/**
 * Loads course progress for the active child profile (or guest localStorage).
 * When logged in with an active child and Supabase is connected, merges/syncs with `course_results`.
 */
export async function loadCourseProgress(courseId: string): Promise<CourseProgressLoadResult> {
  const student = getActiveStudent();
  const studentId = student?.id ?? null;
  const local = readLocalScoped(courseId, studentId) ?? (studentId ? null : getCourseProgress(courseId));
  const fallback: CourseProgress = local ?? {
    seed: `seed-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    answers: {},
  };

  if (!supabase || !student) {
    if (!studentId) saveCourseProgress(courseId, fallback);
    return { progress: fallback, syncStatus: 'local' };
  }

  try {
    const { data, error } = await supabase
      .from('course_results')
      .select('seed, answers, updated_at')
      .eq('student_id', student.id)
      .eq('course_id', courseId)
      .maybeSingle();

    if (error) {
      console.warn('[SciBee] Supabase course_results load failed:', error.message);
      return { progress: fallback, syncStatus: 'error', error: error.message };
    }

    if (data && data.answers && typeof data.answers === 'object' && !Array.isArray(data.answers)) {
      const remoteAnswers = data.answers as Record<string, string>;
      const remoteCount = Object.keys(remoteAnswers).length;
      const localCount = Object.keys(fallback.answers).length;

      if (remoteCount >= localCount) {
        const adopted: CourseProgress = { seed: data.seed || fallback.seed, answers: remoteAnswers };
        writeLocalScoped(courseId, student.id, adopted);
        return { progress: adopted, syncStatus: 'synced' };
      }
      // Local has newer progress not yet uploaded
      const pushed = await syncCourseProgress(courseId, fallback);
      return { progress: fallback, syncStatus: pushed.status, error: pushed.error };
    }

    // No remote row yet; push local progress if any answers exist
    if (Object.keys(fallback.answers).length > 0) {
      const pushed = await syncCourseProgress(courseId, fallback);
      return { progress: fallback, syncStatus: pushed.status, error: pushed.error };
    }
    return { progress: fallback, syncStatus: 'synced' };
  } catch {
    return { progress: fallback, syncStatus: 'error', error: 'Không thể kết nối máy chủ' };
  }
}

/**
 * Persists course progress locally and upserts to Supabase `course_results` when signed in with an active child.
 */
export async function syncCourseProgress(courseId: string, progress: CourseProgress): Promise<CourseSyncResult> {
  const student = getActiveStudent();
  const studentId = student?.id ?? null;

  if (studentId) {
    writeLocalScoped(courseId, studentId, progress);
  } else {
    saveCourseProgress(courseId, progress);
  }

  if (!supabase || !student) return { ok: true, status: 'local' };

  try {
    const { error } = await supabase.from('course_results').upsert(
      {
        student_id: student.id,
        course_id: courseId,
        seed: progress.seed.slice(0, 60),
        answers: progress.answers,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'student_id,course_id' }
    );
    if (error) {
      console.warn('[SciBee] Supabase course_results sync failed:', error.message);
      return { ok: false, status: 'error', error: error.message };
    }
    return { ok: true, status: 'synced' };
  } catch {
    return { ok: false, status: 'error', error: 'Lỗi mạng khi đồng bộ tiến độ' };
  }
}
