export interface EntitlementLike {
  package_code: string;
  expires_at: string;
  revoked_at: string | null;
}

export interface PackageLevelLike {
  level_id: string;
  package_code: string;
}

export interface UserAccess {
  isAdmin: boolean;
  unlockedLevelIds: Set<string>;
  hasPro: boolean;
  hasAnyPaid: boolean;
}

export function buildUserAccess(
  entitlements: readonly EntitlementLike[],
  packageLevelsMap: readonly PackageLevelLike[] | ReadonlyMap<string, readonly string[]>,
  isAdmin: boolean,
  now: Date = new Date()
): UserAccess {
  const active = entitlements.filter((e) => !e.revoked_at && Number.isFinite(Date.parse(e.expires_at)) && Date.parse(e.expires_at) > now.getTime());
  const codes = new Set(active.map((e) => e.package_code));
  const levels = new Set<string>();
  const rows: readonly PackageLevelLike[] = Array.isArray(packageLevelsMap) ? packageLevelsMap : [];
  if (packageLevelsMap instanceof Map) {
    for (const code of codes) for (const id of packageLevelsMap.get(code) ?? []) levels.add(id);
  } else {
    for (const row of rows) if (codes.has(row.package_code)) levels.add(row.level_id);
  }
  if (codes.has('G45_VANDA_IKSC_EARLYBIRD')) {
    for (const row of rows) {
      if (row.level_id) levels.add(row.level_id);
    }
  }
  const hasPro = isAdmin || [...codes].some((code) => code.startsWith('PRO365_') || code === 'G45_VANDA_IKSC_EARLYBIRD');
  return { isAdmin, unlockedLevelIds: levels, hasPro, hasAnyPaid: isAdmin || active.length > 0 };
}

export function isExamSetUnlocked(examSetId: string, levelId: string, orderedOpenSetIdsInLevel: readonly string[], access: UserAccess): boolean {
  return access.isAdmin || orderedOpenSetIdsInLevel[0] === examSetId || access.unlockedLevelIds.has(levelId);
}

export function isLabUnlocked(labId: string, access: UserAccess): boolean {
  return labId === 'lever' || access.hasPro;
}

export function isCourseUnlocked(courseIndex: number, access: UserAccess): boolean {
  return courseIndex === 0 || access.hasPro;
}

export function isPdfAndWrongSheetUnlocked(access: UserAccess): boolean {
  return access.hasAnyPaid || access.isAdmin;
}
