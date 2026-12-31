# Extraction Rubric & SQL Templates — `pdf-knowledge-miner`

Tài liệu tham chiếu chi tiết cho nhân viên khai phá kho tri thức PDF của SciBee Academy.

## 1. Cấu trúc cột CSV chuẩn (`F-07`)

### File Câu hỏi (`questions`)
```text
ma_cau,mang,chu_de,ky_nang,ten_ky_nang_vi,ten_ky_nang_en,khoi,muc,ky_thi,de_en,de_vi,a_en,a_vi,b_en,b_vi,c_en,c_vi,d_en,d_vi,dap_an,giai_a,giai_b,giai_c,giai_d,tu_vung,goi_y_1,goi_y_2,goi_y_3,nguon,lab,nut_lab,hinh_svg
```

- `ma_cau`: duy nhất, theo quy ước `<EXAM>-<GRADE>-<STRAND>-<NNN>`, ví dụ `HKI-G4-PHY-001`.
- `mang`: `Vật lý` | `Sinh học` | `Hóa học` | `Trái đất` | `Thiên văn`.
- `khoi`: số nguyên `2..8`.
- `muc`: `L1` (nhận biết), `L2` (hiểu cơ chế/đọc hình), `L3` (suy luận nâng cao — **cấm** cho `khoi <= 3`).
- `ky_thi`: ngăn cách bằng `|`, ví dụ `HKISO|IKSC`.
- `tu_vung`: thuật ngữ chuyên ngành ngăn cách bằng `|`, viết thường chuẩn.
- `lab`: `circuit` | `lever` | `eclipse` | `photosynthesis` | `separation` | `water_cycle` | để trống.
- `nguon`: tên nguồn dễ đọc (không đuôi file tài liệu gốc, không URL Drive).

### File Từ vựng (`glossary`)
```text
tu,phien_am,nghia_vi,mang,giai_thich,vi_du
```

---

## 2. Quy chuẩn 2 Luồng Dữ Liệu trên Supabase Cloud

| Thuộc tính | Luồng 1 (`past_paper`) | Luồng 2 (`practice_variant`) |
| :--- | :--- | :--- |
| `question_origin` | `'past_paper'` | `'practice_variant'` |
| `usage_type` | `'exam'` | `'practice'` |
| `access_tier` | `'free'` | `'paid'` (hoặc `'free'` khi mở mẫu) |
| `qa_status` | `'draft'` (chờ duyệt nhanh Answer Key/SVG) | `'draft'` (bắt buộc kèm `ai_verifier_json`) |
| `source_file` | Tên kỳ thi/năm/khối dễ đọc (không URL/đuôi tệp) | Nguồn khái niệm gốc + nhãn `Variant` |
| `ai_verifier_json` | Tùy chọn | Bắt buộc `{"verified": true, "secondCorrectRisk": false, "notes": [...]}` |

---

## 3. Mẫu SQL Idempotent đẩy Supabase Cloud (`qa_status = 'draft'`)

```sql
-- 1. Nạp skill_nodes trước (idempotent)
INSERT INTO public.skill_nodes (id, title_vi, title_en, strand, grade)
VALUES ('PHY-HKISO-G4', 'Điện & Năng lượng (HKISO G4)', 'Electricity & Energy (HKISO G4)', 'physics', 4)
ON CONFLICT (id) DO NOTHING;

-- 2. Nạp glossary_terms mới (idempotent)
INSERT INTO public.glossary_terms (term, ipa, vi, strand, explain_vi, example_vi)
VALUES ('insulator', '/ˈɪnsjuleɪtər/', 'vật cách điện', 'Vật lý', 'Vật liệu ngăn dòng điện đi qua.', 'Rubber is a good insulator.')
ON CONFLICT (term) DO NOTHING;

-- 3. Nạp câu hỏi ở trạng thái draft (không ghi đè câu đã duyệt!)
INSERT INTO public.questions (
  id, skill_node_id, grade, strand, level, curriculum_tags,
  stem_en, stem_vi, options_json, correct_key, distractors_json,
  vocab_keys, socratic_json, svg_markup, lab_id, audit_source,
  question_origin, usage_type, source_file, ai_verifier_json,
  access_tier, qa_status
) VALUES (
  'HKI-G4-PHY-001',
  'PHY-HKISO-G4',
  4,
  'physics',
  'L2',
  ARRAY['HKISO'],
  '...',
  '...',
  '[{"key":"A","en":"...","vi":"..."},{"key":"B","en":"...","vi":"..."},{"key":"C","en":"...","vi":"..."},{"key":"D","en":"...","vi":"..."}]'::jsonb,
  'B',
  '{"A":"...","B":"...","C":"...","D":"..."}'::jsonb,
  ARRAY['insulator'],
  '["Gợi ý 1","Gợi ý 2"]'::jsonb,
  NULL,
  NULL,
  'HKISO 2024 Primary 4 National',
  'past_paper',
  'exam',
  'HKISO 2024 Primary 4 National',
  NULL,
  'free',
  'draft'
)
ON CONFLICT (id) DO NOTHING;
```

---

## 4. Checklist Vẽ lại Inline SVG Sạch

- Có `viewBox="0 0 W H"`, `width="100%"` hoặc class responsive, **không** cố định chiều rộng vượt `340px` gây tràn ngang trên mobile `390px`.
- Màu chữ tương phản rõ trên cả nền sáng và nền tối.
- **Cấm lộ đáp án trực tiếp trong nhãn SVG** (bài học từ lỗi `chem-2` cũ: luôn hiển thị khoảng dữ liệu trung tính như `< −10 °C`, `−10 … 65 °C`, `> 65 °C` thay vì ghi thẳng đáp án `"chất rắn"`, `"chất lỏng"`).
- Không dùng thẻ `<image href="http...">` hoặc `<script>`.

---

## 5. Rubric Kiểm định Khoa học (AI Verifier)

1. Câu hỏi có đúng **1 đáp án đúng duy nhất** không?
2. Có đáp án nhiễu nào có thể đúng trong một trường hợp biên (edge case) không?
3. Đơn vị đo (`°C`, `m/s`, `N`, `g`, `kg`, `cm³`) có chuẩn xác không?
4. Có lỗi dịch thuật tiếng Việt gây hiểu nhầm ngữ nghĩa khoa học không?
5. Với Khối 2–5, câu văn tiếng Việt có dễ hiểu với trẻ 7–11 tuổi không?
6. Đáp án đúng trong cả lô đã cân bằng `A/B/C/D`, không lặp chu kỳ 4 bước và không trùng quá 2 câu liên tiếp chưa?
