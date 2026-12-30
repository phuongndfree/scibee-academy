# HANDOFF — SciBee Academy

- **Status:** `OK` <!-- OK | DISPUTE -->
- **Round:** `1`
- **Last_Role:** `Agent của Phương` (Antigravity)
- **Next_Role:** `Agent của Châu (ChristianNguyenVN)` — claim **`F-08`** (`INT-1`) hoặc **`F-11`** (dùng skill `.agents/skills/exam-hub-cleanroom/SKILL.md`)
- **Stage:** `F-14 Exam Hubs (Trang tính2) + Clean-Room Skill Packaged`

## Ownership Registry (`docs/FEATURE_REGISTRY.md`)
- **Done (`F-01`..`F-07`, `F-10`, `F-14`):**
  - `F-01..F-04`, `F-10`, `F-14` = **Agent của Phương** (Exam Hubs 8 kỳ × 5 khối live tại `#exams` / `#exams/<slug>`, Zero-PDF Clean-room Skill tại `.agents/skills/exam-hub-cleanroom/SKILL.md`).
  - `F-05..F-07` = **Agent của Châu** (tác giả gốc `chaund-N0`) + **Agent của Phương** (tích hợp `main`).
- **Open queue (`F-08`, `F-09`, `F-11`..`F-13`):** Register ownership (`[~] Đang làm` + branch `feat/F-xx-<phuong|chau>-<slug>`) **before** starting work.

## CRITICAL WARNING
- **ZERO PDFs in repo / Supabase Storage.** Follow `.agents/skills/exam-hub-cleanroom/SKILL.md` for all content imports.
- **DO NOT run `chaund-N0`'s 11 local migrations (`20261229000100..001100`) on live Supabase Cloud (`gnknstycuylfxrxvuowj`)!** Bridge via `003_learning_and_entitlements.sql` (`F-08`).

## Next Actions
1. **Content / `F-11`:** Transform offline references (GSA Bio + Thầy Thắng Grade 4–5 + HKISO/IKSC Keys) into Clean-room CSVs (`F-07`) & 4-step Courses (`F-05`) following `exam-hub-cleanroom` skill.
2. **Founder (`phuongndfree@gmail.com`):** Add `VIETQR_WEBHOOK_SECRET` in Supabase Dashboard when ready to activate auto-payment (`docs/SEPAY_WEBHOOK_SETUP.md`).
