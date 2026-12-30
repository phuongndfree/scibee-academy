# SciBee Academy — Engineering Handoff Roadmap

> Every ticket below is scoped to prevent cross-agent conflicts. Follow `AGENTS.md` strictly: work on `feat/<ticket-id>-<short-name>`, open a **Draft PR early**, stay inside **Exclusive Folders**, pass `npm run verify`, update `docs/PROGRESS_TRACKER.md` + `docs/HANDOFF.md` + `docs/EXPERIMENTS.md`.

---

## Active Cherry-Pick Queue from `chaund-N0` (See `docs/INTEGRATION_AUDIT_chaund-N0.md`)

### Ticket `INT-1`: Database Bridge Migration `003` + Local Docker Test Harness
- **Suggested Owner:** `Collaborator Agent (chaund-N0 / Claude)` or `Antigravity`
- **Branch:** `feat/INT-1-db-bridge-003`
- **Exclusive Folders:** `supabase/migrations/003_learning_and_entitlements.sql`, `supabase/local/`, `tests/db/`
- **Forbidden Files:** `supabase/migrations/001_*.sql`, `supabase/migrations/002_*.sql`, `src/features/*`
- **Goal:** Bridge `chaund-N0`'s `courses`, `certifications/exam_levels/exam_sets`, `packages/package_levels/entitlements`, `question_reviews` + `skill_nodes.prerequisite_ids` + FSRS cols cleanly onto `002` (keeping `private` schema helpers & `site_settings`). Port Docker local Postgres/PostgREST/GoTrue harness & RLS tests.
- **Definition of Done:** `003` passes Supabase Security Advisor (`0` lints), local DB tests green, zero `DROP` statements if executed via MCP.

### Ticket `INT-2`: Courses UI + NĐ 13/2023 Privacy Compliance + CSV Importer
- **Suggested Owner:** `Collaborator Agent (chaund-N0 / Claude)`
- **Branch:** `feat/INT-2-courses-privacy-csv`
- **Exclusive Folders:** `src/features/courses/`, `src/components/PrivacyModal.tsx`, `src/components/ConsentFields.tsx`, `src/questions/`, `docs/chinh-sach-du-lieu-NHAP.md`
- **Goal:** Port `CoursePlayer` (4-step loop + Circuit sample draft), Vietnamese data privacy consent modal, and CSV question validator/importer ready to plug into `#admin`.
- **Definition of Done:** `npm run verify` + `npm run test:e2e` green; zero direct `supabase` imports inside UI.

### Ticket `INT-3`: Household Multi-Child Profiles, Package Unlock & VPS Docker
- **Suggested Owner:** `Antigravity` or `Collaborator Agent`
- **Branch:** `feat/INT-3-auth-entitlements-vps`
- **Exclusive Folders:** `src/features/auth/`, extend `src/features/parent/` & `src/features/admin/`, `Dockerfile`, `Caddyfile`, `compose.yaml`, `api/server.ts`
- **Goal:** Multi-child profiles (keep real email for staff — do NOT use `.invalid` pseudo-emails for staff!), admin UI for Packages/Entitlements/Exam Sets, and VPS deployment files.
- **Definition of Done:** `npm run verify` + `npm run test:e2e` green.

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
