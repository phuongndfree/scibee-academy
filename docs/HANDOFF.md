# HANDOFF — SciBee Academy (Single Source of Truth)

- **Updated:** `2026-12-31` · **Round:** `15` · **Status:** `OK`
- **Repo:** `https://github.com/phuongndfree/scibee-academy` (`main`) · **Live:** `https://phuongndfree.github.io/scibee-academy/`
- **Supabase Project ID:** `gnknstycuylfxrxvuowj` (`ap-southeast-1`, Security Advisor: `0` SQL/RLS lints)
- **Last Completed:** Hoàn tất kiểm định **100% kho câu hỏi cũ (`760/760` câu qua Hermes DeepSeek, `P0_WRONG_KEY = 0`, vá hết `13` lỗi P0/P1)** + phục dựng & kiểm tra chéo **F-26 Wave 3–6 (`+186` câu)**, đạt **`946/946` câu `approved`, `0` `draft`, `31/31` bộ đề mở live (`is_open = true`, `0` lỗ hổng/trùng slot)**; PR `#22–#24` đã merge.
- **ĐỌC TRƯỚC (tiết kiệm token, KHÔNG scan toàn repo):** `docs/HANDOFF.md` → `docs/PROGRESS_TRACKER.md` → `docs/KNOWLEDGE_MINING_LEDGER.md`.

---

## 1. Trạng thái Cloud Thực Tế (Đã kiểm chứng SQL)

| Hạng mục | Số lượng trên Cloud |
| :--- | :---: |
| `public.questions` | **`946`** (**`946` `approved`, `0` `draft`**) — `G2=127, G3=112, G4=209, G5=198, G6=156, G7=144` · `past_paper=501, reconstructed=235, original=210` · `biology=265, physics=231, chemistry=199, space=131, earth=120` |
| `public.exam_sets` | **`31` bộ** (**`31/31` tròn 100% & `is_open = true`, `0` đóng, `0` trùng/khuyết slot**) |
| `public.glossary_terms` | **`594`** (`+240` từ ròng mới từ Hermes) |
| `public.courses` | `6` published (đủ 5 trụ cột) |

- **31/31 bộ đề đang mở live miễn phí (0 lỗ hổng slot):**
  - HKISO (`27` bộ): `G2` (`3`), `G2–3` ghép (`2`), `G3` (`3`), `G4` (`4`), `G4–5` ghép (`1`), `G5` (`4`), `G6` (`5`), `G7` (`5`).
  - IKSC (`4` bộ): `PreEcolier` 2019 (`24/24`), `Ecolier` 2019 (`24/24`), `Benjamin` Sample (`10/10`), `Benjamin` 2019 (`30/30`).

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
- **Cấm đẩy lên Git:** các file local 8-Lab chưa đẩy (`optics`, `human_body`, `HomeView.tsx`...), file `.pdf`, link `drive.google.com`, watermark.
- **Phân vùng:** 0% chồng lấn với Agent của Châu (`content-staging/questions/*`, `content-staging/glossary/*`, `src/features/paper/**`).
- **Tư duy bắt buộc:** Áp dụng rule toàn cục `critical-first-principles`.
