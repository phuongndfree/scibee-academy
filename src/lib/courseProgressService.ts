import { getActiveStudent, getCourseProgress, saveCourseProgress, type CourseProgress } from './storage';
import { supabase } from './supabase';

export interface CourseSyncResult {
  synced: boolean;
  error?: string;
}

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

/**
 * Loads course progress for the active child profile (or guest localStorage).
 * Returns honest sync status so UI never misleads parents when cloud sync fails.
 */
export async function loadCourseProgress(courseId: string): Promise<{ progress: CourseProgress; synced: boolean; error?: string }> {
  const student = getActiveStudent();
  const studentId = student?.id ?? null;
  const local = readLocalScoped(courseId, studentId) ?? (studentId ? null : getCourseProgress(courseId));
  const fallback: CourseProgress = local ?? {
    seed: `seed-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    answers: {},
  };

  if (!supabase || !student) {
    if (!studentId) saveCourseProgress(courseId, fallback);
    return { progress: fallback, synced: false };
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
      return { progress: fallback, synced: false, error: error.message };
    }

    if (data && data.answers && typeof data.answers === 'object' && !Array.isArray(data.answers)) {
      const remoteAnswers = data.answers as Record<string, string>;
      if (Object.keys(remoteAnswers).length >= Object.keys(fallback.answers).length) {
        const adopted: CourseProgress = { seed: data.seed || fallback.seed, answers: remoteAnswers };
        writeLocalScoped(courseId, student.id, adopted);
        return { progress: adopted, synced: true };
      }
      const pushed = await syncCourseProgress(courseId, fallback);
      return { progress: fallback, ...pushed };
    }

    if (Object.keys(fallback.answers).length > 0) {
      const pushed = await syncCourseProgress(courseId, fallback);
      return { progress: fallback, ...pushed };
    }
    return { progress: fallback, synced: true };
  } catch (err) {
    return { progress: fallback, synced: false, error: err instanceof Error ? err.message : 'offline' };
  }
}

/**
 * Persists course progress locally and upserts to Supabase `course_results`.
 * Reports `{ synced: false, error }` on failure so UI displays honest state.
 */
export async function syncCourseProgress(courseId: string, progress: CourseProgress): Promise<CourseSyncResult> {
  const student = getActiveStudent();
  const studentId = student?.id ?? null;

  if (studentId) {
    writeLocalScoped(courseId, studentId, progress);
  } else {
    saveCourseProgress(courseId, progress);
  }

  if (!supabase || !student) return { synced: false };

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
      return { synced: false, error: error.message };
    }
    return { synced: true };
  } catch (err) {
    return { synced: false, error: err instanceof Error ? err.message : 'offline' };
  }
}
