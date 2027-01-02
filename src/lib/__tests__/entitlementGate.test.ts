import { describe, expect, it } from 'vitest';
import { buildUserAccess, isCourseUnlocked, isExamSetUnlocked, isLabUnlocked, isPdfAndWrongSheetUnlocked } from '../entitlementGate';

const future = '2030-01-01T00:00:00.000Z';
const now = new Date('2027-01-01T00:00:00.000Z');

describe('entitlement access gate', () => {
  it('unions levels for active entitlements and ignores revoked or expired rows', () => {
    const access = buildUserAccess([
      { package_code: 'EXAM90_HKISO_G45', expires_at: future, revoked_at: null },
      { package_code: 'PRO365_IKSC_G45', expires_at: future, revoked_at: '2026-12-31T00:00:00Z' },
      { package_code: 'PRO365_VANDA_G45', expires_at: '2026-01-01T00:00:00Z', revoked_at: null },
    ], [{ package_code: 'EXAM90_HKISO_G45', level_id: 'level-1' }], false, now);
    expect([...access.unlockedLevelIds]).toEqual(['level-1']);
    expect(access.hasAnyPaid).toBe(true);
    expect(access.hasPro).toBe(false);
  });

  it('recognizes Pro, legacy bundle, and admin access', () => {
    expect(buildUserAccess([{ package_code: 'PRO365_HKISO_G45', expires_at: future, revoked_at: null }], [], false, now).hasPro).toBe(true);
    expect(buildUserAccess([{ package_code: 'G45_VANDA_IKSC_EARLYBIRD', expires_at: future, revoked_at: null }], [], false, now).hasPro).toBe(true);
    expect(buildUserAccess([], [], true, now)).toMatchObject({ isAdmin: true, hasPro: true, hasAnyPaid: true });
  });

  it('keeps the first set, lever lab, and first course free', () => {
    const free = buildUserAccess([], [], false, now);
    expect(isExamSetUnlocked('first', 'x', ['first', 'second'], free)).toBe(true);
    expect(isExamSetUnlocked('second', 'x', ['first', 'second'], free)).toBe(false);
    expect(isLabUnlocked('lever', free)).toBe(true);
    expect(isLabUnlocked('circuit', free)).toBe(false);
    expect(isCourseUnlocked(0, free)).toBe(true);
    expect(isCourseUnlocked(1, free)).toBe(false);
    expect(isPdfAndWrongSheetUnlocked(free)).toBe(false);
  });
});
