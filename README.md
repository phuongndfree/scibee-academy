# SciBee Academy 🐝🔬

**Khoa học Quốc tế Song ngữ Tương tác · Khối 4–5 (VANDA & IKSC 2027)**

- **Live Web App:** https://phuongndfree.github.io/scibee-academy/
- **Tech Stack:** React 19 · Vite 6 · TypeScript (Strict) · Tailwind CSS v4 · Supabase Postgres (RLS) · Zod · Vitest · GitHub Actions CI

---

## Start Here (For Humans & AI Agents)
- **[AGENTS.md](./AGENTS.md)** — Constitution, 3-layer architecture, hard DO-NOT rules & PR workflow.
- **[docs/PROGRESS_TRACKER.md](./docs/PROGRESS_TRACKER.md)** — Live checklist of completed & pending milestones with verification proof.
- **[docs/HANDOFF_ROADMAP.md](./docs/HANDOFF_ROADMAP.md)** — Scoped tickets (`P0-1` Real Admin Portal, `P0-2` Webhook, `P1-1` Content Scale, etc.).
- **[docs/PRD_AND_STRATEGY.md](./docs/PRD_AND_STRATEGY.md)** — Product strategy, pricing (`249k / 399k / 699k / 799k`), 2027 VN exam calendar & Nấc 0 rules.
- **[docs/ADR/](./docs/ADR/)** — Accepted Architecture Decision Records.

## Quickstart
```bash
npm install
cp .env.example .env.local   # fill in your Supabase public URL & publishable key
npm run dev                  # start local dev server
```

## Mandatory Quality Gate (Run Before Every Commit / PR)
```bash
npm run verify               # runs tsc --noEmit && vitest run && vite build
```

## Architecture (3 Strict Layers)
```
src/
├── domain/          # Pure TypeScript (ZERO React / ZERO Supabase) — scoring, physics, Zod schemas
│   └── __tests__/   # Mandatory Vitest unit & content integrity tests
├── lib/             # Data gateway (Supabase typed client, localStorage sync, anti-spam guards)
├── data/            # Verified Grade 4–5 Science questions (30 Qs, 5 strands) & 49-term glossary
├── config/          # Centralized site defaults & VietQR URL builder
└── components/      # Focused UI views (Home, Exam, Labs, Calendar, Parent Corner)
supabase/
└── migrations/      # Versioned 1-way SQL migrations (001_init_atomic_skill_graph.sql, ...)
.github/workflows/
├── ci.yml           # Automated PR/push gate (typecheck + test + build)
└── deploy.yml       # Gated GitHub Pages deployment (runs typecheck + test before build)
```

## Current Status
See [docs/PROGRESS_TRACKER.md](./docs/PROGRESS_TRACKER.md) for the exact live status. Next highest-priority ticket: **`P0-1` Real Admin Portal (`/admin`) + `002_admin_and_settings.sql`**.
