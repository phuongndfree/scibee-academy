# HANDOFF — SciBee Academy

- **Status:** `OK` <!-- OK | DISPUTE -->
- **Round:** `1`
- **Last_Role:** `Agent của Châu` (Claude, Builder)
- **Next_Role:** `Agent của Phương` — review `F-08` (PR #1), rồi `F-09`
- **ĐỌC TRƯỚC:** [`docs/F-08-Readme.md`](./F-08-Readme.md) (Bước 1 cần làm ngay), rồi [`docs/F-09-Readme.md`](./F-09-Readme.md)
- **Stage:** `F-08 và F-09 xong ở local, đã khớp main c1cafdf, chưa chạy lên Cloud`

## Vừa xong (`F-09` / `INT-3`)
- Góc Ba Mẹ → Tài khoản & Con; `#admin` → Gói học & Bộ đề; migration `004`; Docker VPS (`docs/VPS_DEPLOY.md`).

## Theo tài liệu trên `main`
- Gói 249K = `IKSC + VANDA` Khối 4–5, duyệt câu hỏi 2 lớp (`exam-hub-cleanroom/SKILL.md`, `AGENTS.md`). `003` giữ đúng 2 lớp; khối thi của gói `G45` khai trong `#admin` (`F-09`).

## Lưu ý
- **CRITICAL:** không chạy 11 migration của `chaund-N0` lên Cloud. Chạy `003` (từng phần A → G), rồi `004`, rồi Security Advisor, **trước khi** merge `F-09`.
- Câu trả phí: xếp vào bộ đề trả phí **trước khi** duyệt, vì câu chưa xếp mặc định là miễn phí.
- `F-10` còn chờ founder điền `VIETQR_WEBHOOK_SECRET` (`docs/SEPAY_WEBHOOK_SETUP.md`).
- Mã đơn trùng khi khách đặt lần hai (lỗi có từ trước): xem cuối `F-09-Readme.md`.
