# SciBee Academy — Progress Tracker & Verification Log

> **Rule (Mandatory):** Every time a task is completed, update its checkbox `[x]`, record the exact **Verification Proof** (test suite / SQL count / HTTP status / screenshot), and link the commit or PR. Never mark a task `[x]` without running `npm run verify` (or the relevant cloud check).

**Last Updated:** 2027-01-01 · **Live URL:** https://anbeescience.com *(dự phòng: https://phuongndfree.github.io/scibee-academy/)*

---

## M0 — Foundation & Anti-Decay Armor (CI + Tests + Governance)
| Status | ID | Deliverable | Verification Proof |
| :---: | :--- | :--- | :--- |
| [x] | `M0-1` | Install `zod` + `vitest`, add `typecheck` / `test` / `verify` scripts in `package.json` | `npm run verify` green |
| [x] | `M0-2` | Generate Supabase TS types (`src/lib/database.generated.ts`) & type `src/lib/supabase.ts` | `tsc --noEmit` exits 0 |
| [x] | `M0-3` | Extract pure domain layer (`src/domain/scoring.ts`, `physics.ts`, `schemas.ts`) with ZERO React/Supabase deps | `ExamView.tsx` & `LabsView.tsx` refactored; build green |
| [x] | `M0-4` | Automated Vitest suite (`scoring.test.ts`, `physics.test.ts`, `content-integrity.test.ts`) | `vitest run` passes all tests (30 Qs, 5 strands, all `[[term]]` tags verified) |
| [x] | `M0-5` | Harden "Thám tử báo lỗi" anti-spam (`stars_awarded: 0` until verified + daily cap 3/day & 1/Q/day) | `scoring.test.ts` covers rate-limit invariants |
| [x] | `M0-6` | Versioned migration baseline (`supabase/migrations/001_init_atomic_skill_graph.sql`) | Matches deployed Supabase schema `gnknstycuylfxrxvuowj` |
| [x] | `M0-7` | GitHub Actions CI Quality Gate (`.github/workflows/ci.yml`) + gate `deploy.yml` with tests | Triggered on GitHub `main` |
| [x] | `M0-8` | Governance pack (`AGENTS.md`, `docs/PRD_AND_STRATEGY.md`, `docs/HANDOFF_ROADMAP.md`, `docs/ADR/`, `.env.example`) | Pushed to `phuongndfree/scibee-academy@main` |

---

## M1 — Nấc 0 Validation Live Web (30 Qs · 3 Labs · VPBank VietQR · Supabase)
| Status | ID | Deliverable | Verification Proof |
| :---: | :--- | :--- | :--- |
| [x] | `M1-1` | Clean B2C Landing Page (0 shareholder/MRR leaks, 0 unsourced `90%` claim) | Live on GitHub Pages |
| [x] | `M1-2` | 30 Grade 4–5 Science Qs (6/strand, inline SVG, 4 distractors, Socratic hints, audit source) + 49 glossary terms | Verified by `content-integrity.test.ts` & Supabase seed |
| [x] | `M1-3` | Exam Engine: 10Q/30Q, VANDA (`+4/0/0`) & IKSC (`+3/0/-0.75`), 3-2-1 countdown, Deselect, Flag, auto-save draft, Radar vs 80% | Verified by `scoring.test.ts` |
| [x] | `M1-4` | 3 Real-Physics Interactive Labs (Ohm's Law Circuit, Archimedes Lever, Eclipse & Moon Phases) | Verified by `physics.test.ts` |
| [x] | `M1-5` | Real VPBank VietQR Checkout (`906288528 · Hộ kinh doanh sách APP ANBEE`), `?ref=` affiliate tracking | Inserts into `public.orders` |
| [x] | `M1-6` | Supabase Cloud `gnknstycuylfxrxvuowj` (10 tables, RLS enabled on all, 0 security lints) | Verified via Security Advisor & live REST check |
| [x] | `M1-7` | GitHub Pages Live Deployment (HTTP 200) | https://phuongndfree.github.io/scibee-academy/ |
| [ ] | `M1-8` | Link Vercel project (`prj_8fGBjlaE8WGVwwZyCNdYjAj57dWl`) to GitHub for SePay/Casso webhook (`api/vietqr-webhook.ts`) | Pending user `Connect GitHub` in Vercel Dashboard |
| [ ] | `M1-9` | Run 14-day real traffic validation sprint (Ads 2.5M VND, measure against Traffic Light rules) | Pending launch |

---

## M2 — Real Admin Portal (`#admin`) & Global Site Settings (Ticket `P0-1`)
| Status | ID | Deliverable | Verification Proof |
| :---: | :--- | :--- | :--- |
| [x] | `M2-1` | Migration `002_admin_and_settings.sql` (`site_settings` table, `private.staff_allowlist`, `private.is_admin()` / `is_staff()`, strict RLS policies, zero-DROP idempotent) | Applied on `gnknstycuylfxrxvuowj`; Security Advisor `lints: []` |
| [x] | `M2-2` | Supabase Auth login screen for `#admin` (pre-filled `phuongndfree@gmail.com`; Login / First-time signup / Magic Link; roles `admin` / `teacher_qa`) | `src/features/admin/AdminPortal.tsx` + `bootstrap_my_staff_profile()` |
| [x] | `M2-3` | Traffic Light Nấc 0 Dashboard (live counts from `exam_attempts`, `leads`, `orders` using `computeAdminMetrics()` & affiliate rollup) | `src/domain/__tests__/admin.test.ts` green |
| [x] | `M2-4` | Orders & Leads CRM (`pending_transfer` → `paid` → `activated` / `refunded`, filter by `ref_code`, Vietnamese Excel CSV export) | `toCsv()` & `summarizeAffiliateOrders()` tested in `admin.test.ts` |
| [x] | `M2-5` | CMS Questions & Glossary CRUD + 2-layer QA (`draft` → `teacher_reviewed` → `approved`) + Zod bulk JSON import | Enforced both in `canTransitionQaStatus()` and Postgres RLS |
| [x] | `M2-6` | "Thám tử báo lỗi" Triage Inbox (`open` → `verified` awards stars / `rejected`) + Global `site_settings` editor | Anon REST `GET /site_settings` returns 1 row; `orders`/`leads` return `[]` |

---

## M2.5 — Pre-Feature Hardening & Standardization ("Chốt Móng 100%")
| Status | ID | Deliverable | Verification Proof |
| :---: | :--- | :--- | :--- |
| [x] | `M2.5-1` | Fix CMS → B2C disconnect via `src/lib/contentService.ts` (live Supabase `questions` + `glossary_terms` with static fallback) | `App.tsx` loads live catalog; `GlossaryModal` case-insensitive lookup |
| [x] | `M2.5-2` | Split 3 God Files into modular `< 260`-line feature folders (`features/exam`, `features/labs`, `features/parent`) + `React.lazy` & `manualChunks` | `vite build` 0 chunk warnings |
| [x] | `M2.5-3` | ESLint architectural gate (`eslint.config.js`): bans `react`/`supabase` in `domain/`, bans direct `supabase` imports in UI | `npm run lint` 0 errors |
| [x] | `M2.5-4` | Webhook pure domain logic (`src/domain/webhook.ts`: secret check, memo parser, idempotent PATCH URL) + unit tests | `webhook.test.ts` green |
| [x] | `M2.5-5` | Playwright real-browser E2E smoke suite (`e2e/smoke.spec.ts`, 6 flows incl. mobile `390×844` & `#admin`) | `npm run test:e2e` 6/6 passed |
| [x] | `M2.5-6` | GitHub Branch Protection on `main` requiring green `verify` CI check | Enabled via `gh api` (`main protected: True`) |
| [x] | `INT-2` | Selective merge from `chaund-N0`: 4-step `CoursePlayer` + *"Mạch điện cơ bản"* course, NĐ 13/2023 `PrivacyModal` + `ConsentFields`, CSV Importer in `#admin` CMS | `courses.test.ts`, `questions-csv.test.ts` & E2E Test 7 green |
| [x] | `F-10` | Live SePay VietQR Webhook deployed on Supabase Edge Functions (`vietqr-webhook`, `ACTIVE`, `ap-southeast-1`) + incoming/account `906288528`/idempotency guards + `vercel.json` + `SUPABASE_URL` on Vercel | `GET` health `200`, `POST` unauth `503` (pending founder `VIETQR_WEBHOOK_SECRET` in Dashboard), `webhook.test.ts` `7/7` |
| [x] | `F-14` | Exam Hubs framework matching `Trang tính2` (8 hubs × 5 blocks: Overview, Schedule, Free Mock, Packages, APP ANBEE Books/Apps) + lazy `ExamHubsView` + `#exams/<slug>` routing + `.agents/skills/exam-hub-cleanroom/SKILL.md` | `eslint` `0`, `tsc` `0`, Vitest `8/8` (`53/53`), `0` PDFs in `src/`, Playwright E2E Test 8 verified |
| [x] | `F-11-Pilot` | Grade 4–5 Clean-room Pilot (`20` Qs × 5 strands + `32` glossary terms CSV in `content-staging/`), Photosynthesis 4-step course + interactive lab, automated CI validator `content-staging.test.ts` | `eslint` `0`, `tsc` `0`, Vitest `9/9` (`62/62`), Playwright E2E `9/9` (`18.7s`), main chunk `408.45 kB` |
| [x] | `INT-1` / `F-08` | Migration cầu nối `003` (khóa học, bộ đề, gói học, quyền học, nhật ký duyệt, `prerequisite_ids`, cột FSRS, sửa `prevent_role_escalation()`) | PR #1 merged; Cloud `003` applied; Security Advisor `0` SQL/RLS lints |
| [x] | `INT-3` / `F-09` | Tài khoản gia đình nhiều con, quản lý gói học/bộ đề trong `#admin`, Docker VPS, migration `004` | PR #2 merged; Cloud `004` applied; Security Advisor `0` SQL/RLS lints |
| [x] | `F-11-G23-G67` | Châu PR #3: Clean-room Khối 2–3 & Khối 6–7 (`40` Qs + `73` terms) + test chống trùng toàn `content-staging/` | Integrated on `main`; seeded Cloud `draft`; `content-staging-g23-g67.test.ts` `5/5` |
| [x] | `F-11-B1` | Phương: Lô Vật lý & Hóa học Khối 4–5 Đợt 1 (`40` Qs + `30` terms) + Khóa #3 Đòn bẩy Archimedes (`CourseLeverLab`) | `c47b0c55`; Vitest `11/11` (`75/75`), E2E `10/10` (`14.2s`) |
| [x] | `F-11-B2` | Phương: Lô Sinh học GSA Khối 4–5 Đợt 2 (`40` Qs + `30` terms, SVG tế bào/chuỗi thức ăn) | Seeded Cloud `draft`; `content-staging*.test.ts` green |
| [x] | `F-11-B3` | Phương: Lô Trái đất & Thiên văn Khối 4–5 Đợt 3 (`40` Qs + `30` terms, SVG chu trình đá/trục nghiêng 23,5°) | Seeded Cloud `draft`; Cloud **`29 approved`, `181 draft`, `230` terms, `209` skill_nodes** |
| [x] | `F-16` | Sponsor Blitz: **6 Khóa học 4 bước**, **6 Lab đủ 5 trụ cột**, **4 luật chấm Olympic** (`IKSC`/`VANDA`/`HKISO`/`PIMSO`), & **Luyện tập theo chuyên đề (`strand_practice`)** | `CourseSeparationLab`, `CourseWaterCycleLab`, `LabsView`, `ExamSetup`, `courses.test.ts`, `scoring.test.ts` |
| [x] | `F-17` | Trạm Duyệt Câu Hỏi 2 Luồng (`Past Papers` Fast-Track vs `Practice` AI Verifier) + Highlight từ chuyên ngành tự động + `catalogMapper` (`approved`+`free`, chặn tràn 30/10 câu, lọc Khối lớp, auto-refresh thoát `#admin`) + Migration `006` (`210/210` `source_file`) | PR #4 (`479765e`) merged & LIVE; Cloud `006` (`0` SQL/RLS lints); Vitest `14/14` (`96/96`) |
| [x] | `F-15` | Hoàn thiện luồng Mua–Học (giải quyết hết `F15-Error.md` A1–A3 & B1–B4): `generateOrderCode()` 8 số + retry `23505`, `PurchasedExamSetsPanel` đúng 4 luật chấm, draft auto-save/reload cả bộ đề đã mua, Phiếu câu sai A4 & Lịch sử chuẩn cho câu trả phí, `course_results` đồng bộ trung thực, migration **`005`** đủ 6 lab + **seed 6 khóa học JSON lên Cloud**, sửa `e2e/family.local.spec.ts` | Cloud `005` (`6/6` courses published, `0` SQL/RLS lints); Vitest `14/14` (`99/99`); E2E Test 14 PASS |
| [x] | `F-24` | Hoàn thành phần digital text **Lane `#7 IKSC`** (`2019 PreEcolier/Ecolier/Benjamin + Sample`): unmask 29 PDF đảo tên, rút **`61` câu `past_paper`/`exam` (`draft`)** (`G2=6`, `G3=10`, `G4=11`, `G5=17`, `G6=17`) + **`+33` từ mới Cloud** (`58` unique CSV), phát hiện 2016–2018/2020 là ảnh scan (`ch=0`) | Cloud `431` câu (`221` past_paper draft, `210` approved practice), `354` từ, `0` SQL/RLS lints; `validate-mined-batch.mjs` PASS `3/3` |
| [x] | `F-25` | Kiểm kê Bộ Đề & Phục dựng có truy vết (`008_exam_sets_inventory_and_reconstructed.sql`): thêm `reconstructed`, `exam_slot`, `missing_reason`, `replaces_ref`, `expected_question_count`, RPC staff-only `list_exam_set_inventory()`, backfill **`221/221` câu `past_paper` vào `16` bộ đề**, bảng kiểm kê `#admin` + lọc bộ đề + validator tương thích ngược | Cloud `008` applied (`16` sets, `221/221` linked, `0` SQL/RLS lints); `npm run verify` + validator PASS |
| [x] | `F-25-Hermes-HKISO` | Kiểm định chéo & merge **8 PR Hermes (`#11, #13–#19`)**: sửa 6 lỗi audit, tạo sẵn `15` bộ `exam_sets` mới (`31` tổng), nạp 1-click SQL thành công lên Cloud (`280` câu + `240` từ → `594` từ) | PR `#11, #13–#19` merged; Cloud `31/31` bộ đề có dữ liệu, `594` từ (`0` SQL/RLS lints) |
| [x] | `F-26-Wave1-2` | Phục dựng **`49` câu `reconstructed`** (`missing_reason` + `replaces_ref`, cân bằng `A/B/C/D`, G2–3 chỉ `L1/L2`, English-only stem ở đợt G2–3 Heat & Wave 2), duyệt **`760/760` câu `approved`** (`0` `draft`), mở live **`15` bộ đề tròn 100%** (phủ Lớp 2–6) | Cloud `760` approved (`G2=109, G3=104, G4=198, G5=158, G6=108, G7=83`), `15` sets `is_open = true`, `0` slot gaps |
| [x] | `F-27` | Sửa đơ `#admin` CMS (`20` câu/trang, loading/error+retry, 3-step banner, `Chọn cả trang`, sticky inventory, nhảy thẳng từ `ExamSetsPanel`) + cache RegExp & chống highlight lặp từ (`highlightTerms.ts`) | PR `#22` merged (`f8fe0cee`), CI `verify` `2/2` PASS |
| [x] | `F-28` | Tách bộ lọc **từng khối riêng (`Khối 1`..`Khối 7`)** ở `ExamSetup` & `PurchasedExamSetsPanel` + lọc kỳ thi + sắp xếp theo Kỳ thi→Khối→Năm + sửa chữ đè dây dẫn `CircuitLab` + `0/0` `ExamResultSummary` + cập nhật số `VietQrModal` | PR `#23` merged (`2f32288f`), CI `verify` `2/2` PASS |
| [x] | `F-29` | Polish `#admin` theo Round 7 audit của Hermes (nút tắt trên Dashboard, reset sticky `cmsExamSetId`, đổi nhãn lọc trùng, sticky header/footer modal sửa câu) | PR `#24` merged (`8cdfd901`), live Playwright check PASS |
| [x] | `F-30` | Kiểm định DeepSeek 100% kho câu (`760/760` câu, **`0` `P0_WRONG_KEY`**, vá hết `13` lỗi P0/P1 Phase-1 + các lỗi Round 7/batch trước đó) + Phục dựng & kiểm tra chéo **F-26 Wave 3–6 (`+186` câu)** → **`31/31` bộ đề mở live (`946/946` `approved`, `0` `draft`, `0` trùng/khuyết slot)** | SQL verify `gnknstycuylfxrxvuowj`: `total=946, approved=946, draft=0, open_sets=31, closed_sets=0, dup_slots=0` |
| [x] | `F-31` | **Tri-Source Mining Round 17 (`#12 ASMO 2014` + `#9 IMSO 19–22` + `#2 HKISO 2–3 QT`)**: Hermes DeepSeek rút & làm giàu + Antigravity kiểm tra chéo 100%; nạp Wave 1 (`90` câu: `66 past_paper approved` + `24 reconstructed draft`, mở live `IMSO-2425`) + Wave 2 (`77/77 past_paper approved`, 0 trùng Cloud, mở live `HKISO Primary 2–3 Practice Set 1–3` & `Sprint 4`) | SQL verify `gnknstycuylfxrxvuowj`: `total_questions=1163, approved=1138, draft=25, total_sets=41, open_sets=37, closed_sets=4`, `0 missing_vocab` |
| [x] | `F-32` | **Đóng gói 8-Lab & 8 Khóa học + Banner V3 Ong SciBee (Round 18)**: Hermes hoàn thiện sửa nhãn sinh học `CourseHumanBodyLab`, hình học tia bóng `CourseOpticsLab`, thêm 7 unit test (`courses.test.ts`), cập nhật `e2e/smoke.spec.ts` (`8` Lab / `8` khóa, sửa selector Test 13 `Khối 2`); migration `009_courses_8labs.sql` seed khóa `#7–#8` lên Cloud; tích hợp `public/hero-scibee-v3.jpg` (`65 KB`), font `Be Vietnam Pro` & số liệu Cloud thật (`37` bộ đề / `1.138+` câu / `601` từ điển) | Cloud `009` (`8/8` courses, `0` SQL/RLS lints); `npm run verify` (`18/18` files, `128/128` tests, build green); Playwright E2E `15/15` smoke tests PASS |
| [x] | `F-33` | **Đóng gói 2 nhánh còn dở cuối cùng của Châu (`F-18` + `F-11-Chau-B2`, Round 19)**: Hermes tích hợp `PaperExamView` (`#paper`, In đề giấy A4 kèm phiếu tô & Chấm Đề Giấy 4 luật, polish English-only & mobile `390px`) và kiểm định CSV `F-11-Chau-B2`; nạp `49` từ vựng mới (`0` trùng) + `80` `skill_nodes` + `80` câu `draft` Khối 2–3/6–7 lên Cloud | Cloud `1.243` câu (`1.138 approved`, `105 draft`), `650` từ, `0` SQL/RLS lints; `npm run verify` (`19/19` files, `156/156` tests); Playwright E2E **`16/16`** (Test 18 PASS) |
| [x] | `F-34` | **Mở live trọn `41/41` bộ đề & Cập nhật số liệu Trang chủ (Round 20 — Tri-Agent `SA-02` + `SA-05` + Antigravity)**: kiểm định chéo 100% `25` câu `draft` bộ đề, vá 3 lỗi khoa học/gợi ý (`ASMO2014-L2-Q25`, `ASMO2014-L3-Q24`, `IMSO2223-Q19`), duyệt `25/25` `approved`, mở live 4 bộ đề đóng (`ASMO 2020 L2`, `ASMO 2014 L2/L3`, `IMSO 2022–2023`); cập nhật banner `41` bộ đề / `1.163+` câu / `650` từ điển | Cloud SQL: `1.243` câu (`1.163 approved`, `80 draft` tự do, `0` draft bộ đề), `41/41` sets open, `0` dup/missing slots; `SA-05` live Playwright PASS Desktop & Mobile `390px` (`0` console/HTTP errors) |

---

## M3 — Wave 1–3 Content Scale (Ticket `P1-1`)
| Status | ID | Deliverable | Verification Proof |
| :---: | :--- | :--- | :--- |
| [ ] | `M3-1` | Wave 1 (`15/02/2027`): 250 QA-approved Grade 4–5 Qs + Circuit Lab | All 250 Qs pass `QuestionSchema` |
| [ ] | `M3-2` | Wave 2 (`01/03/2027`): +150 Qs (400 total) + Lever & Eclipse Labs | All 400 Qs pass `QuestionSchema` |
| [ ] | `M3-3` | Wave 3 (`15/03/2027`): ~550 Qs total + 5 Hero Labs | Ready 4 weeks before VANDA `03/04/2027` |

---

## M4 — Phase 2 Retention & Monetization (Tickets `P1-2`, `P2-1`)
| Status | ID | Deliverable | Verification Proof |
| :---: | :--- | :--- | :--- |
| [ ] | `M4-1` | Household Auth & Multi-Child Profiles (1 family account, PIN-protected parent corner) | RLS household isolation verified |
| [ ] | `M4-2` | `ts-fsrs` Spaced Repetition for "Phòng thí nghiệm lỗi sai" (`003_fsrs_and_prereqs.sql`) | Pure domain tests in `src/domain/__tests__/` |
| [ ] | `M4-3` | Prerequisite Skill Graph DAG SQL query ("Gợi ý kỹ năng bị hổng") — per `ADR-001` | SQL + domain test |
| [ ] | `M4-4` | Embedded PhET Interactive Simulations catalog (CC-BY 4.0 attribution) — per `ADR-002` | Responsive embed QA |
| [ ] | `M4-5` | Grounded Socratic AI Copilot via Supabase Edge Function (99k–199k/month) — per `ADR-003` | Schema-validated responses |
