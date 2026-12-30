# Database local (F-08)

Cần Docker Desktop đang chạy và Node 22. Mọi thứ chỉ nằm trên máy bạn, không nối tới Supabase thật.

| Việc | Lệnh (từ thư mục gốc) |
| :--- | :--- |
| Dựng, bật lại, hoặc chạy migration mới | `node supabase/local/db.mjs setup` |
| Tắt | `node supabase/local/db.mjs stop` |
| **Xóa hết dữ liệu local** và dựng lại | `node supabase/local/db.mjs reset` |
| Cho một tài khoản đã đăng ký làm admin | `node supabase/local/db.mjs admin email@cua-ban` |
| Chạy test quyền (database tạm riêng, tự xóa) | `node --test "tests/db/*.test.mjs"` |

`setup` in ra hai dòng để chép vào `.env.development.local` (git bỏ qua file này); sau đó chạy `npm run dev`.
Đang sửa một migration đã chạy ở local thì phải `reset`, vì `setup` chỉ chạy file chưa chạy.

- Địa chỉ API: `http://127.0.0.1:54321` (`/rest/v1`, `/auth/v1`). Postgres: cổng `54322`, user `postgres`, mật khẩu `local`.
- Cổng bận thì đặt `LOCAL_API_PORT`, `LOCAL_DB_PORT` trước khi chạy.
- Container cũ `scibee-local-*` của nhánh `chaund-N0` dùng cùng cổng: tắt trước khi chạy bộ này.

## Chạy E2E tài khoản gia đình và gói học

Sau `setup` và khi đã chép hai dòng vào `.env.development.local`:

```
npx vite build --mode development
$env:E2E_LOCAL=1; npx playwright test e2e/family.local.spec.ts      # PowerShell
E2E_LOCAL=1 npx playwright test e2e/family.local.spec.ts            # Git Bash
```

Bản `dist/` này nối tới database local: chạy lại `npm run build` trước khi dùng `dist/` cho việc khác.
