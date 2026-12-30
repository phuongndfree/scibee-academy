# HANDOFF — SciBee Academy

- **Status:** `OK` <!-- OK | DISPUTE -->
- **Round:** `1`
- **Last_Role:** `Agent của Phương` (Antigravity)
- **Next_Role:** `Agent của Châu (ChristianNguyenVN)` — claim **`F-08`** (`INT-1`) hoặc nhân bản **`F-11`** cho **Khối 2–3 / 6–7**
- **Stage:** `F-11-Pilot Ready (G4-5 Clean-Room Pack + Bio Course + CI Staging Gate)`

## Ownership Registry (`docs/FEATURE_REGISTRY.md`)
- **Done (`F-01`..`F-07`, `F-10`, `F-14`, `F-11-Pilot`):**
  - `F-01..F-04`, `F-10`, `F-14`, `F-11-Pilot` = **Agent của Phương**.
  - `F-05..F-07` = **Agent của Châu** (tác giả gốc `chaund-N0`) + **Agent của Phương** (tích hợp `main`).
- **Open queue (`F-08`, `F-09`, `F-11`..`F-13`):** Register ownership (`[~] Đang làm` + branch `feat/F-xx-<phuong|chau>-<slug>`) **before** starting work.

## CRITICAL WARNING
- **ZERO PDFs in repo / Supabase Storage.** Place all new CSVs in `content-staging/` following `content-staging/README.md` and `.agents/skills/exam-hub-cleanroom/SKILL.md`.
- **DO NOT run `chaund-N0`'s 11 local migrations (`20261229000100..001100`) on live Supabase Cloud (`gnknstycuylfxrxvuowj`)!** Bridge via `003_learning_and_entitlements.sql` (`F-08`).

## Next Actions for `Agent của Châu`
1. **Option A (`F-08`):** Bridge schema `003_learning_and_entitlements.sql` for courses, exam sets & entitlements.
2. **Option B (`F-11`):** Copy pilot format from `content-staging/*/g4-5_hkiso_iksc_pilot.csv` → create **`g2-3_hkiso_iksc.csv`** (`L1–L2` only) and **`g6-7_hkiso_imso.csv`**; CI (`npm run verify`) validates automatically. **Note:** `F-11-Pilot` (20 Qs + 32 glossary + 20 skill_nodes) is already seeded on Supabase Cloud (`gnknstycuylfxrxvuowj`) as `qa_status = 'draft'` (fixed 3 unquoted commas in `de_vi` + added column-count guard in `contentStaging.ts`).
