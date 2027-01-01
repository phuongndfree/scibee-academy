# HANDOFF — SciBee Academy (Single Source of Truth)

- **Updated:** `2027-01-01` · **Round:** `18` · **Status:** `OK`
- **Repo:** `https://github.com/phuongndfree/scibee-academy` (`main`) · **Live:** `https://anbeescience.com` *(cũ: `https://phuongndfree.github.io/scibee-academy/`)*
- **Supabase Project ID:** `gnknstycuylfxrxvuowj` (`ap-southeast-1`, Security Advisor: `0` SQL/RLS lints)
- **Last Completed:** Hoàn tất **`F-32` (Round 18)** — **Hermes CLI** hoàn thiện & Antigravity kiểm tra chéo **8 Lab & 8 Khóa học** (`optics` + `human_body`: sửa nhãn tuần hoàn phổi, hình học tia bóng tam giác đồng dạng, thêm 7 unit test Vitest, cập nhật E2E `15/15`), áp dụng migration **`009_courses_8labs.sql`** (`6 → 8` courses `published`, `0` SQL/RLS lints), đồng thời đưa **Banner V3 linh vật ong SciBee** (`public/hero-scibee-v3.jpg`, `65 KB`), font **`Be Vietnam Pro`** và số liệu Cloud thật (`37` bộ đề · `1.138+` câu · `601` từ điển) lên `HomeView` & `VietQrModal`.
- **ĐỌC TRƯỚC (tiết kiệm token, KHÔNG scan toàn repo):** `docs/HANDOFF.md` → `docs/PROGRESS_TRACKER.md` → `docs/KNOWLEDGE_MINING_LEDGER.md`.

---

## 1. Trạng thái Cloud Thực Tế (Đã kiểm chứng SQL)

| Hạng mục | Số lượng trên Cloud |
| :--- | :---: |
| `public.questions` | **`1.163`** (**`1.138` `approved`, `25` `draft`** — `24` Wave 1 `reconstructed` + `1` ASMO2020 còn lại) |
| `public.exam_sets` | **`41` bộ** (**`37` `is_open = true`, `4` `is_open = false`** chờ duyệt `draft` trong `#admin`, `0` trùng/khuyết slot) |
| `public.glossary_terms` | **`601`** (`+7` từ mới từ ASMO 2020 Wave 1) |
| `public.courses` | **`8` published** (đủ 5 trụ cột + **8 Lab tương tác**, migration `009`) |

- **37 bộ đề đang mở live miễn phí (0 lỗ hổng slot) + 4 bộ chờ duyệt `draft` trong `#admin`:**
  - **HKISO (`31` bộ mở):** `27` bộ gốc + `4` bộ mới từ `#2 HKISO 2–3 QT` (`Practice Set 1–3` × `20`, `Practice Sprint 4` × `17`, 100% `approved`, `0` trùng Cloud).
  - **IKSC (`4` bộ mở):** `PreEcolier` 2019 (`24/24`), `Ecolier` 2019 (`24/24`), `Benjamin` Sample (`10/10`), `Benjamin` 2019 (`30/30`).
  - **IMSO (`1` bộ mở + `1` bộ chờ duyệt):** `Theory 1 (2024–2025)` (**mở live**, `20/20 approved`), `Theory 1 (2022–2023)` (`is_open = false`, `17 approved + 3 draft`).
  - **ASMO (`4` bộ):** `2020 L1/L2` (`50` câu, còn `1` draft) + `2014 L2` (`is_open = false`, `12 approved + 13 draft`) + `2014 L3` (`is_open = false`, `17 approved + 8 draft`).

---

## 2. Postgres Schema Cheat-Sheet (CHÍNH XÁC 100% — CẤM ĐOÁN CỘT)

- `public.exam_levels`: `id, certification_id, grade_from, grade_to`
  - **HKISO UUIDs:** G2–3 `c46c48f8-4d48-4a16-a1f5-e85ce5558025` · G4–5 `7d207b04-4423-4c67-84fb-072118f00f38` · G6–7 `bf2eea3e-8468-4df5-adc2-d6eb30dad22c`
- `public.exam_sets`: `id, level_id, name, access_tier, duration_minutes, is_open, created_at, expected_question_count, exam_year, round_label, editorial_note`
  - *(KHÔNG có cột `slug`, `title`, `exam_level_id`; bảng `public.exams` KHÔNG tồn tại — dùng `certification_id`)*
- `public.skill_nodes`: `id, grade, strand, title_en, title_vi, curriculum_tags, method_card_md, created_at, prerequisite_ids`
- `public.glossary_terms`: `term, ipa, vi, strand, explain_vi, example_vi, audio_url, updated_at`
- `public.questions`: `id, skill_node_id, grade, strand, level, curriculum_tags, lane, stem_en, stem_vi, options_json, correct_key, distractors_json, vocab_keys, socratic_json, svg_markup, lab_id, audit_source, qa_status, approved_by, created_at, exam_set_id, access_tier, question_origin, usage_type, source_file, qa_note, ai_verifier_json, exam_slot, missing_reason, replaces_ref`
- **CHECK constraints:** `strand` (`physics|biology|chemistry|earth|space`), `lane` (`code_param|human_ai`), `level` (`L1|L2|L3`), `correct_key` (`A|B|C|D`), `question_origin` (`past_paper|reconstructed|practice_variant|original`), `usage_type` (`exam|practice|both`), `qa_status` (`draft|teacher_reviewed|approved`), `access_tier` (`free|paid`), `exam_slot` (`1..100`), `missing_reason` (`missing_text_or_watermark|missing_diagram_or_table|broken_official_key|duplicate_or_unusable|other`).

---

## 3. Lộ trình Tiếp Theo

1. **Học tập & Phản hồi thật (`M1-9`):** Chạy chiến dịch thử nghiệm phụ huynh/học sinh thật trên `31/31` bộ đề mở live, rà soát câu sai qua nút *"Thám tử báo lỗi"* + `#admin` (đặc biệt lưu ý theo dõi phản hồi ở các bộ có tỉ lệ `reconstructed` cao 65–75% như HKISO G5–7 Heat 19–20, IKSC PreEcolier 2019).
2. **Thanh toán thật (`M1-8`):** Cài `VIETQR_WEBHOOK_SECRET` trên Supabase Dashboard trước khi mở nhận thanh toán SePay 249K thật.
3. **Khai phá nguồn mới (khi cần mở rộng sau):** `#12 ASMO` Science hoặc `#2 HKISO 2–3 QT` hoặc `#8–#11 IMSO Science`. *(Bỏ `#14 Cambridge`.)*
4. **Quy ước ngôn ngữ mới của Founder:** Đề thi `past_paper` / `reconstructed` dùng **English-only** cho đề bài & 4 đáp án (`stem_vi=''`, `options[].vi=''`), giữ giải thích đáp án nhiễu/Socratic & từ điển ngắn bằng tiếng Việt.

---

## 4. Quy tắc Bắt buộc (Guardrails)

- **Windows PowerShell 5.1:** KHÔNG có `git.exe`, KHÔNG dùng `??` hoặc `&&`. Dùng `C:\Users\phuon\.gemini\config\plugins\github\skills\github\scripts\gh.cmd api` và Python qua `@' ... '@ | python -`.
- **Cấm đẩy lên Git:** file `.env.production`, file `.pdf`, link `drive.google.com`, watermark. *(Toàn bộ 8-Lab & 8 Khóa học đã hoàn tất và merge sạch vào `main` ở Round 18 / `F-32`.)*
- **Phân vùng:** 0% chồng lấn với Agent của Châu (`content-staging/questions/*`, `content-staging/glossary/*`, `src/features/paper/**`).
- **Tư duy bắt buộc:** Áp dụng rule toàn cục `critical-first-principles`.
