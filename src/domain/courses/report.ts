import type { CourseContent, CourseQuestion, Misconception } from './types';

/** Câu trả lời đầu tiên cho mỗi câu; chỉ lần đầu được tính vào phiếu. */
export type FirstAnswers = Record<string, string>;

export interface Report {
  answered: number;
  correct: number;
  /** Lỗi hiểu sai, nhóm theo loại, gặp nhiều nhất lên trước. */
  groups: { misconception: Misconception; count: number }[];
  /** Câu sai nhưng đáp án đã chọn chưa gắn với lỗi hiểu sai nào. */
  others: CourseQuestion[];
}

export function buildReport(course: CourseContent, answers: FirstAnswers): Report {
  const groups = new Map<string, { misconception: Misconception; count: number }>();
  const others: CourseQuestion[] = [];
  let answered = 0;
  let correct = 0;
  for (const q of course.questions) {
    const picked = q.options.find((o) => o.id === answers[q.question_id]);
    if (!picked) continue;
    answered += 1;
    if (picked.is_correct) {
      correct += 1;
      continue;
    }
    const misconception = course.misconceptions.find((m) => m.misconception_id === picked.misconception_id);
    if (!misconception) others.push(q);
    else groups.set(misconception.misconception_id, { misconception, count: (groups.get(misconception.misconception_id)?.count ?? 0) + 1 });
  }
  return { answered, correct, groups: [...groups.values()].sort((a, b) => b.count - a.count), others };
}

/** Đảo thứ tự đáp án. Cùng `seed` thì luôn ra cùng thứ tự, nên tải lại trang không bị đổi chỗ. */
export function shuffle<T>(items: T[], seed: string): T[] {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  const next = () => {
    h = (h + 0x6d2b79f5) >>> 0;
    let t = Math.imul(h ^ (h >>> 15), h | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(next() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
