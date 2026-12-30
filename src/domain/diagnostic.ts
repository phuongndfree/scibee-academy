import type { Question, StrandKey } from '../types';
import type { ExamSlug } from './exams/types';
import { matchesGradeBand } from './scoring';

export type DiagnosticGradeBand = 'g2-3' | 'g4-5' | 'g6-7';
export type DiagnosticTier = 'foundation' | 'ready_mock' | 'olympiad_ready';

export interface RecommendedExam {
  slug: ExamSlug;
  label: string;
  reason: string;
}

export interface RecommendedBook {
  title: string;
  suitability: string;
  why: string;
  publisherNote: string;
}

export interface RecommendedPackage {
  title: string;
  subtitle: string;
  ctaLabel: string;
  action: 'vietqr' | 'courses';
}

export interface DiagnosticStrandStat {
  strandKey: StrandKey;
  correct: number;
  total: number;
  pct: number;
}

export interface DiagnosticResult {
  gradeBand: DiagnosticGradeBand;
  tier: DiagnosticTier;
  tierLabel: string;
  tierSummary: string;
  correctCount: number;
  total: number;
  accuracyPct: number;
  strandStats: Record<StrandKey, DiagnosticStrandStat>;
  weakestStrand: StrandKey;
  strongestStrand: StrandKey;
  recommendedExams: RecommendedExam[];
  recommendedPackage: RecommendedPackage;
  recommendedBooks: RecommendedBook[];
  actionPlan: string[];
}

const ALL_STRANDS: StrandKey[] = ['physics', 'biology', 'chemistry', 'earth', 'space'];

const LEVEL_RANK: Record<Question['level'], number> = {
  L1: 1,
  L2: 2,
  L3: 3,
};

export const STRAND_DISPLAY_VI: Record<StrandKey, string> = {
  physics: 'Vật lý',
  biology: 'Sinh học',
  chemistry: 'Hóa học',
  earth: 'Trái Đất',
  space: 'Thiên văn',
};

/**
 * Selects 5–8 balanced diagnostic questions (default 6):
 * 1 question per strand across all 5 strands + extra L2/L3 reasoning questions.
 * Sorted from easiest (L1) to hardest (L3) for a smooth warmup curve.
 */
export function selectDiagnosticQuestions(
  allQuestions: Question[],
  gradeBand: DiagnosticGradeBand,
  count = 6
): Question[] {
  const target = Math.max(5, Math.min(8, Math.round(count)));
  const bandPool = allQuestions.filter((q) => matchesGradeBand(q.grade, gradeBand));
  const pool = bandPool.length >= 5 ? bandPool : allQuestions;

  const picked: Question[] = [];
  const used = new Set<string>();

  for (const strand of ALL_STRANDS) {
    const candidates = pool
      .filter((q) => q.strandKey === strand && !used.has(q.id))
      .sort((a, b) => LEVEL_RANK[a.level] - LEVEL_RANK[b.level]);
    if (candidates.length > 0) {
      picked.push(candidates[0]);
      used.add(candidates[0].id);
    }
  }

  // Prefer L2/L3 reasoning questions for remaining slots
  const extras = pool
    .filter((q) => !used.has(q.id))
    .sort((a, b) => LEVEL_RANK[b.level] - LEVEL_RANK[a.level]);

  for (const q of extras) {
    if (picked.length >= target) break;
    picked.push(q);
    used.add(q.id);
  }

  return picked.sort((a, b) => LEVEL_RANK[a.level] - LEVEL_RANK[b.level]);
}

function getBooksForBand(gradeBand: DiagnosticGradeBand, tier: DiagnosticTier): RecommendedBook[] {
  if (gradeBand === 'g2-3') {
    return [
      {
        title: 'The Young Scientists (Level 1–2)',
        suitability: 'Lớp 1–3 · Truyện tranh khoa học tiếng Anh',
        why: 'Làm quen khái niệm Sinh–Lý–Hóa qua câu chuyện sinh động, tăng phản xạ từ vựng tự nhiên.',
        publisherNote: 'Ấn phẩm bản quyền · Tư vấn bởi Hộ kinh doanh sách APP ANBEE',
      },
      {
        title: 'Bộ bách khoa DK / Usborne First Science Encyclopedia',
        suitability: 'Lớp 2–4 · Trực quan bằng tranh minh họa',
        why: 'Rất khớp dạng câu hỏi nhận biết hiện tượng đời sống của IKSC Pre-Ecolier & HKISO P2–P3.',
        publisherNote: 'Ấn phẩm bản quyền · Tư vấn bởi Hộ kinh doanh sách APP ANBEE',
      },
    ];
  }
  if (gradeBand === 'g6-7') {
    return [
      {
        title: 'Big Fat Notebook — Science',
        suitability: 'Lớp 6–8 · Hệ thống hóa nhanh 5 trụ cột',
        why: 'Tóm tắt trọng tâm Lý–Hóa–Sinh–Trái Đất bằng sơ đồ ngắn gọn, dễ ôn trước khi vào đề HOTS.',
        publisherNote: 'Ấn phẩm bản quyền · Tư vấn bởi Hộ kinh doanh sách APP ANBEE',
      },
      {
        title: 'Cambridge Lower Secondary Science (Stage 7–8)',
        suitability:
          tier === 'olympiad_ready'
            ? 'Lớp 6–8 · Nền tảng vươn tới IMSO / HKISO Secondary'
            : 'Lớp 6–8 · Củng cố kỹ năng thí nghiệm & biến số',
        why: 'Giúp đọc hiểu bảng số liệu, đồ thị và câu hỏi thực nghiệm đúng chuẩn tiếng Anh học thuật.',
        publisherNote: 'Ấn phẩm bản quyền · Tư vấn bởi Hộ kinh doanh sách APP ANBEE',
      },
    ];
  }
  return [
    {
      title: 'The Young Scientists (Level 3–4)',
      suitability: 'Lớp 4–5 · Củng cố gốc khoa học & từ vựng',
      why: 'Giúp con nắm chắc bản chất mạch điện, quang hợp, lực và chất trước khi luyện đề bấm giờ.',
      publisherNote: 'Ấn phẩm bản quyền · Tư vấn bởi Hộ kinh doanh sách APP ANBEE',
    },
    {
      title:
        tier === 'olympiad_ready'
          ? 'Big Fat Notebook — Science'
          : 'Cambridge Primary Science (Stage 4–5)',
      suitability:
        tier === 'olympiad_ready'
          ? 'Lớp 4–5 nâng cao · Mở rộng lên tư duy HOTS VANDA/IMSO'
          : 'Lớp 4–5 · Xây chắc khung thuật ngữ & thí nghiệm',
      why:
        tier === 'olympiad_ready'
          ? 'Tổng hợp kiến thức mạch lạc, sẵn sàng bứt phá nhóm giải cao ở VANDA & HKISO.'
          : 'Bám sát 5 trụ cột kiến thức xuất hiện trực tiếp trong IKSC, HKISO và VANDA.',
      publisherNote: 'Ấn phẩm bản quyền · Tư vấn bởi Hộ kinh doanh sách APP ANBEE',
    },
  ];
}

function getExamsForBand(gradeBand: DiagnosticGradeBand, tier: DiagnosticTier): RecommendedExam[] {
  if (gradeBand === 'g2-3') {
    return [
      {
        slug: 'iksc',
        label: 'IKSC (Pre-Ecolier / Ecolier)',
        reason: 'Đề song ngữ Anh–Việt nhiều hình minh họa, thân thiện cho học sinh mới làm quen.',
      },
      {
        slug: 'hkiso',
        label: 'HKISO (Primary 2–3)',
        reason: 'Giúp rèn phản xạ 4 mảng khoa học và thuật ngữ tiếng Anh ngay từ tiểu học.',
      },
    ];
  }
  if (gradeBand === 'g6-7') {
    return [
      {
        slug: 'hkiso',
        label: 'HKISO (Primary 6 / Secondary)',
        reason: 'Cân bằng 4 mảng Lý–Sinh–Hóa–Tích hợp, phù hợp chuyển tiếp từ tiểu học lên THCS.',
      },
      tier === 'olympiad_ready'
        ? {
            slug: 'imso',
            label: 'IMSO Science (Elite U13)',
            reason: 'Con có nền vững để thử sức câu hỏi suy luận & thực nghiệm L3 chuyên sâu.',
          }
        : {
            slug: 'vanda',
            label: 'VANDA (G6–G8)',
            reason: 'Rèn kỹ năng đọc hiểu thí nghiệm và lập luận HOTS theo khung Singapore.',
          },
    ];
  }
  if (tier === 'foundation') {
    return [
      {
        slug: 'iksc',
        label: 'IKSC (Ecolier / Benjamin)',
        reason: 'Đề song ngữ Anh–Việt giúp con tự tin nhập cuộc mà không bị ngợp bởi từ vựng.',
      },
      {
        slug: 'hkiso',
        label: 'HKISO (Primary 4–5)',
        reason: 'Xây đều 4 mảng kiến thức nền tảng qua các câu hỏi thực tế đời sống.',
      },
    ];
  }
  if (tier === 'ready_mock') {
    return [
      {
        slug: 'hkiso',
        label: 'HKISO (Primary 4–5)',
        reason: 'Rất hợp để luyện chiến thuật làm bài trừ điểm sai và phân bổ thời gian.',
      },
      {
        slug: 'vanda',
        label: 'VANDA (G4–G5)',
        reason: 'Nâng phản xạ đọc đề tiếng Anh HOTS khi con đã nắm được kiến thức cốt lõi.',
      },
    ];
  }
  return [
    {
      slug: 'vanda',
      label: 'VANDA (G4–G5 · Đã xác minh lịch VN)',
      reason: 'Con đủ sức cạnh tranh mạnh với câu hỏi suy luận thí nghiệm tiếng Anh HOTS.',
    },
    {
      slug: 'simso',
      label: 'SIMSO (Primary 4–6)',
      reason: 'Mở rộng sang đấu trường 5 trụ cột quốc tế mùa Q3/2027 để duy trì phong độ.',
    },
  ];
}

export function evaluateDiagnostic(
  questions: Pick<Question, 'id' | 'strandKey' | 'correct'>[],
  answers: Record<string, 'A' | 'B' | 'C' | 'D' | undefined>,
  gradeBand: DiagnosticGradeBand
): DiagnosticResult {
  const strandStats = Object.fromEntries(
    ALL_STRANDS.map((k) => [k, { strandKey: k, correct: 0, total: 0, pct: 0 }])
  ) as Record<StrandKey, DiagnosticStrandStat>;

  let correctCount = 0;
  for (const q of questions) {
    const pick = answers[q.id];
    strandStats[q.strandKey].total += 1;
    if (pick && pick === q.correct) {
      correctCount += 1;
      strandStats[q.strandKey].correct += 1;
    }
  }

  for (const k of ALL_STRANDS) {
    const s = strandStats[k];
    s.pct = s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0;
  }

  const total = questions.length;
  const accuracyPct = total > 0 ? Math.round((correctCount / total) * 100) : 0;

  let tier: DiagnosticTier = 'foundation';
  let tierLabel = 'Nền tảng — Cần xây gốc khái niệm & từ vựng';
  let tierSummary =
    'Con đang làm quen với khoa học bằng tiếng Anh. Giai đoạn này nên ưu tiên học trực quan qua Lab tương tác, nắm chắc 30–50 thuật ngữ cốt lõi trước khi bấm giờ thi.';

  if (accuracyPct >= 80) {
    tier = 'olympiad_ready';
    tierLabel = 'Sẵn sàng thi quốc tế — Chinh phục câu hỏi HOTS L2–L3';
    tierSummary =
      'Con có nền tảng khoa học & phản xạ đọc hiểu rất tốt! Nên luyện đề chuẩn 30 câu theo đúng luật chấm trừ điểm để tối ưu điểm số ở vòng Quốc gia.';
  } else if (accuracyPct >= 50) {
    tier = 'ready_mock';
    tierLabel = 'Đủ sức thi thử — Cần luyện phản xạ & chiến thuật làm bài';
    tierSummary =
      'Con đã nắm được phần lớn kiến thức nền. Chỉ cần bổ sung mảng yếu nhất, rèn thói quen bỏ qua câu chưa chắc trên đề trừ điểm và làm đề thi thử đều đặn.';
  }

  const activeStrands = ALL_STRANDS.filter((k) => strandStats[k].total > 0);
  const pool = activeStrands.length > 0 ? activeStrands : ALL_STRANDS;
  const weakestStrand = pool.reduce((minK, k) =>
    strandStats[k].pct < strandStats[minK].pct ? k : minK
  , pool[0]);
  const strongestStrand = pool.reduce((maxK, k) =>
    strandStats[k].pct > strandStats[maxK].pct ? k : maxK
  , pool[0]);

  const recommendedPackage: RecommendedPackage =
    gradeBand === 'g4-5'
      ? {
          title: 'Gói Early-bird Khối 4–5 (IKSC & VANDA) · 249.000đ',
          subtitle: 'Dùng chung 1 lõi 5 trụ cột, kèm Lab tương tác & Phiếu lỗi sai in A4 không giới hạn.',
          ctaLabel: 'Giữ suất Early-bird 249K →',
          action: 'vietqr',
        }
      : {
          title: 'Lộ trình 6 Khóa học 4 bước miễn phí',
          subtitle: 'Củng cố ngay khái niệm cốt lõi kèm Lab trực quan trước khi mở gói chuyên sâu cho khối của con.',
          ctaLabel: 'Vào 6 Khóa học miễn phí →',
          action: 'courses',
        };

  const weakVi = STRAND_DISPLAY_VI[weakestStrand];
  const actionPlan = [
    tier === 'foundation'
      ? `Ôn lại 10–15 thuật ngữ ${weakVi} trong Sổ từ vựng Khoa học & nghe phát âm mỗi ngày.`
      : `Làm 1 bộ chuyên đề ${weakVi} (10 câu) để lấp ngay lỗ hổng điểm số.`,
    'Thực hành 1 bài Lab tương tác 4 bước để hiểu bản chất thay vì học thuộc đáp án.',
    tier === 'olympiad_ready'
      ? 'Làm đề chuẩn 30 câu (luật VANDA / IKSC / HKISO) mỗi tuần và in Phiếu câu sai A4.'
      : 'Làm đề chẩn đoán 10 câu sau 7 ngày để kiểm tra lại mức tiến bộ.',
  ];

  return {
    gradeBand,
    tier,
    tierLabel,
    tierSummary,
    correctCount,
    total,
    accuracyPct,
    strandStats,
    weakestStrand,
    strongestStrand,
    recommendedExams: getExamsForBand(gradeBand, tier),
    recommendedPackage,
    recommendedBooks: getBooksForBand(gradeBand, tier),
    actionPlan,
  };
}
