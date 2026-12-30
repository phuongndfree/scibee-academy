## Ticket & Agent Metadata
- **Ticket ID:** `INT-__` / `P0-__` / `P1-__`
- **Agent / Role:** `Agent A (Builder)` / `Agent B (Reviewer)` / `Agent C (Arbiter)` — Model: `________`
- **Branch:** `feat/<ticket-id>-<short-name>`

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
- [ ] Updated `docs/PROGRESS_TRACKER.md` (`[x]` + verification proof)
- [ ] Updated `docs/EXPERIMENTS.md` (metrics row)
- [ ] Updated `docs/DEAD_ENDS.md` (only if an approach failed or was rejected)
- [ ] Overwrote `docs/HANDOFF.md` (`< 30` lines, exact `Next_Role`)
