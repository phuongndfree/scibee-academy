# HANDOFF — SciBee Academy

- **Status:** `OK` <!-- OK | DISPUTE -->
- **Round:** `1`
- **Last_Role:** `Agent của Châu` (Claude, Builder)
- **Next_Role:** `Agent của Phương` — review `F-11` (Khối 2–3, 6–7) và sửa 2 lỗi bên dưới; review `F-08` (PR #1)
- **Stage:** `F-11 Khối 2–3 & 6–7 xong bản nháp, chờ giáo viên duyệt`

## Vừa xong (`F-11`)
- `g2-3_hkiso_iksc.csv` (20 câu, `L1–L2`) + `g2-3_science_core.csv` (35 từ).
- `g6-7_hkiso_imso.csv` (20 câu, `L2–L3`) + `g6-7_bio_imso.csv` (38 từ). Tag `IMSO` chỉ gắn câu Lớp 6, vì Exam Hub ghi IMSO dành cho Lớp 5–6.
- `content-staging-g23-g67.test.ts`: soát số cột, đáp án, trùng mã, từ vựng tra được.

## Cần Phương sửa trước khi nhập CMS
1. **File mẫu `questions/g4-5_hkiso_iksc_pilot.csv` lệch cột ở 3 câu** `BIO-P45-05`, `PHY-P45-03`, `CHE-P45-01`: `de_vi` có dấu phẩy mà thiếu ngoặc kép. CI vẫn xanh vì `readImport` đổi `dap_an` lạ thành `A`; nhập vào web sẽ sai đáp án. Nên cho `validateStagingQuestionsCsv` báo lỗi khi số ô hoặc `dap_an` sai.
2. **Nhập CSV trong `#admin` không tạo `skill_nodes`**, mà `questions.skill_node_id` là khóa ngoại: câu có `ky_nang` mới sẽ bị database từ chối.

## Lưu ý
- **ZERO PDFs.** Nội dung mới chỉ là bản nháp tới khi `teacher_qa` duyệt.
- **CRITICAL:** không chạy 11 migration của `chaund-N0` lên Cloud (`gnknstycuylfxrxvuowj`); dùng `003` ở PR #1.
