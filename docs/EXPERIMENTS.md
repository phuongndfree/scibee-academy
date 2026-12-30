# EXPERIMENTS & VERIFICATION LOG — SciBee Academy

| Exp_ID | Thay đổi / Giả thuyết | Phạm vi chính | Kết quả (Metrics) | Trạng thái | Ghi chú cốt lõi |
| :--- | :--- | :--- | :--- | :---: | :--- |
| `EXP-M01` | Supabase `001` + `002` (`site_settings`, `private.staff_allowlist`, 2-layer QA RLS) | `supabase/migrations/001..002`, `src/features/admin/` | Security Advisor `lints: []`; anon `GET /site_settings` = 1 row; `orders`/`leads` = `[]` | `PASS` | Không dùng `DROP` trong MCP SQL; zero-`DROP` idempotent chạy `< 1s` |
| `EXP-M02` | Hardening Sprint: ESLint 3 tầng + live `contentService` + tách 3 God Files + lazy-load + Playwright E2E | `eslint.config.js`, `src/features/*`, `e2e/smoke.spec.ts` | Lint `0` lỗi; TS `0` lỗi; Vitest `31/31`; Build `394.56 kB` (từ `799 kB`); E2E `6/6` (`8.1s`) | `PASS` | Đóng hoàn toàn lỗ hổng UI import thẳng `supabase` và lỗi CMS không nối B2C |
| `EXP-M03` | Khóa nhánh `main` bằng GitHub Branch Protection | `repos/phuongndfree/scibee-academy/branches/main` | `main protected: True`, required check: `verify` (`strict: true`) | `PASS` | Mọi PR phải xanh CI mới được merge |
| `EXP-M04` | Kiểm toán nhánh `chaund-N0` (156 file, tách từ `5960ae8`) | Google Drive archive `scibee-academy.zip` | Xác định 6 tài sản nên cherry-pick + 5 vùng xung đột | `PASS` | Không merge mù; tách 3 PR sạch `INT-1`, `INT-2`, `INT-3` |
| `EXP-M05` | Cherry-pick `INT-2` từ `chaund-N0` + mời `ChristianNguyenVN` | `src/features/courses/`, `PrivacyModal`, `ConsentFields`, `questionsCsv.ts`, `AdminCmsTab.tsx` | Lint `0`, TS `0`, Vitest `7/7`, E2E `7/7`; invite `ChristianNguyenVN` (`write`) | `PASS` | Khóa học & CSV dùng chung 3 tầng sạch sẽ, lazy-loaded |
