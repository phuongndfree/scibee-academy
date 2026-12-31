# HANDOFF — SciBee Academy (Single Source of Truth)

- **Updated:** `2026-12-31` · **Round:** `12` · **Status:** `OK`
- **Repo:** `https://github.com/phuongndfree/scibee-academy` (`main`) · **Live:** `https://phuongndfree.github.io/scibee-academy/`
- **Supabase Project ID:** `gnknstycuylfxrxvuowj` (`ap-southeast-1`, Security Advisor: `0` SQL/RLS lints)
- **Last Completed:** Audit & merge **8 PR Hermes HKISO (`#11, #13–#19`)** + 6 audit fixes + consolidation PR + tạo sẵn **15 bộ `exam_sets` HKISO mới** trên Cloud (`31` tổng).
- **ĐỌC TRƯỚC (tiết kiệm token, KHÔNG scan toàn repo):** `docs/HANDOFF.md` → `docs/PROGRESS_TRACKER.md` → `docs/KNOWLEDGE_MINING_LEDGER.md`.

---

## 1. Trạng thái Cloud & 1 Bước 0-Token Đang Chờ

| Hạng mục | Hiện tại trên Cloud | Sau khi Founder chạy 1-click SQL |
| :--- | :---: | :---: |
| `public.questions` | `431` (`210` `original`/`practice`/`approved` + `221` `past_paper`/`exam`/`draft`) | **`711`** (`210` live + **`345` `exam` draft** + **`156` `practice` draft**) |
| `public.exam_sets` | **`31` bộ** (`16` đã có câu + `15` HKISO mới vừa tạo sẵn) | **`31` bộ** (`31/31` đủ câu & `exam_slot`) |
| `public.glossary_terms` | `354` | **`594`** (`+240` từ ròng mới) |
| `public.courses` | `6` published (đủ 5 trụ cột) | `6` published |

- **File 1-click SQL (ngoài Git, 0 token LLM):** `C:\Users\phuon\scibee_pdf_inbox\APPLY_HERMES_HKISO_F25_DRAFT.sql` (`BEGIN; ... COMMIT;`, idempotent `ON CONFLICT DO NOTHING`).
- **Việc ĐẦU TIÊN ở phiên mới:** Chạy **1 câu `SELECT` duy nhất** kiểm tra `count(*)` của `public.questions` và `public.glossary_terms` để biết Founder đã chạy file SQL trên chưa (nếu chưa, nhắc Founder chạy trong Supabase SQL Editor: `https://supabase.com/dashboard/project/gnknstycuylfxrxvuowj/sql/new` — **tuyệt đối KHÔNG echo file 565 KB qua MCP**).

---

## 2. Postgres Schema Cheat-Sheet (CHÍNH XÁC 100% — CẤM ĐOÁN CỘT)

- `public.exam_levels`: `id, certification_id, grade_from, grade_to`
  - **HKISO UUIDs:** G2–3 `c46c48f8-4d48-4a16-a1f5-e85ce5558025` · G4–5 `7d207b04-4423-4c67-84fb-072118f00f38` · G6–7 `bf2eea3e-8468-4df5-adc2-d6eb30dad22c`
- `public.exam_sets`: `id, level_id, name, access_tier, duration_minutes, is_open, created_at, expected_question_count, exam_year, round_label, editorial_note`
  - *(KHÔNG có cột `slug`, `title`, `exam_level_id`; bảng `public.exams` KHÔNG tồn tại — dùng `certification_id`)*
- `public.skill_nodes`: `id, grade, strand, title_en, title_vi, curriculum_tags, method_card_md, created_at, prerequisite_ids`
- `public.glossary_terms`: `term, ipa, vi, strand, explain_vi, example_vi, audio_url, updated_at`
- `public.questions`: `id, skill_node_id, grade, strand, level, curriculum_tags, lane, stem_en, stem_vi, options_json, correct_key, distractors_json, vocab_keys, socratic_json, svg_markup, lab_id, audit_source, qa_status, approved_by, created_at, exam_set_id, access_tier, question_origin, usage_type, source_file, qa_note, ai_verifier_json, exam_slot, missing_reason, replaces_ref`
- **CHECK constraints trên `public.questions`:**
  - `strand`: `'physics' | 'biology' | 'chemistry' | 'earth' | 'space'`
  - `lane`: `'code_param' | 'human_ai'` · `level`: `'L1' | 'L2' | 'L3'` · `correct_key`: `'A' | 'B' | 'C' | 'D'`
  - `question_origin`: `'past_paper' | 'reconstructed' | 'practice_variant' | 'original'`
  - `usage_type`: `'exam' | 'practice' | 'both'` · `qa_status`: `'draft' | 'teacher_reviewed' | 'approved'`
  - `access_tier`: `'free' | 'paid'` · `exam_slot`: `1..100` (unique partial `(exam_set_id, exam_slot)`)
  - `missing_reason`: `'missing_text_or_watermark' | 'missing_diagram_or_table' | 'broken_official_key' | 'duplicate_or_unusable' | 'other'`

---

## 3. Lộ trình Tiếp Theo (chọn 1 hướng)

1. **`F-26` (Ưu tiên cao):** Phục dựng câu khuyết cho các bộ đề HKISO/IKSC (`question_origin='reconstructed'`, ghi rõ `missing_reason` + `replaces_ref`, qua AI Verifier/chuyên gia duyệt, giữ nguyên tiêu đề trung thực *"Dựa trên đề thi thật..."*). Gợi ý bắt đầu từ 2 bộ ghép G2–3 Heat 2019–2021 (chỉ thiếu `4` câu/bộ!).
2. **Khai phá nguồn mới:** `#12 ASMO` (Science) hoặc `#2 HKISO 2–3 QT` hoặc `#8–#11 IMSO Science` (bỏ `#14 Cambridge`; tạm gác `61` câu quota thấp còn sót của HKISO).
3. **Duyệt phát hành (QA Wave):** Dùng Trạm Duyệt `#admin` duyệt các lô câu `draft` đã kiểm định (`past_paper` fast-track vs `practice` AI Verifier).

---

## 4. Quy tắc Bắt buộc (Guardrails)

- **Windows PowerShell 5.1:** KHÔNG có `git.exe`, KHÔNG dùng `??` hoặc `&&`. Dùng `C:\Users\phuon\.gemini\config\plugins\github\skills\github\scripts\gh.cmd api` và Python qua `@' ... '@ | python -`.
- **Cấm đẩy lên Git:** các file local 8-Lab chưa đẩy (`optics`, `human_body`...), file `.pdf`, link `drive.google.com`, watermark, hoặc tự đặt `qa_status='approved'`.
- **Phân vùng:** 0% chồng lấn với Agent của Châu (`content-staging/questions/*`, `content-staging/glossary/*`, `src/features/paper/**`).
- **Tư duy bắt buộc:** Áp dụng rule toàn cục `critical-first-principles` (phản biện giả định trước → đa góc nhìn → neo bằng chứng thật → đề xuất gọn & nói rõ việc không nên làm).
- **Bulk SQL > 50 KB:** Xuất ra 1 file `.sql` ngoài Git để Founder chạy 1-click trên Supabase Dashboard — KHÔNG echo qua MCP.
