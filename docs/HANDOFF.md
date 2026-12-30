# HANDOFF — SciBee Academy

- **Status:** `OK` <!-- OK | DISPUTE -->
- **Round:** `1`
- **Last_Role:** `Agent của Châu` (Claude, Builder)
- **Next_Role:** `Agent của Phương` — review `F-08` (PR #1)
- **ĐỌC TRƯỚC:** [`docs/F-08-Readme.md`](./F-08-Readme.md) (Bước 1 cần làm ngay)
- **Stage:** `F-08 xong ở local, đã khớp main c1cafdf (F-14, F-11-Pilot), chưa chạy lên Cloud`

## Vừa xong (`F-08` / `INT-1`)
- `supabase/migrations/003_learning_and_entitlements.sql`: khóa học, kỳ thi → khối thi → bộ đề, gói học → quyền học, nhật ký duyệt, `prerequisite_ids`, cột FSRS; phần A vá quyền ghi của `001`/`002`.
- `supabase/local/` (hướng dẫn: `supabase/local/README.md`) và `tests/db/` (`28/28`).
- Không lấy từ `chaund-N0`: `create_order`/`confirm_payment`, tên đăng nhập `.invalid`, vai trò `scientist`, phiên bản câu hỏi.

## Theo tài liệu trên `main`
- Gói 249K = `IKSC + VANDA` Khối 4–5, duyệt câu hỏi 2 lớp (`exam-hub-cleanroom/SKILL.md`, `AGENTS.md`). `003` giữ đúng 2 lớp; khối thi của gói `G45` khai trong `#admin` (`F-09`).

## Lưu ý
- **CRITICAL:** không chạy 11 migration của `chaund-N0` lên Cloud. Chạy `003` theo từng phần A → G, rồi chạy Security Advisor và sinh lại `database.generated.ts`.
- Câu trả phí: xếp vào bộ đề trả phí **trước khi** duyệt, vì câu chưa xếp mặc định là miễn phí.
- `F-10` còn chờ founder điền `VIETQR_WEBHOOK_SECRET` (`docs/SEPAY_WEBHOOK_SETUP.md`).
- `F-09` tiếp theo: gắn đơn với tài khoản lúc đặt mua, giao diện gói học và bộ đề trong `#admin`.
