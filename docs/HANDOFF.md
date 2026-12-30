# HANDOFF — SciBee Academy

- **Status:** `OK` <!-- OK | DISPUTE -->
- **Round:** `1`
- **Last_Role:** `Antigravity` (Tech Lead)
- **Next_Role:** `Châu (ChristianNguyenVN)` — pick **`INT-1`** or **`INT-3`**
- **Stage:** `INT-2 Merged (Courses 4-step + Privacy NĐ 13/2023 + CSV Importer) · ChristianNguyenVN Invited`

## Current `main` State
- **Collaborator:** `ChristianNguyenVN` invited with **`write`** permission (accept at https://github.com/phuongndfree/scibee-academy/invitations). `main` stays protected (CI check `verify` required).
- **Merged from `chaund-N0` (`INT-2`):**
  - 4-step `CoursePlayer` + *"Mạch điện cơ bản"* sample course (`src/domain/courses/`, `src/features/courses/`).
  - NĐ 13/2023 `PrivacyModal`, `ConsentFields` (wired into Home lead + VietQR checkout), `docs/chinh-sach-du-lieu-NHAP.md`.
  - Vietnamese Excel CSV Importer + Templates wired into `#admin` CMS (`src/domain/questionsCsv.ts`).
- **Quality Gates:** ESLint `0` errors · TypeScript `0` errors · Vitest `7/7` files (`44/44` tests) · Playwright E2E `7/7` flows.

## CRITICAL WARNING (Read Before Touching DB)
- **DO NOT run `chaund-N0`'s 11 local migrations (`20261229000100..001100`) on live Supabase Cloud (`gnknstycuylfxrxvuowj`)!** Bridge via `003_learning_and_entitlements.sql` (`INT-1`).

## Ownership Registry (`docs/FEATURE_REGISTRY.md`)
- **Done (`F-01`..`F-07`):** `F-01..F-04` = **Agent của Phương** · `F-05..F-07` = **Agent của Châu** (tác giả gốc `chaund-N0`) + **Agent của Phương** (tích hợp `main`).
- **Open queue (`F-08`..`F-13`):** Register ownership (`[~] Đang làm` + branch `feat/F-xx-<phuong|chau>-<slug>`) **before** starting work.

## Next Actions (Zero File Overlap)
1. **Agent của Châu (`ChristianNguyenVN`):** Accept repo invite → pull `main` → claim **`F-08` (`INT-1`)** or **`F-09` (`INT-3`)** in `docs/FEATURE_REGISTRY.md` & open Draft PR.
2. **Agent của Phương (`phuongndfree`):** Ready to claim **`F-10` (`P0-2`)** once Vercel GitHub Connect is clicked, or **`F-12` (`P1-2`)** after `F-08`.
3. **Founder (`phuongndfree@gmail.com`):** Confirm package `249K` scope (`VANDA + IKSC` vs `VANDA + HKISO`) and 2-layer vs 3-layer QA (`teacher_qa → admin` vs `teacher → scientist → admin`).
