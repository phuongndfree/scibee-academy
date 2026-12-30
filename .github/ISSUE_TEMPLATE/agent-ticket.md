---
name: Agent Ticket
about: Giao ticket độc lập cho AI Agent (chống đè chân & xung đột branch)
title: "[TICKET-ID] Short imperative title"
labels: ["agent-ticket"]
---

## Ticket Metadata
- **Feature ID:** `F-__` (đăng ký vào `docs/FEATURE_REGISTRY.md`)
- **Ticket ID:** `INT-__` / `P0-__` / `P1-__`
- **Priority:** `P0` / `P1` / `P2`
- **Chủ sở hữu đăng ký:** `Agent của Phương` / `Agent của Châu` / `Hợp tác Phương + Châu`
- **Branch:** `feat/F-__-<phuong|chau>-<short-name>`

## Goal
- Clear, measurable outcome.

## File Ownership (Write Lock)
- **Allowed / Exclusive Folders:** `src/features/_____/`
- **Forbidden Files:** `supabase/migrations/001_*.sql`, `supabase/migrations/002_*.sql`, `.env*`, unrelated `src/features/*`

## Database Migration Required?
- [ ] No
- [ ] Yes — new numbered file: `supabase/migrations/00X_<name>.sql` (must pass Security Advisor `0` lints)

## Definition of Done
- [ ] `npm run verify` passes
- [ ] `npm run test:e2e` passes (if UI changed)
- [ ] `docs/PROGRESS_TRACKER.md` + `docs/HANDOFF.md` + `docs/EXPERIMENTS.md` updated
- [ ] PR opened targeting `main` and CI check `verify` is green
