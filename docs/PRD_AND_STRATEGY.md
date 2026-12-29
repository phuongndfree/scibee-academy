# SciBee Academy — PRD & Strategic Blueprint

## 1. Strategic Positioning
- **Problem:** International Science Olympiads in Vietnam are tested in **English** with Higher-Order Thinking Skills (HOTS). Parents struggle with academic vocabulary and concept explanations, while existing low-cost/free competitors (e.g., NextGen Edu) ship bare text MCQs with zero diagrams, zero simulations, and blank explanations.
- **Moat (Wedge):**
  1. **Bilingual Click-to-Glossary** with IPA & pronunciation audio.
  2. **Interactive Real-Physics Hero Labs** (Ohm's Law Circuit, Archimedes Lever, Orbital Eclipse) + PhET embeds for breadth (see `ADR-002`).
  3. **Audit-Trailed Content** + **2-Layer QA** (Teacher QA → Lead Scientist sign-off).
  4. **Parent-Friendly Tools:** Printable A4 Wrong-Answer Sheet, 5-Strand Radar vs 80% target, automated VPBank VietQR activation.
- **Competitive Benchmark Takeaways:**
  - **CodeMath.vn:** Strong distribution, official TIMO exam council since 12/2024, high ops cost, OTP wall.
  - **Bậc Thang Academy:** Strong gamification & AI parent assistant (99k–249k/30d), *Thám tử báo lỗi* bounty, manual VietQR activation (our automated VietQR beats this).
  - **NextGen Edu:** Free Cambridge app, zero diagrams/simulations, sparse explanations in G1/G4 — proves demand is rising while leaving the high-trust paid Olympiad tier wide open.

## 2. Vietnam 2027 Exam Calendar (Verified Benchmarks)
| Exam | Organizer | 2027 Window | Role in SciBee |
| :--- | :--- | :--- | :--- |
| **VANDA (VIJSO)** | SIMCC Vietnam (USSH-VNUHCM) | **03/04/2027 18:00** (reg deadline **02/03/2027**) | **Primary Wave 1 target** |
| **IKSC (Kangaroo Science)** | RICE | **~March–April 2027** (verify exact date) | **Primary Wave 1 target** |
| **HKISO** | Fermat Education | Qualifiers ~Jan; Nationals ~April 2027 | Phase 1 expansion (shared 5-strand core) |
| **PIMSO Science** | ICE / Fermat | 2026–27 VN National Round already ran **15/11/2026** | Q3/2027 product + evergreen SEO |

## 3. Tết Nguyên đán Đinh Mùi 2027 & 3-Wave Delivery
- Tết holiday: **04/02 – 10/02/2027** (Mùng 1 = **06/02/2027**).
- To eliminate delivery risk for the **`249.000đ` early-bird** offer (Grade 4–5 · VANDA & IKSC, **72h 100% refund if Wave 1 misses 15/02**):
  - **Đợt 1 (`15/02/2027`):** 250 QA-approved questions + Circuit Lab + Printable A4 Wrong-Answer Sheet.
  - **Đợt 2 (`01/03/2027`):** +150 questions (400 total) + Lever & Eclipse Labs.
  - **Đợt 3 (`15/03/2027`):** ~550 questions total + 5 Hero Labs (4 weeks before VANDA 03/04).

## 4. Pricing & Economics (Locked)
| Tier | Price | Scope |
| :--- | :---: | :--- |
| **Early-Bird Pre-Sale** | **249.000đ** | Strictly **Grade 4–5 · VANDA & IKSC** (365 days, 72h refund guarantee) |
| **List Price** | **399.000đ** / pkg / 365d | Post-validation standard |
| **Bundle 2 Packages** | **699.000đ** | Available once 2 packages exist |
| **All-Science Combo** | **799.000đ** / yr | ONLY unlocked when ≥ 3 packages exist |
| **Phase 2 AI Copilot** | **99k–199k / month** | Separate recurring subscription (NOT bundled in 249k!) |

- **Beneficiary:** `VPBank · 906288528 · Hộ kinh doanh sách APP ANBEE`
- **Nấc 0 Cash Ceiling:** `10.000.000đ` total (Ads `2.5M`, QA `3.5–4M`, Infra/API `~1M`, Reserve `2.5M`).
- **Affiliate / CTV:** 25–30% commission via `?ref=`/`?sale=` query tracking, blended CAC cap `≤ 120.000đ`/order.

## 5. Nấc 0 Kill Criteria (Traffic Light Rules — implemented in `src/domain/scoring.ts`)
- **🟢 GREEN:** `paidOrders >= 20` → Proceed to full build & Wave 1 delivery.
- **🟡 YELLOW:** `5–19 orders` with `>= 150 completes`, **OR override: `conversionPct >= 8%` (NEVER Red)** → Extend 7 days (`≤ 1M` from reserve).
- **🔴 RED:** `< 5 orders` with `>= 150 completes`, or `< 100 completes` & `< 5 orders` & `conv < 8%` → Stop or pivot (loss capped `≤ 5M`).

## 6. Long-Term Data Architecture (`Atomic Skill Graph`)
One normalized bank of **5 Strands** (`physics`, `biology`, `chemistry`, `earth`, `space`) × Grades `1–12` × Levels `L1–L3` maps dynamically onto multiple exam shells (VANDA, IKSC, HKISO, PIMSO, Cambridge). Every question uses a 2-lane pipeline:
- **Lane A (~35% quantitative):** Code-parameterized generator where **code computes the correct answer** (zero LLM arithmetic error).
- **Lane B (~65% conceptual/diagram):** Human-authored / LLM-assisted drafting with mandatory `audit_source` and 2-layer Teacher QA.
