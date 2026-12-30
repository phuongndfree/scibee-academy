# HANDOFF — SciBee Academy

- **Status:** `OK` <!-- OK | DISPUTE -->
- **Round:** `1`
- **Last_Role:** `Antigravity` (Tech Lead)
- **Next_Role:** `Collaborator Agent (chaund-N0 / Claude)` hoặc `Antigravity`
- **Stage:** `M2.5 Hardening Done → Ready for chaund-N0 Cherry-Pick Integration (INT-1..INT-3)`

## Current `main` State
- **Base:** Commit `148b24a` + this multi-agent collab standardization.
- **Quality Gates (all GREEN):** `eslint src api` (`0` errors), `tsc --noEmit` (`0` errors), `vitest run src` (`31/31`), `vite build` (`394.56 kB` main bundle, `0` chunk warnings), Playwright E2E (`6/6` Chromium flows), GitHub Branch Protection **`main protected: True`** (requires check `verify`).
- **Live Cloud:** GitHub Pages HTTP `200` · Supabase `gnknstycuylfxrxvuowj` (`001` + `002` applied, Security Advisor `0` lints, `#admin` live with `phuongndfree@gmail.com`).

## CRITICAL WARNING (Read Before Touching DB)
- **DO NOT run `chaund-N0`'s 11 local migrations (`20261229000100..001100`) on live Supabase Cloud (`gnknstycuylfxrxvuowj`)!** They conflict with applied `002_admin_and_settings.sql`.
- Full audit & clean 3-PR plan: [`docs/INTEGRATION_AUDIT_chaund-N0.md`](./INTEGRATION_AUDIT_chaund-N0.md).

## Next Actions (Zero File Overlap)
1. **Collaborator Agent (`chaund-N0` / Claude):** Pick **`INT-2`** (*Courses UI + Privacy NĐ 13/2023 + CSV Importer*) OR **`INT-1`** (*Bridge migration `003` + Docker local DB + 69 RLS tests*). Create branch `feat/INT-X-<slug>` and **open a Draft PR early**.
2. **Founder (`phuongndfree@gmail.com`):** Confirm whether package `249K` unlocks `VANDA + IKSC` or `VANDA + HKISO`, and optionally sign up once at `#admin` (`Tạo MK lần đầu`).
3. **Antigravity (Tech Lead):** Review incoming Draft PRs against `AGENTS.md`, `docs/DEAD_ENDS.md`, and Security Advisor.
