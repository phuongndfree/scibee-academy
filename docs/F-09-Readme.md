# F-09 — Tài khoản gia đình, gói học, Docker VPS

Nối tiếp `F-08` (PR #1). **Phải chạy `003` rồi `004` lên Supabase trước khi đưa nhánh này lên `main`**; nếu không, đăng nhập gia đình và tab gói học sẽ báo lỗi.

## Có gì mới
| Ở đâu | Làm được gì |
| :--- | :--- |
| Góc Ba Mẹ → **Tài khoản & Con** | Đăng ký bằng email thật, đăng nhập, quên/đổi mật khẩu; thêm, sửa, xóa, chọn con; xem gói, đơn và bài làm đã lưu |
| Làm bài, đặt mua | Bài làm lưu vào con đang chọn. Đơn đặt khi đã đăng nhập gắn với tài khoản, tiền về là gói tự mở |
| `#admin` → **Gói học & Bộ đề** (chỉ admin) | Sửa gói và khối thi được mở; tạo khối thi, bộ đề, xếp câu; tìm gia đình, cấp/thu hồi gói, gắn đơn cũ |
| `004_household_accounts.sql` | Phiên bản và ngày đồng ý chính sách, phụ huynh đọc đơn/bài của mình, xóa hồ sơ con, `list_households` cho admin |
| `Dockerfile`, `Caddyfile`, `compose.yaml`, `api/_server.ts` | Chạy trên VPS: [`VPS_DEPLOY.md`](./VPS_DEPLOY.md) |

Không đăng nhập thì web chạy như cũ. File máy chủ tên `api/_server.ts` thay vì `api/server.ts` như ticket, để Vercel không biến nó thành địa chỉ API.

## Khi đưa lên thật
1. Vá quyền theo Bước 1 của [`F-08-Readme.md`](./F-08-Readme.md) nếu chưa làm.
2. Chạy `003`, rồi `004`, rồi Security Advisor.
3. Supabase → Authentication → URL Configuration: thêm địa chỉ web vào Redirect URLs. Bật SMTP riêng, vì email mặc định của Supabase chỉ gửi được rất ít.
4. `#admin` → Gói học & Bộ đề: tạo khối thi, rồi sửa gói `G45` để chọn khối thi được mở. Chưa chọn thì người mua chưa học được đề trả phí.

## Tự kiểm tra
- `npm run verify`, `npm run test:e2e`, `node --test "tests/db/*.test.mjs"`.
- `e2e/family.local.spec.ts` cần database local nên mặc định bỏ qua; cách chạy ở `supabase/local/README.md`.

## Chưa làm
- **Màn hình cho con làm bộ đề đã mua** (`src/features/exam/`, ngoài phạm vi `INT-3`): quyền học đã được database kiểm soát, nhưng web chưa có chỗ chọn bộ đề.
- **Mã đơn trùng (lỗi có từ trước):** `VietQrModal` tạo mã từ 6 số cuối điện thoại mà mã phải là duy nhất. Khách đặt lần hai, hoặc hai khách trùng 6 số cuối, vẫn thấy QR nhưng đơn không được lưu. Cần đổi cách sinh mã.
- Khóa học và danh sách câu sai chưa lưu theo từng con lên máy chủ.
