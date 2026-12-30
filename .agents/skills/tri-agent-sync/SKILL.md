---
name: tri-agent-sync
description: >-
  Unified multi-agent synchronization protocol for SciBee Academy (Builder /
  Reviewer / Arbiter). Harmonizes GitHub PR-only workflow, docs/HANDOFF.md,
  docs/DEAD_ENDS.md, docs/EXPERIMENTS.md, docs/PROGRESS_TRACKER.md, and
  docs/HANDOFF_ROADMAP.md with zero file collisions.
---

# Tri-Agent Sync Protocol — SciBee Academy (Unified on `main`)

Single source of truth lives at repo root + `docs/` (replaces the old split `agents/` folder from `chaund-N0`):
- `AGENTS.md` — Constitution, 3-layer ESLint-enforced architecture, hard DO-NOT rules
- `docs/FEATURE_REGISTRY.md` — **Mandatory Ownership Registry** (`Agent của Phương` vs `Agent của Châu`)
- `docs/HANDOFF.md` — Shift-handoff board (`< 30` lines, exact `Status`, `Round`, `Next_Role`)
- `docs/DEAD_ENDS.md` — Failed approaches & banned patterns (do NOT repeat!)
- `docs/EXPERIMENTS.md` — Verified runs & metrics (6-column table)
- `docs/PROGRESS_TRACKER.md` — `[x]` / `[ ]` milestone log with verification proof
- `docs/HANDOFF_ROADMAP.md` — Scoped tickets with exclusive folder write locks

## Roles
- **Agent A — Builder (`Claude` / Executor):** Writes scoped code on `feat/<ticket-id>-<slug>`, runs `npm run verify` + `npm run test:e2e`, opens Draft PR early.
- **Agent B — Reviewer / Tech Lead (`Antigravity`):** Reviews PR diff, security/RLS, architectural compliance (≤ 5 bullet points), tests invariants.
- **Agent C — Arbiter (`Codex`):** Called ONLY when `Status: DISPUTE` after 2 rounds between A & B. Issues `[DECISION-C]` and logs losing path in `docs/DEAD_ENDS.md`.

## Mandatory Read-First (Start of Every Session)
1. Read `AGENTS.md`, `docs/FEATURE_REGISTRY.md`, `docs/HANDOFF.md`, `docs/DEAD_ENDS.md`, and your assigned ticket in `docs/HANDOFF_ROADMAP.md`.
2. Register your ownership (`Agent của Phương` or `Agent của Châu`) in `docs/FEATURE_REGISTRY.md` (`[~] Đang làm`) before editing code.
3. Check if another agent already has an open Draft PR touching the same folders — **never code silently in local-only branches for multiple days**.
4. If `Status: DISPUTE`, only **Agent C** acts; A and B pause debate.

## Mandatory Escalation Rule (2 Rounds Max)
1. **Round 1:** Builder opens PR → Reviewer responds (≤ 5 bullets). If approved → merge after green `verify` CI.
2. **Round 2:** If Reviewer objects, Builder responds once with evidence/fix. Still unresolved → set `Status: DISPUTE` in `docs/HANDOFF.md`, `Next_Role: Agent C`, stop arguing.
3. **Arbiter:** Writes `[DECISION-C]` in `docs/HANDOFF.md`, records rejected path in `docs/DEAD_ENDS.md`, resets `Status: OK`, `Round: 0`.

## Mandatory Write-Last (End of Every Session / PR)
1. Pass `npm run verify` (and `npm run test:e2e` if UI changed).
2. Update `docs/FEATURE_REGISTRY.md` (`[x] Hoàn thành`, owner **`Agent của Phương`** or **`Agent của Châu`**, commit/test proof).
3. Add a metrics row to `docs/EXPERIMENTS.md`.
4. Add `- [DEAD-END] ...` to `docs/DEAD_ENDS.md` if anything failed or was rejected.
5. Update checkbox + proof in `docs/PROGRESS_TRACKER.md`.
6. Overwrite `docs/HANDOFF.md` (`< 30` lines) with exact `Next_Role`.
