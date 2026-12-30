# SciBee Academy — Engineering Handoff Roadmap

> Every ticket below is scoped to prevent cross-agent conflicts. Follow `AGENTS.md` strictly: work on `feat/<ticket-id>-<short-name>`, pass `npm run verify`, update `docs/PROGRESS_TRACKER.md`, and open a PR for CI review.

---

## Ticket `P0-1`: Real Admin Portal (`/admin`) + Global Site Settings
- **Goal:** Replace the browser-local `localStorage` "Admin Lite" tab inside `ParentCornerView.tsx` with a real, Supabase Auth-protected Admin Portal so the founder and QA teachers can operate globally from any device.
- **Allowed Files / Folders:**
  - `supabase/migrations/002_admin_and_settings.sql`
  - `src/features/admin/**` (new isolated feature module, each component `< 250` lines)
  - `src/lib/adminService.ts` (typed gateway to Supabase)
  - `src/lib/database.generated.ts` (regenerate after applying `002`)
  - `src/config/site.ts` (merge remote `site_settings` over defaults)
  - `src/App.tsx` (mount `/admin` hash or route cleanly without breaking GitHub Pages `./` base!)
- **DB Migration Spec (`002_admin_and_settings.sql`):**
  1. Create `public.site_settings` (singleton row `id = 'default'`, columns: `brand_name`, `zalo_phone`, `zalo_group_url`, `email`, `expert_json`, `pricing_json`, `updated_at`, `updated_by`).
  2. Create a `SECURITY DEFINER` helper `public.is_admin()` (and `public.is_teacher_or_admin()`) checking `public.profiles.role IN ('admin')` or JWT `app_metadata` — **NEVER `user_metadata` and NEVER `auth.role()`**.
  3. RLS Policies:
     - `site_settings`: public `SELECT`; `UPDATE`/`INSERT` only `is_admin()`.
     - `orders`, `leads`: `SELECT`/`UPDATE` only `is_admin()`. (Preserve anonymous `INSERT` for checkout/lead capture!)
     - `bug_reports`: `SELECT`/`UPDATE` for `is_teacher_or_admin()`.
     - `questions`: `SELECT`/`INSERT`/`UPDATE` all `qa_status` rows for `is_teacher_or_admin()`; only `is_admin()` can set `qa_status = 'approved'`.
     - `glossary_terms`: `INSERT`/`UPDATE` for `is_teacher_or_admin()`.
  4. Run Supabase Security Advisor (`get_advisors`) and verify **0 security lints**.
- **Required 5 Admin Modules:**
  1. **Dashboard Đèn Giao Thông Nấc 0:** Fetches live counts from `exam_attempts`, `leads`, `orders` and renders `evaluateTrafficLight()` from `src/domain/scoring.ts`.
  2. **Orders & Leads CRM:** Filter by status (`pending_transfer` / `paid` / `activated` / `refunded`), 1-click status update, filter by `ref_code`, CSV export.
  3. **CMS Questions & Glossary (2-Layer QA):** Create/edit/hide questions, validate with `QuestionSchema` (`zod`) before saving, bulk JSON import, `teacher_qa` moves `draft → teacher_reviewed`, `admin` approves `→ approved`.
  4. **Bug Bounty Triage (`bug_reports`):** View open reports, click `Verify` (sets `status = 'verified'` & awards stars) or `Reject`, link directly to question editor.
  5. **Global Site Settings (`site_settings`):** Edit Zalo phone/group, Expert Profile, pricing, deadlines — takes effect globally for all visitors.
- **Definition of Done:** `npm run verify` green, CI green, Security Advisor 0 lints, `M2-1..M2-6` checked off in `docs/PROGRESS_TRACKER.md`.

---

## Ticket `P0-2`: SePay / Casso Webhook Live Deployment
- **Goal:** Connect `api/vietqr-webhook.ts` to live VPBank notifications via Vercel so transfers auto-activate orders.
- **Prereq:** User clicks **Connect GitHub** in Vercel Dashboard for team `Bee` (`prj_8fGBjlaE8WGVwwZyCNdYjAj57dWl`).
- **Env vars (server-only on Vercel):** `VIETQR_WEBHOOK_SECRET`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`.
- **Tests:** Idempotency test (duplicate `webhook_tx_id` returns 200 without double-activating) + invalid signature returns 401.

---

## Ticket `P0-3`: Learning Platform Core DB (`003_learning_platform_core.sql`)
- **Goal:** Enable selling structured courses with **Lessons → Practice → Exams** unlocked via `orders`.
- **Schema upgrades on existing tables:**
  - `skill_nodes`: add `prerequisite_ids text[]`, `grade_min smallint`, `grade_max smallint`, `hero_lab_id text`, `phet_sim_url text`.
  - `questions`: add `usage_type text check (usage_type in ('practice', 'exam', 'both'))`.
  - `wrong_items`: add FSRS columns (`stability`, `difficulty`, `reps`, `lapses`, `last_reviewed_at`).
- **6 new RLS-protected tables:**
  - `courses` (sellable bundles: VANDA/IKSC G4–5, Cambridge...)
  - `course_modules` (ordered chapters/weeks)
  - `lessons` (bilingual summary + Hero Lab/PhET link + 3-min home experiment + `is_free_preview`)
  - `exams` (fixed exam shell with scoring rule + `question_ids[]`)
  - `enrollments` (365-day access granted when `orders.status = 'activated'`)
  - `lesson_progress` (per-student completion tracking)
- **RLS rule:** Students/households can only `SELECT` non-preview lessons when an active, unexpired `enrollments` row exists.

---

## Ticket `P1-1`: Two-Lane Content Pipeline (550 Qs for Waves 1–3)
- **Goal:** Scale from 30 Qs → 250 (`15/02`) → 400 (`01/03`) → 550 (`15/03/2027`).
- **Allowed Folders:** `scripts/content/**`, `src/data/**`, `supabase/seed/**`.
- **Contract:** Every generated JSON question MUST pass `QuestionSchema` (`zod`) and every `[[term]]` tag MUST exist in `GLOSSARY` (enforced by `npm run test`).

---

## Ticket `P1-2`: `ts-fsrs` Spaced Repetition & Prerequisite DAG SQL
- **Goal:** Upgrade "Phòng thí nghiệm lỗi sai" from fixed 2–3 day intervals to **`ts-fsrs`** and implement prerequisite skill recommendations with **pure SQL DAG** (see `ADR-001`).
- **Migration:** `supabase/migrations/003_fsrs_and_prereqs.sql` (adds `stability`, `difficulty`, `reps`, `lapses`, `last_reviewed_at` to `wrong_items` and `prerequisite_ids text[]` to `skill_nodes`).
- **Tests:** Pure domain unit tests in `src/domain/__tests__/fsrs.test.ts` and `prereqs.test.ts`.

---

## Ticket `P2-1`: PhET Embeds + Grounded Socratic AI Edge Function
- **Goal:** Add curated PhET Interactive Simulations catalog (`ADR-002`) and paid Phase 2 AI Socratic Copilot via Supabase Edge Function (`ADR-003`).
- **Constraint:** Never add Python/PyTorch/NeMo servers. Enforce strict JSON output schema and grounded context (`question` + `glossary_terms` + `audit_source`).
