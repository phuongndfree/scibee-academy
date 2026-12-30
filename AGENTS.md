# AGENTS.md — SciBee Academy Constitution

**Read this document BEFORE editing any file or opening any PR.**

## 1. Project Identity
- **Product:** **SciBee Academy** — Bilingual International Science Olympiad platform (Vietnam Wave 1: Grade 4–5 **VANDA & IKSC 2027**).
- **Live Site:** https://phuongndfree.github.io/scibee-academy/
- **Repository:** https://github.com/phuongndfree/scibee-academy (`main` branch)
- **Supabase Project ID:** `gnknstycuylfxrxvuowj` (`ap-southeast-1` Singapore)
- **Legal Beneficiary:** `VPBank · 906288528 · Hộ kinh doanh sách APP ANBEE`

## 2. Mandatory Reading Order
1. `AGENTS.md` (this file — architecture & hard guardrails)
2. `docs/PROGRESS_TRACKER.md` (live status, `[x]` / `[ ]` milestones & verification proof)
3. `docs/HANDOFF_ROADMAP.md` (scoped tickets `P0-1`, `P0-2`, `P1-1`, `P1-2`, `P2-1`)
4. `docs/PRD_AND_STRATEGY.md` (product scope, pricing, 2027 exam calendar, compliance)
5. `docs/ADR/` (Architecture Decision Records — do not reverse without a new ADR!)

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

## 5. Git & Multi-Agent PR Workflow
- Work on a dedicated branch: `feat/<ticket-id>-<short-name>` (e.g., `feat/P0-1-admin-portal`).
- Keep changes strictly inside the ticket's allowed folders.
- Open a Pull Request targeting `main` with:
  1. Summary of changes.
  2. Exact output of `npm run verify`.
  3. Updated checkbox & proof in `docs/PROGRESS_TRACKER.md`.
- Wait for **CI Quality Gate** (`.github/workflows/ci.yml`) to turn **green** before merging.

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
