## Ticket & Agent Metadata
- **Feature ID:** `F-__` (xem `docs/FEATURE_REGISTRY.md`)
- **Ticket ID:** `INT-__` / `P0-__` / `P1-__`
- **Chủ sở hữu thực hiện (Owner):**
  - [ ] `Agent của Phương`
  - [ ] `Agent của Châu`
  - [ ] `Hợp tác Phương + Châu`
- **Agent / Role:** `Agent A (Builder)` / `Agent B (Reviewer)` / `Agent C (Arbiter)` — Model: `________`
- **Branch:** `feat/F-__-<phuong|chau>-<short-name>`

## Summary
- Briefly describe what changed and why.

## Modified Folders (Scope Lock Check)
- [ ] All changes stay strictly inside the ticket's **Exclusive Folders** listed in `docs/HANDOFF_ROADMAP.md`
- [ ] No forbidden files modified (applied migrations `001`/`002`, `.env*`, unrelated feature folders)

## Mandatory Verification Checklist
- [ ] `npm run verify` passed (`eslint` 0 errors, `tsc --noEmit` 0 errors, `vitest run src` green, `vite build` green)
- [ ] `npm run test:e2e` passed (Playwright Chromium — required if UI/routing changed)
- [ ] If Supabase DB changed: new numbered migration added (`003_*.sql`+), RLS enabled on every `public` table, Security Advisor returned `0` lints

## Handoff Sync (Write-Last)
- [ ] Updated `docs/FEATURE_REGISTRY.md` (đăng ký chủ sở hữu & đề xuất tính năng kế tiếp)
- [ ] Updated `docs/PROGRESS_TRACKER.md` (`[x]` + verification proof)
- [ ] Updated `docs/EXPERIMENTS.md` (metrics row)
- [ ] Updated `docs/DEAD_ENDS.md` (only if an approach failed or was rejected)
- [ ] Overwrote `docs/HANDOFF.md` (`< 30` lines, exact `Next_Role`)
