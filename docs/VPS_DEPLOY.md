# Chạy web trên VPS bằng Docker (F-09)

Gồm hai container: `web` (Caddy phục vụ web, tự xin HTTPS) và `api` (webhook VietQR, dùng chung code với Vercel). Database vẫn là Supabase.

1. Trỏ tên miền về IP của VPS, mở cổng 80 và 443, cài Docker.
2. Chép repo lên VPS, tạo file `.env` ở thư mục gốc (git đã bỏ qua file này):
   ```
   SITE_ADDRESS=ten-mien-cua-ban.vn
   VITE_SUPABASE_URL=https://<project>.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=<publishable key>
   SUPABASE_URL=https://<project>.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=<service role key, chỉ để trên VPS>
   VIETQR_WEBHOOK_SECRET=<khóa webhook SePay>
   ```
3. Chạy `docker compose up -d --build`, rồi mở `https://ten-mien/api/health`, phải thấy `{"ok":true}`.
4. Trong Supabase → Authentication → URL Configuration: thêm tên miền vào Redirect URLs, nếu không thư xác nhận và thư lấy lại mật khẩu sẽ dẫn về sai chỗ.

- Webhook: chỉ khai **một** địa chỉ trong SePay. Đang dùng Edge Function thì không cần khai `https://ten-mien/api/vietqr-webhook`.
- Cập nhật bản mới: `git pull` rồi chạy lại lệnh ở bước 3. Đổi biến `VITE_*` cũng phải build lại.
- Thử ở local: đặt `SITE_ADDRESS=:80`, `HTTP_PORT=8088`, `HTTPS_PORT=8448`.
