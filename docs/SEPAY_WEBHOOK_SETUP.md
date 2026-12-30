# Hướng dẫn nối SePay Webhook tự động kích hoạt đơn VPBank (`F-10`)

- **Endpoint trực tiếp (Supabase Edge Function, Singapore `ap-southeast-1`):**
  ```
  https://gnknstycuylfxrxvuowj.supabase.co/functions/v1/vietqr-webhook
  ```
- **Tài khoản nhận tiền khóa cứng:** `VPBank · 906288528 · Hộ kinh doanh sách APP ANBEE`
- **Bảo mật:** Chỉ chấp nhận giao dịch tiền vào (`transferType !== 'out'`), đúng số tài khoản `906288528`, đúng số tiền (`amount >= order.amount`), chống kích hoạt trùng (`status=neq.activated&webhook_tx_id=is.null`), và xác thực bằng `VIETQR_WEBHOOK_SECRET`.

## Các bước kích hoạt (2 phút)

1. **Tạo API Key trên SePay:** Đăng nhập `my.sepay.vn` → kết nối tài khoản **VPBank `906288528`** → tạo Webhook mới:
   - **URL nhận:** `https://gnknstycuylfxrxvuowj.supabase.co/functions/v1/vietqr-webhook`
   - **Kiểu sự kiện:** Chỉ **Tiền vào (`in`)**
   - **Xác thực:** chọn **API Key** → copy chuỗi API Key.
2. **Lưu Secret vào Supabase (tuyệt đối KHÔNG dán lên GitHub):**
   - Vào **Supabase Dashboard → Project `gnknstycuylfxrxvuowj` → Edge Functions → Secrets**
   - Thêm biến `VIETQR_WEBHOOK_SECRET` = đúng chuỗi API Key ở bước 1.
3. **Kiểm tra live bằng 1 lệnh:**
   ```powershell
   $env:VIETQR_WEBHOOK_SECRET="DAN_API_KEY_CUA_SEP"
   node scripts/test-webhook-live.mjs
   ```
   - `GET health` → `200` (`secretConfigured: true`)
   - `POST bad auth` → `401`
   - `POST outgoing ignored` → `200` (`ignored: true`)
4. **Thử đơn thật:** Tạo 1 đơn trên web → chuyển thử đúng nội dung `SCIBEE <6 số cuối SĐT>` → sau 3 giây đơn trên `#admin → Đơn VietQR` tự chuyển sang **`activated` (365 ngày)**!
5. *(Tùy chọn)* **Vercel Fallback:** Đã cấu hình sẵn `vercel.json` + `api/vietqr-webhook.ts` + `SUPABASE_URL`. Nếu muốn hosting song song trên Vercel, vào **Vercel Dashboard → Team `Bee` → `scibee-academy` → Settings → Git → Connect GitHub**.
