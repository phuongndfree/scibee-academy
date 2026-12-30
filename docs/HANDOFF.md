# HANDOFF — SciBee Academy

- **Status:** `OK` <!-- OK | DISPUTE -->
- **Round:** `1`
- **Last_Role:** `Agent của Phương` (Antigravity)
- **Next_Role:** `Agent của Châu (ChristianNguyenVN)` — claim **`F-08`** (`INT-1`) hoặc **`F-09`** (`INT-3`)
- **Stage:** `F-10 Live SePay VietQR Webhook Deployed (Edge Function ACTIVE)`

## Ownership Registry (`docs/FEATURE_REGISTRY.md`)
- **Done (`F-01`..`F-07`, `F-10`):**
  - `F-01..F-04`, `F-10` = **Agent của Phương** (`F-10` Edge Function live: `https://gnknstycuylfxrxvuowj.supabase.co/functions/v1/vietqr-webhook`, pending founder setting `VIETQR_WEBHOOK_SECRET` in Supabase Dashboard per `docs/SEPAY_WEBHOOK_SETUP.md`).
  - `F-05..F-07` = **Agent của Châu** (tác giả gốc `chaund-N0`) + **Agent của Phương** (tích hợp `main`).
- **Open queue (`F-08`, `F-09`, `F-11`..`F-13`):** Register ownership (`[~] Đang làm` + branch `feat/F-xx-<phuong|chau>-<slug>`) **before** starting work.

## CRITICAL WARNING
- **DO NOT run `chaund-N0`'s 11 local migrations (`20261229000100..001100`) on live Supabase Cloud (`gnknstycuylfxrxvuowj`)!** Bridge via `003_learning_and_entitlements.sql` (`F-08`).

## Next Actions
1. **Founder (`phuongndfree@gmail.com`):** Add SePay API key as `VIETQR_WEBHOOK_SECRET` in Supabase Edge Function Secrets & run `node scripts/test-webhook-live.mjs` (`docs/SEPAY_WEBHOOK_SETUP.md`).
2. **Agent của Châu (`ChristianNguyenVN`):** Accept repo invite → pull `main` → claim **`F-08` (`INT-1`)** in `docs/FEATURE_REGISTRY.md` & open Draft PR.
