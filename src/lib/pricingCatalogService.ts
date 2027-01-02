import { supabase } from './supabase';
import { buildUserAccess, type EntitlementLike, type PackageLevelLike, type UserAccess } from './entitlementGate';

export interface LevelCatalogOption {
  id: string;
  certificationName: string;
  gradeFrom: number;
  gradeTo: number;
  openSets: number;
  approvedQuestions: number;
}

export interface LiveCatalogStats {
  openExamSetsCount: number;
  approvedQuestionsCount: number;
  glossaryCount: number;
  coursesCount: number;
  labsCount: number;
}

export const FREE_DEFAULT_ACCESS: UserAccess = {
  isAdmin: false,
  unlockedLevelIds: new Set<string>(),
  hasPro: false,
  hasAnyPaid: false,
};

export async function fetchPricingCatalogAndAccess(): Promise<{
  levels: LevelCatalogOption[];
  openExamSetsCount: number;
  approvedQuestionsCount: number;
  glossaryCount: number;
  coursesCount: number;
  access: UserAccess;
}> {
  if (!supabase) {
    return {
      levels: [],
      openExamSetsCount: 0,
      approvedQuestionsCount: 0,
      glossaryCount: 0,
      coursesCount: 8,
      access: FREE_DEFAULT_ACCESS,
    };
  }

  const [certsRes, levelsRes, setsRes, qRes, glossRes, coursesRes, pkgLevelsRes, sessionRes] = await Promise.all([
    supabase.from('certifications').select('id, name'),
    supabase.from('exam_levels').select('id, certification_id, grade_from, grade_to'),
    supabase.from('exam_sets').select('id, level_id').eq('is_open', true),
    supabase.from('questions').select('exam_set_id').eq('qa_status', 'approved'),
    supabase.from('glossary_terms').select('term', { count: 'exact', head: true }),
    supabase.from('courses').select('id', { count: 'exact', head: true }),
    supabase.from('package_levels').select('package_code, level_id'),
    supabase.auth.getSession(),
  ]);

  const certNameById = new Map<string, string>();
  for (const c of certsRes.data ?? []) certNameById.set(c.id, c.name);

  const setToLevel = new Map<string, string>();
  const openSetsByLevel = new Map<string, number>();
  for (const s of setsRes.data ?? []) {
    if (!s.level_id) continue;
    setToLevel.set(s.id, s.level_id);
    openSetsByLevel.set(s.level_id, (openSetsByLevel.get(s.level_id) ?? 0) + 1);
  }

  const approvedQsByLevel = new Map<string, number>();
  for (const q of qRes.data ?? []) {
    if (!q.exam_set_id) continue;
    const lvl = setToLevel.get(q.exam_set_id);
    if (!lvl) continue;
    approvedQsByLevel.set(lvl, (approvedQsByLevel.get(lvl) ?? 0) + 1);
  }

  const levels: LevelCatalogOption[] = (levelsRes.data ?? [])
    .map((el) => ({
      id: el.id,
      certificationName: certNameById.get(el.certification_id) ?? '',
      gradeFrom: el.grade_from,
      gradeTo: el.grade_to,
      openSets: openSetsByLevel.get(el.id) ?? 0,
      approvedQuestions: approvedQsByLevel.get(el.id) ?? 0,
    }))
    .filter((l) => Boolean(l.certificationName))
    .sort((a, b) => a.certificationName.localeCompare(b.certificationName) || a.gradeFrom - b.gradeFrom);

  let access: UserAccess = FREE_DEFAULT_ACCESS;
  const user = sessionRes.data.session?.user;
  if (user) {
    const [entRes, profileRes] = await Promise.all([
      supabase
        .from('entitlements')
        .select('package_code, expires_at, revoked_at')
        .eq('household_id', user.id),
      supabase.from('profiles').select('role').eq('id', user.id).maybeSingle(),
    ]);
    const isAdmin = profileRes.data?.role === 'admin';
    access = buildUserAccess(
      (entRes.data ?? []) as EntitlementLike[],
      (pkgLevelsRes.data ?? []) as PackageLevelLike[],
      isAdmin
    );
  }

  return {
    levels,
    openExamSetsCount: (setsRes.data ?? []).length,
    approvedQuestionsCount: (qRes.data ?? []).length,
    glossaryCount: glossRes.count ?? 0,
    coursesCount: coursesRes.count ?? 8,
    access,
  };
}
