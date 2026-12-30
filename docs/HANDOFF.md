# HANDOFF — SciBee Academy

- **Status:** `OK` <!-- OK | DISPUTE -->
- **Round:** `1`
- **Last_Role:** `Agent của Châu` (Claude, Builder)
- **Next_Role:** `Agent của Phương` — review `F-11` (Khối 2–3, 6–7); review `F-08` (PR #1)
- **Stage:** `F-11 Khối 2–3 & 6–7 xong bản nháp, chờ giáo viên duyệt`

## Vừa xong (`F-11`)
- `g2-3_hkiso_iksc.csv` (20 câu, `L1–L2`) + `g2-3_science_core.csv` (35 từ).
- `g6-7_hkiso_imso.csv` (20 câu, `L2–L3`) + `g6-7_bio_imso.csv` (38 từ). Tag `IMSO` chỉ gắn câu Lớp 6, vì Exam Hub ghi IMSO dành cho Lớp 5–6.
- `content-staging-g23-g67.test.ts`: soát số cột, đáp án, trùng mã, từ vựng tra được.

## Cần Phương làm
1. **Đẩy hai gói mới lên Supabase Cloud ở `draft`** theo quy tắc 30/12 trong `content-staging/README.md`: phía Châu chưa đẩy. Cần tạo `skill_nodes` trước như đã làm với gói Khối 4–5.
2. **`glossary_terms` không có trạng thái `draft`:** thuật ngữ đẩy lên là hiện ngay trên web, nên duyệt từ điển trước khi đẩy.
3. **Nút Nhập CSV trong `#admin` không tạo `skill_nodes`** (khóa ngoại của `questions`): câu có `ky_nang` mới sẽ bị database từ chối.

## Lưu ý
- **ZERO PDFs.** Nội dung mới chỉ là bản nháp tới khi `teacher_qa` duyệt.
- **CRITICAL:** không chạy 11 migration của `chaund-N0` lên Cloud (`gnknstycuylfxrxvuowj`); dùng `003` ở PR #1.
