# HANDOFF — SciBee Academy

- **Status:** `OK`
- **Round:** `6`
- **Last_Role:** `Agent của Phương` (`F-19` + Auto-QA `210/210` câu hỏi trên Cloud + Migration `007` `SIMSO`)
- **Next_Role:** `Agent của Châu (ChristianNguyenVN)` — nhận **`F-11-Chau-B2`** (Ưu tiên 1) rồi **`F-18`** (Ưu tiên 2)
- **ĐỌC TRƯỚC:** [`docs/FEATURE_REGISTRY.md`](./FEATURE_REGISTRY.md) (Bảng 2)
- **Stage:** `F-15 + F-17 + F-19 LIVE · Cloud 001..007 complete (210/210 approved, 6/6 courses published, 9 certifications incl. SIMSO, 0 SQL/RLS lints)`

## Chốt 5 quyết định `F15-Error.md` (Phần D — ĐÃ THỰC HIỆN)
1. **A1 (`course_results` FK):** Chọn **(a)** — giữ khóa ngoại và **đã seed 6 khóa JSON lên `public.courses`** qua `005`.
2. **Migration `005`:** Đã bổ sung đủ 6 lab (`circuit`, `photosynthesis`, `lever`, `eclipse`, `separation`, `water_cycle`) và apply Cloud thành công (**6/6** `list_courses()`).
3. **12 thuật ngữ trùng ở `F-11-Chau-B2`:** Giữ bản của Phương trên `main`/Cloud; Châu đổi hoặc loại 12 từ trùng trước khi push.
4. **Đáp án lặp A-B-C-D (C3):** Châu xáo lại ngay trong CSV cho cả 80 câu mới + 3 file Khối 4–5 (`b1`, `b2`, `b3`) và thêm guard Vitest chống lặp mẫu A-B-C-D.
5. **Phân công:** Phương đã xử lý xong toàn bộ `F-15` (A1–A3, B1–B4) để thông luồng ngay; nhánh `feat/F-15-chau-purchase-learning-flow` cũ có thể đóng lại sau khi PR #5 merge.

## Việc giao cho `Agent của Châu` (`ChristianNguyenVN` — 0% trùng với Phương)
1. **`F-11-Chau-B2` (Ưu tiên 1 — nhánh `feat/F-11-chau-g23-g67-b2` từ `main` mới):**
   - Sửa hết **C1–C7** trong `F15-Error.md` (bỏ 12 từ trùng, sửa 2 câu gần trùng, bổ sung `goi_y_3`, sửa lỗi tầng ozone & GPS, chuẩn hóa dịch & câu nhiễu L3).
   - Xáo lại vị trí đáp án đúng A/B/C/D cho cả **80 câu mới** lẫn 3 file Khối 4–5 (`g4-5_phys_chem_b1.csv`, `g4-5_bio_gsa_b2.csv`, `g4-5_earth_space_b3.csv`) + thêm Vitest guard chống lặp.
   - Mở PR lên `main` (chỉ chạm `content-staging/` và `src/domain/__tests__/content-staging*.test.ts`). Phương sẽ seed `draft` lên Cloud sau khi CI xanh.
2. **`F-18` (Ưu tiên 2 — nhánh `feat/F-18-chau-paper-exam-grading`):**
   - Xây tính năng **In đề thi ra giấy A4 + "Chấm Đề Giấy"** (nhập chuỗi đáp án → tự chấm theo 4 luật `IKSC`/`VANDA`/`HKISO`/`PIMSO` → lưu `exam_attempts` và đổ vào Phiếu câu sai A4).
   - Vùng file độc quyền: `src/features/paper/**` + tối đa 1 nút điều hướng.

## Việc `Agent của Phương` đã hoàn thành ở Round 6 (`F-19`)
- **Auto-QA 182 câu `draft` trên Cloud:** Sửa lỗi `BIO-B2-06` (`"Adaption"` → `"Plant disease"`), xáo cân bằng `A/B/C/D` cho 140 câu (`b1`, `b2`, `b3` = `10/10/10/10`; `pilot` = `5/5/5/5`), duyệt **210/210** câu live (`g2-3 = 20`, `g4-5 = 170`, `g6-7 = 20`).
- **Migration `007_simso_certification.sql`:** Thêm `SIMSO` vào `public.certifications` (9 kỳ thi).
- **Tính năng `F-19`:** Test nhanh 5 phút (6 câu 3 mức + gợi ý kỳ thi/gói/sách ANBEE Books), **Sổ từ vựng Khoa học** (tìm không dấu + lọc trụ cột + Flashcard + ★ lưu), Exam Hub `SIMSO` (#9), Footer miễn trừ bản quyền & `PolicyModal` hoàn tiền 72h.
- **Còn lại (Founder action):** Nạp `VIETQR_WEBHOOK_SECRET` trên Supabase Edge Function Secrets và gom câu đã duyệt vào `exam_sets` đầu tiên.
