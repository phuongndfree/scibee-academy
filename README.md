# SciBee Academy 🐝🔬

**Khoa học Quốc tế Song ngữ Tương tác · Khối 4–5 (VANDA & IKSC 2027)**

- **Live Web App:** https://phuongndfree.github.io/scibee-academy/
- **Tech Stack:** React 19 · Vite 6 · TypeScript (Strict) · Tailwind CSS v4 · Supabase Postgres (RLS) · Zod · Vitest · GitHub Actions CI

---

## Multi-Agent Workspace Map (Start Here!)
| File / Folder | Purpose |
| :--- | :--- |
| **[AGENTS.md](./AGENTS.md)** | Constitution, 3-layer ESLint-enforced architecture, hard DO-NOT & anti-collision rules |
| **[docs/FEATURE_REGISTRY.md](./docs/FEATURE_REGISTRY.md)** | **Sổ đăng ký chủ sở hữu** (`Agent của Phương` vs `Agent của Châu`) & hàng đợi tính năng kế tiếp |
| **[docs/HANDOFF.md](./docs/HANDOFF.md)** | Shift-handoff board (`< 30` lines) — read **first** every session |
| **[docs/DEAD_ENDS.md](./docs/DEAD_ENDS.md)** | Banned patterns & past failures — do NOT repeat |
| **[docs/EXPERIMENTS.md](./docs/EXPERIMENTS.md)** | Verified runs & metrics (6-column table) |
| **[docs/PROGRESS_TRACKER.md](./docs/PROGRESS_TRACKER.md)** | Live `[x]` / `[ ]` milestones with verification proof |
| **[docs/HANDOFF_ROADMAP.md](./docs/HANDOFF_ROADMAP.md)** | Scoped tickets (`INT-1..INT-3`, `P0-2`, `P1-1`, `P1-2`, `P2-1`) with Exclusive Folders |
| **[docs/INTEGRATION_AUDIT_chaund-N0.md](./docs/INTEGRATION_AUDIT_chaund-N0.md)** | Side-by-side audit & 3-PR cherry-pick plan for branch `chaund-N0` |
| **[.agents/skills/tri-agent-sync/SKILL.md](./.agents/skills/tri-agent-sync/SKILL.md)** | Unified 3-role sync & 2-round arbitration skill |
| **[.github/PULL_REQUEST_TEMPLATE.md](./.github/PULL_REQUEST_TEMPLATE.md)** | Mandatory PR checklist (`main` branch is protected — CI `verify` required) |
| **[docs/PRD_AND_STRATEGY.md](./docs/PRD_AND_STRATEGY.md)** | Product strategy, pricing (`249k / 399k / 699k / 799k`), 2027 VN exam calendar |
| **[docs/ADR/](./docs/ADR/)** | Accepted Architecture Decision Records |

## Quickstart
```bash
npm install
cp .env.example .env.local   # fill in your Supabase public URL & publishable key
npm run dev                  # start local dev server
```

## Mandatory Quality Gate (Run Before Every Commit / PR)
```bash
npm run verify               # runs eslint && tsc --noEmit && vitest run && vite build
npm run test:e2e             # runs 6 real Chromium E2E smoke tests (incl. mobile 390x844)
```

## Architecture (3 Strict Layers — Enforced by ESLint)
```
src/
├── domain/          # Pure TypeScript (ZERO React / ZERO Supabase) — scoring, physics, webhook, admin, Zod
│   └── __tests__/   # Mandatory Vitest unit & content integrity tests
├── lib/             # Single data gateway (Supabase typed client, contentService, adminService, storage)
├── data/            # Verified Grade 4–5 Science fallback catalog (30 Qs, 5 strands) & 49-term glossary
├── config/          # Centralized site defaults & VietQR URL builder
├── features/        # Independent feature modules (each file < 260 lines):
│   ├── exam/        # Setup, QuestionCard, ResultSummary, BugModal, ExamView
│   ├── labs/        # CircuitLab, LeverLab, EclipseLab, LabsView (lazy-loaded)
│   ├── parent/      # WrongAnswerSheet (A4), ParentHistoryTab, ParentSettingsTab, ParentCornerView
│   └── admin/       # #admin Cloud Portal (5 tabs, lazy-loaded, Supabase Auth + RLS)
└── components/      # Shared shell UI (Header, HomeView, CalendarView, GlossaryModal, VietQrModal)
supabase/
└── migrations/      # Versioned 1-way SQL migrations (001_init, 002_admin_and_settings, ...)
e2e/
└── smoke.spec.ts    # Playwright real-browser smoke suite
.github/workflows/
├── ci.yml           # Automated PR/push gate (lint + typecheck + test + build + E2E)
└── deploy.yml       # Gated GitHub Pages deployment
```

## Current Status
See [docs/PROGRESS_TRACKER.md](./docs/PROGRESS_TRACKER.md) for the exact live status. Next highest-priority ticket: **`P0-1` Real Admin Portal (`/admin`) + `002_admin_and_settings.sql`**.
