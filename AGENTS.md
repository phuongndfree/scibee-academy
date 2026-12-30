# AGENTS.md — SciBee Academy Constitution

**Read this document BEFORE editing any file or opening any PR.**

## 1. Project Identity
- **Product:** **SciBee Academy** — Bilingual International Science Olympiad platform (Vietnam Wave 1: Grade 4–5 **VANDA & IKSC 2027**).
- **Live Site:** https://phuongndfree.github.io/scibee-academy/
- **Repository:** https://github.com/phuongndfree/scibee-academy (`main` branch)
- **Supabase Project ID:** `gnknstycuylfxrxvuowj` (`ap-southeast-1` Singapore)
- **Legal Beneficiary:** `VPBank · 906288528 · Hộ kinh doanh sách APP ANBEE`

## 2. Mandatory Read-First (Before Touching Any File)
1. `AGENTS.md` (this file — constitution & hard guardrails)
2. `docs/FEATURE_REGISTRY.md` (**mandatory ownership board** — register `Agent của Phương` vs `Agent của Châu` before starting!)
3. `docs/HANDOFF.md` (`< 30` lines — current shift status, `Next_Role` & warnings)
4. `docs/DEAD_ENDS.md` (banned patterns & past failures — **do NOT repeat**)
5. `docs/PROGRESS_TRACKER.md` (live `[x]` / `[ ]` milestones & verification proof)
6. `docs/HANDOFF_ROADMAP.md` (scoped tickets with **Exclusive Folders** write lock)
7. `docs/ADR/` (Architecture Decision Records — do not reverse without a new ADR)
8. `.agents/skills/tri-agent-sync/SKILL.md` (unified 3-role sync & 2-round escalation protocol)
9. `.agents/skills/exam-hub-cleanroom/SKILL.md` (Zero-PDF Clean-room rule & 5-block Exam Hub workflow)

## 3. Three-Layer Architecture Contract
| Layer | Folder | Rules |
| :--- | :--- | :--- |
| **Domain (Pure Logic)** | `src/domain/` | **ZERO React, ZERO Supabase, ZERO browser globals.** Contains scoring rules, Traffic Light evaluation, physics solvers, Zod contracts. Every function here MUST have Vitest unit tests in `src/domain/__tests__/`. |
| **Data Gateway** | `src/lib/` | **Single entry point** for Supabase (`supabase.ts`, typed via `database.generated.ts`) and `localStorage` (`storage.ts`). UI components MUST NOT call `supabase.from(...)` directly. |
| **UI / Features** | `src/components/` (new modules under `src/features/<area>/`) | Keep files focused and `< 250–300` lines when adding new features (e.g., `src/features/admin/`). Do NOT mix physics formulas or grading math into JSX. |

## 4. Hard DO-NOT Rules (Violations Will Be Rejected)
1. **NO business logic in UI components:** Scoring (`+4/0/0`, `+3/0/-0.75`), physics (Ohm's Law, Torque, Eclipse), and future FSRS scheduling belong in `src/domain/`.
2. **NO direct Supabase imports in UI components:** Route all reads/writes through `src/lib/` or `src/services/`.
3. **NO heavy ML / backend sprawl without an approved ADR:** Do NOT add Python/PyTorch servers, TransE/RotatE embeddings, or NVIDIA NeMo Guardrails. See `docs/ADR/001`, `002`, `003`.
4. **NO insecure Supabase RLS:**
   - Enable RLS on **every** table in `public`.
   - **NEVER** use `user_metadata` or `auth.role()` in RLS policies (use `app_metadata` or a verified `SECURITY DEFINER` role helper).
   - **NEVER** expose public `SELECT` on PII tables (`leads`, `orders`, `bug_reports`).
   - Run Supabase Security Advisor after every migration.
5. **NO secret leaks:** NEVER commit `.env`, `.env.local`, `.env.production`, or expose `SUPABASE_SERVICE_ROLE_KEY` to browser code (`VITE_*`).
6. **NO scope creep / misleading marketing:**
   - Early-bird **`249.000đ`** strictly covers **Grade 4–5 · VANDA & IKSC 2027** with 3 post-Tết delivery waves (`15/02`, `01/03`, `15/03/2027`) and **72h 100% refund guarantee**.
   - NEVER promise Phase 2 features (AI Copilot, Zalo weekly bot, K1–K9 Cambridge) inside the 249.000đ offer.
   - NEVER use the unsourced `"90% phụ huynh bó tay"` claim.
   - NEVER leak internal investor / MRR / shareholder text into the public B2C UI.
7. **NO mutating applied migrations:** NEVER edit `supabase/migrations/001_init_atomic_skill_graph.sql`. Add new numbered migrations (`002_*.sql`, `003_*.sql`).
8. **NO unchecked merges:** Every task MUST pass `npm run verify` (`typecheck` + `test` + `build`) and update its checkbox + proof in `docs/PROGRESS_TRACKER.md`.

## 5. Git, Anti-Collision & Multi-Agent PR Workflow
- **Ownership Registration Rule:** Every feature MUST be registered in `docs/FEATURE_REGISTRY.md` under **`Agent của Phương`** or **`Agent của Châu`** (before starting: `[~] Đang làm`; after completion: `[x] Hoàn thành` + commit/test proof) before moving to the next feature.
- **Anti-Collision Rule:** Open a **Draft PR** or update `docs/HANDOFF.md` **BEFORE editing more than 1 file**. Never work silently in a local-only branch for multiple days (prevents duplicate Admin/CRM work).
- Branch naming MUST include owner: `feat/<F-xx>-phuong-<slug>` or `feat/<F-xx>-chau-<slug>` (e.g., `feat/F-08-chau-db-bridge-003`).
- Keep changes strictly inside the ticket's **Exclusive Folders** (`docs/HANDOFF_ROADMAP.md`).
- Use `.github/PULL_REQUEST_TEMPLATE.md` when opening a PR targeting `main`.
- **Write-Last Rule (mandatory at end of every PR/session):**
  1. Pass `npm run verify` (and `npm run test:e2e` if UI changed).
  2. Update `docs/FEATURE_REGISTRY.md` (`[x] Hoàn thành`, owner **`Agent của Phương`** or **`Agent của Châu`**, commit/test proof).
  3. Log metrics in `docs/EXPERIMENTS.md`.
  4. Record any failed/rejected approach in `docs/DEAD_ENDS.md`.
  5. Update checkbox + proof in `docs/PROGRESS_TRACKER.md`.
  6. Overwrite `docs/HANDOFF.md` (`< 30` lines) with exact `Next_Role`.
- Branch `main` is **protected** — CI check **`verify`** must be **green** before merging.

## 6. Essential Commands
```bash
npm run dev        # Start local Vite dev server
npm run lint       # ESLint architectural guard (no supabase in UI, no react in domain)
npm run typecheck  # tsc --noEmit (strict mode)
npm run test       # vitest run (domain + physics + webhook + admin + content integrity)
npm run test:e2e   # playwright test (6 real Chromium flows incl. mobile 390x844)
npm run build      # tsc --noEmit && vite build
npm run verify     # MANDATORY gate: lint && typecheck && test && build
```
