# FEATURE REGISTRY — Sổ Đăng Ký Chủ Sở Hữu Tính Năng (`Agent của Phương` vs `Agent của Châu`)

> **Quy tắc BẮT BUỘC (Single Source of Truth):** Mọi tính năng khi bắt đầu, hoàn thành hay bàn giao **phải đăng ký rõ do `Agent của Phương` hay `Agent của Châu` thực hiện** tại file này trước khi phát triển tính năng tiếp theo.

---

## Quy tắc Đăng ký & Nhận việc (Chống đè chân nhau)

1. **Trước khi viết code:**
   - Chọn 1 mã `F-xx` đang ở trạng thái `[ ] Chờ đăng ký` trong Bảng 2.
   - Đổi trạng thái thành `[~] Đang làm`, ghi rõ **`Agent của Phương`** hoặc **`Agent của Châu`**, ngày bắt đầu và mở **Draft PR** sớm.
   - Đặt tên nhánh bắt buộc có tên chủ sở hữu:
     - `feat/F-xx-phuong-<slug>` *(nếu **Agent của Phương** làm)*
     - `feat/F-xx-chau-<slug>` *(nếu **Agent của Châu** làm)*
2. **Cấm tranh nhận trùng:** Tính năng đang `[~] Đang làm` thuộc quyền độc quyền của Agent đã đăng ký. Agent còn lại chỉ review PR hoặc nhận mã `F-xx` khác.
3. **Khi hoàn thành (trước khi nhận việc mới):**
   - Bắt buộc xanh `npm run verify` (+ `npm run test:e2e` nếu chạm UI).
   - Chuyển sang Bảng 1 với `[x] Hoàn thành`, ghi rõ **Owner**, **Commit / PR**, và **Bằng chứng kiểm thử**.
   - Ghi thêm 1 dòng vào `docs/EXPERIMENTS.md` và cập nhật `docs/HANDOFF.md`.

---

## Bảng 1 — Tính năng ĐÃ HOÀN THÀNH (`[x]`)

| Mã | Tính năng | Chủ sở hữu thực hiện (Owner) | Commit / PR | Bằng chứng kiểm thử |
| :---: | :--- | :--- | :---: | :--- |
| **`F-01`** | **B2C Core:** Trang chủ, Lịch thi 2027, VietQR VPBank `906288528`, 30 câu mẫu (5 trụ cột), 49 thuật ngữ, Supabase `001` | **Agent của Phương** | `5960ae8` | Live HTTP `200`, Security Advisor `0` lints |
| **`F-02`** | **Khung 3 tầng chống bung bét:** `src/domain/`, Vitest, Zod, CI Gate, `001` migration baseline, 3 ADR | **Agent của Phương** | `8f8bc10` | `vitest run src` `21/21`, CI green |
| **`F-03`** | **Cổng Quản trị Cloud `#admin` (5 tab):** `site_settings` toàn cục, Migration `002`, `private.staff_allowlist`, RLS 2 lớp QA | **Agent của Phương** | `ccaf6f6` | Security Advisor `0` lints, REST anon `orders`/`leads` = `[]` |
| **`F-04`** | **Hardening & Chuẩn hóa:** `contentService` (CMS → B2C), tách 3 God Files, ESLint 3 tầng, Webhook tests, Playwright E2E, khóa nhánh `main` | **Agent của Phương** | `148b24a` | ESLint `0`, Vitest `31/31`, E2E `6/6`, `main protected: True` |
| **`F-05`** | **Khóa học tương tác 4 bước (`CoursePlayer`):** Chẩn đoán → Lab 3 mạch (cảnh báo ngắn mạch) → Luyện tập → Phiếu lỗi sai + khóa mẫu Mạch điện cơ bản | **Agent của Châu** *(tác giả gốc `chaund-N0`)* + **Agent của Phương** *(tích hợp `main`)* | `27cf413` | `courses.test.ts` `9/9`, E2E Test 7 `PASS`, lazy chunk `38.39 kB` |
| **`F-06`** | **Tuân thủ dữ liệu cá nhân NĐ 13/2023:** `PrivacyModal`, `ConsentFields` (tích đồng ý + honeypot chống bot), gắn vào Home & VietQR | **Agent của Châu** *(tác giả gốc `chaund-N0`)* + **Agent của Phương** *(tích hợp `main`)* | `27cf413` | E2E Test 7 `PASS` |
| **`F-07`** | **Bộ nhập/xuất CSV tiếng Việt (`questionsCsv.ts`):** tự nhận diện `,`/`;`/`\t`, mẫu câu hỏi & từ điển, gắn vào CMS `#admin` | **Agent của Châu** *(tác giả gốc `chaund-N0`)* + **Agent của Phương** *(tích hợp `main`)* | `27cf413` | `questions-csv.test.ts` `4/4`, ESLint `0` |
| **`F-10`** | **Live SePay VietQR Webhook (`vietqr-webhook`):** Supabase Edge Function `ACTIVE` + guard tiền vào/tài khoản `906288528`/chống trùng + `vercel.json` + guide `docs/SEPAY_WEBHOOK_SETUP.md` | **Agent của Phương** | `feat/F-10` → `main` | `GET` `200` (`supabaseConfigured: true`), `POST` unauth `503`, `webhook.test.ts` `7/7` |
| **`F-14`** | **Exam Hubs chuẩn `Trang tính2` (`#exams` / `#exams/<slug>`):** 8 kỳ thi (đủ 5 khối: Tổng quan thể lệ, Lịch thi, Đề thi thử miễn phí, Gói lẻ/Combo, Sách/App gợi ý APP ANBEE) + Skill bàn giao `.agents/skills/exam-hub-cleanroom/SKILL.md` (Zero-PDF Clean-room) | **Agent của Phương** | `9d556e0c` (`main`) | `exams.test.ts` `7/7`, Vitest `8/8` (`53/53`), E2E `8/8` (`13.2s`), main chunk `408.45 kB`, `0` PDFs in `src/` |
| **`F-11-Pilot`** | **Khuôn mẫu Clean-Room Khối 4–5 (HKISO + IKSC) + Khóa Sinh học 4 bước + CI `content-staging/`:** `20` câu hỏi 5 trụ cột + `32` thuật ngữ CSV chuẩn `F-07`, `contentStaging.ts`, khóa *Quang hợp & Thoát hơi nước* kèm Lab tương tác thật, `content-staging.test.ts` tự chặn `.pdf`/Drive/watermark/`L3` ở Khối 1–3 | **Agent của Phương** | `main` (`F-11-Pilot`) | `eslint` `0`, `tsc` `0`, Vitest `9/9` (`62/62`), E2E `9/9` (`18.7s`), main chunk `408.45 kB` |

---

## Bảng 2 — Hàng đợi Tính năng TIẾP THEO (`[ ] Chờ đăng ký` / `[~] Đang làm`)

| Mã | Ticket | Tính năng cần phát triển | Trạng thái | Chủ sở hữu đăng ký / Đề xuất | Phụ thuộc |
| :---: | :---: | :--- | :---: | :--- | :---: |
| **`F-08`** | `INT-1` | Migration cầu nối `003_learning_and_entitlements.sql` + Docker Local DB + 69 test RLS | `[~] Đang làm` (từ 30/12/2026) | **Agent của Châu** — nhánh `feat/F-08-chau-db-bridge-003` | `002` |
| **`F-09`** | `INT-3` | Tài khoản Gia đình nhiều con (giữ email thật cho nhân sự) + Quản lý Gói học/Cấp quyền + Docker VPS | `[~] Đang làm` (từ 30/12/2026) | **Agent của Châu** — nhánh `feat/F-09-chau-household-packages` (nối tiếp nhánh `F-08`) | `F-08` |
| **`F-11`** | `P1-1` | Nhân bản khuôn `F-11-Pilot` sang **Khối 2–3** (`g2-3_hkiso_iksc.csv`) & **Khối 6–7** (`g6-7_hkiso_imso.csv`) + mở rộng 250 → 550 câu Khối 4–5 | `[ ] Chờ đăng ký` | Đề xuất: **Agent của Châu** (Khối 2–3, 6–7) | `F-11-Pilot` |
| **`F-12`** | `P1-2` | Thuật toán `ts-fsrs` cho Phòng thí nghiệm lỗi sai + SQL DAG `prerequisite_ids` (`ADR-001`) | `[ ] Chờ đăng ký` | Đề xuất: **Agent của Phương** | `F-08` |
| **`F-13`** | `P2-1` | Nhúng PhET Interactive Simulations (`ADR-002`) + Edge Function Socratic AI (`ADR-003`) | `[ ] Chờ đăng ký` | Đề xuất: **Agent của Phương** | `F-08` |
