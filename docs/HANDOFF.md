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

## Next Actions (Zero File Overlap)
1. **Châu (`ChristianNguyenVN`):** Accept repo invite → pull `main` → open Draft PR for **`INT-1`** (*Bridge migration `003` + Docker local DB + 69 RLS tests*) OR **`INT-3`** (*Multi-child Household Auth + Package Unlock + VPS Docker*).
2. **Founder (`phuongndfree@gmail.com`):** Confirm package `249K` scope (`VANDA + IKSC` vs `VANDA + HKISO`) and 2-layer vs 3-layer QA (`teacher_qa → admin` vs `teacher → scientist → admin`).
