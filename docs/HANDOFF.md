# HANDOFF — SciBee Academy

- **Status:** `OK` <!-- OK | DISPUTE -->
- **Round:** `1`
- **Last_Role:** `Agent của Châu` (Claude, Builder)
- **Next_Role:** `Agent của Phương` — review `F-08` (PR #1); founder chốt 2 câu hỏi bên dưới
- **ĐỌC TRƯỚC:** [`docs/F-08-Readme.md`](./F-08-Readme.md) (Bước 1 cần làm ngay)
- **Stage:** `F-08 xong ở local, chưa chạy lên Cloud`

## Vừa xong (`F-08` / `INT-1`)
- `supabase/migrations/003_learning_and_entitlements.sql`: khóa học, kỳ thi → khối thi → bộ đề, gói học → quyền học, nhật ký duyệt, `prerequisite_ids`, cột FSRS; phần A vá quyền ghi của `001`/`002`.
- `supabase/local/` (hướng dẫn: `supabase/local/README.md`) và `tests/db/` (`26/26`).
- Không lấy từ `chaund-N0`: `create_order`/`confirm_payment`, tên đăng nhập `.invalid`, vai trò `scientist`, phiên bản câu hỏi.

## Founder cần chốt
1. Gói 249K mở `VANDA + IKSC` hay `VANDA + HKISO`? `003` để trống `package_levels`; khai sau vẫn có hiệu lực cho người đã mua.
2. Duyệt câu hỏi 2 cấp (đang giữ) hay thêm `scientist`?

## Lưu ý
- **CRITICAL:** không chạy 11 migration của `chaund-N0` lên Cloud. Chạy `003` theo từng phần A → G, rồi chạy Security Advisor và sinh lại `database.generated.ts`.
- Câu trả phí: xếp vào bộ đề trả phí **trước khi** duyệt, vì câu chưa xếp mặc định là miễn phí.
- `F-10` còn chờ founder điền `VIETQR_WEBHOOK_SECRET` (`docs/SEPAY_WEBHOOK_SETUP.md`).
- `F-09` tiếp theo: gắn đơn với tài khoản lúc đặt mua, giao diện gói học và bộ đề trong `#admin`.
