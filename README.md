# SciBee Academy — Nấc 0 Production Web (VANDA & IKSC 2027)

Nền tảng luyện thi Khoa học Quốc tế song ngữ Anh–Việt (Khối 4–5), xây dựng trên **React + TypeScript + Vite + Tailwind CSS**, tích hợp sẵn **VietQR VPBank (`906288528` · Hộ kinh doanh sách APP ANBEE)** và schema **Supabase PostgreSQL (`supabase/schema.sql`)** chuẩn `Atomic Skill Graph` K–12.

## Chạy thử trên máy
```bash
npm install
npm run dev
```

## Build production
```bash
npm run build
```

## Cấu hình nhanh (Không cần sửa code)
Mở tab **Góc Ba Mẹ & In A4** → nhập PIN mặc định **`2027`** → **Cấu hình, Hồ sơ & Đơn hàng** để cập nhật:
- Số Zalo & Link nhóm Zalo hỗ trợ phụ huynh
- Tên, học vị & tiểu sử chuyên gia đứng tên
- Mã PIN Góc Ba Mẹ
- Xem danh sách đơn Early-bird 249K và Lead đăng ký tài liệu

## Triển khai Phase 1 (Database & Webhook VietQR tự động)
1. Tạo project **Supabase** và chạy file `supabase/schema.sql`.
2. Đấu nối **SePay / Casso** vào tài khoản VPBank `906288528` để tự động kích hoạt khi nhận đúng mã đơn `SCIBEE <6 số cuối SĐT>`.
3. Gắn tên miền riêng (`.vn` / `.com`) trỏ về GitHub Pages hoặc Vercel.
