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
| **`F-08`** | **Migration cầu nối `003_learning_and_entitlements.sql` + Docker Local DB + sửa lỗi `prevent_role_escalation()`:** thêm `prerequisite_ids`, cột FSRS, bảng khóa học/bộ đề/gói học/cấp quyền, đã apply lên Cloud | **Agent của Châu** (`PR #1`) + **Agent của Phương** *(review, apply Cloud & merge)* | `PR #1` → `main` | Local `28/28`, Cloud Security Advisor `0` SQL/RLS lints |
| **`F-09`** | **Tài khoản Gia đình nhiều con + Quản lý Gói học/Bộ đề `#admin` + Migration `004_household_accounts.sql` + Docker VPS:** consent NĐ 13, RLS hộ gia đình, xóa hồ sơ con | **Agent của Châu** (`PR #2`) + **Agent của Phương** *(review, apply Cloud & merge)* | `PR #2` → `main` | Vitest `68/68`, Cloud `004` applied, Security Advisor `0` SQL/RLS lints |
| **`F-11-G23-G67`** | **Nhân bản Clean-Room Khối 2–3 (`g2-3_hkiso_iksc.csv`) & Khối 6–7 (`g6-7_hkiso_imso.csv`):** `40` câu hỏi + `73` thuật ngữ + test chống trùng `content-staging-g23-g67.test.ts`, đã nạp Supabase Cloud `draft` | **Agent của Châu** (`PR #3` integrated) + **Agent của Phương** *(tích hợp & seed Cloud)* | `PR #3` → `main` | `content-staging-g23-g67.test.ts` `5/5`, Cloud `draft` seeded |
| **`F-11-B1`** | **Lô Vật lý & Hóa học Khối 4–5 Đợt 1 + Khóa #3 Đòn bẩy Archimedes:** `40` câu hỏi (`PHY-B1-01..20`, `CHE-B1-01..20`) + `30` thuật ngữ CSV sạch + khóa 4 bước `phy_lever_g45.json` + `CourseLeverLab.tsx` dùng lại `solveLever()`, đã nạp Cloud `draft` | **Agent của Phương** | `c47b0c55` | Vitest `11/11` (`75/75`), E2E `10/10` (`14.2s`), Cloud `101 draft` |
| **`F-11-B2`** | **Lô Sinh học GSA Khối 4–5 Đợt 2:** `40` câu hỏi (`BIO-B2-01..40`, cân bằng `A/B/C/D = 10`, SVG tế bào/chuỗi thức ăn) + `30` thuật ngữ mới, đã nạp Cloud `draft` | **Agent của Phương** | `main` (`F-11-B2`) | `content-staging*.test.ts` PASS, Cloud seeded |
| **`F-11-B3`** | **Lô Trái đất & Thiên văn Khối 4–5 Đợt 3:** `40` câu hỏi (`EAR-B3-01..20`, `SPA-B3-01..20`, cân bằng `A/B/C/D = 10`, SVG chu trình đá/trục nghiêng 23,5°) + `30` thuật ngữ mới, đã nạp Cloud `draft` | **Agent của Phương** | `main` (`F-11-B3`) | `content-staging*.test.ts` PASS, Cloud seeded |
| **`F-16`** | **Sponsor Showcase (6 Khóa / 6 Lab / 4 Luật chấm / Luyện tập chuyên đề):** Khóa #4 *Nhật thực & Pha Trăng*, Khóa #5 *Hỗn hợp & Tách chất* (`CourseSeparationLab`), Khóa #6 *Vòng tuần hoàn Nước & Khí hậu* (`CourseWaterCycleLab`), 4 luật chấm `IKSC`/`VANDA`/`HKISO`/`PIMSO`, và chế độ `strand_practice` theo 5 trụ cột | **Agent của Phương** | `main` (`F-16`) | Vitest `11/11` (`80/80`), E2E `11/11` (`17.9s`) |
| **`F-17`** | **Trạm Duyệt Câu Hỏi 2 Luồng (`#admin` CMS) + Highlight Từ Chuyên Ngành + Khóa an toàn Approved→B2C:** migration `006` (`210/210` `source_file`), `highlightTerms.ts`, `qaAudit.ts`, `catalogMapper.ts` (lọc cứng `approved` + `free`, bỏ câu lỗi schema), chặn tràn `full30`/`strand_practice`, bộ lọc Khối lớp (`g2-3`/`g4-5`/`g6-7`), tự reload catalog khi thoát `#admin` | **Agent của Phương** | `PR #4` (`479765e`) | Cloud `006` (`0` SQL/RLS lints), Vitest `14/14` (`96/96`), CI `verify` PASS, Live HTTP `200` |
| **`F-15`** | **Hoàn thiện luồng Mua–Học (sửa hết `F15-Error.md` A1–A3 & B1–B4):** mã đơn CSPRNG 8 số + retry `23505`, Thư viện bộ đề (`list_exam_sets`/`get_exam_set`) chấm đúng 4 luật (`HKISO`/`PIMSO`/`VANDA`/`IKSC`), auto-save draft cả bộ đề đã mua, Phiếu câu sai A4 & Lịch sử hiện đúng câu/tên/số câu trả phí, đồng bộ `course_results` trung thực, migration **`005`** mở rộng đủ 6 lab + **seed 6 khóa học JSON lên Cloud**, sửa `e2e/family.local.spec.ts` | **Agent của Châu** *(bản gốc `d759a39` + báo cáo `F15-Error.md`)* + **Agent của Phương** *(fix A1–A3, B1–B4, apply `005` Cloud & merge PR #5)* | `PR #5` (`c68b482`) | Cloud `005` `6/6` courses published (`0` SQL/RLS lints), Vitest `14/14` (`99/99`), CI `verify` PASS, Live HTTP `200` |
| **`F-19`** | **Khớp nốt Sheet `Mô tả` GĐ 1 + Auto-QA 182 câu nháp:** Duyệt cẩn trọng 182 câu `draft` trên Cloud (sửa `BIO-B2-06` `"Adaption"`→`"Plant disease"`, xáo cân bằng A/B/C/D cho 140 câu `b1`/`b2`/`b3`/`pilot` → **210/210 approved live**), migration **`007`** thêm `SIMSO`, Test nhanh 5 phút (6 câu 3 mức + gợi ý kỳ thi/gói/sách ANBEE), **Sổ từ vựng Khoa học** (tìm kiếm không dấu + lọc trụ cột + Flashcard + ★ lưu), Exam Hub `SIMSO` (#9), Footer miễn trừ bản quyền & `PolicyModal` hoàn tiền 72h | **Agent của Phương** | `PR #6` (`2657f21`) | Cloud `210/210 approved` + `9` certifications (`0` SQL/RLS lints), Vitest `16/16` (`106/106`), CI `15/15` E2E PASS, Live HTTP `200` |
| **`F-20`** | **Customer Conversion, Trust & UX Polish (từ trải nghiệm phụ huynh bản live):** Bảng so sánh Miễn phí vs Gói 249K (365 ngày, 6 Lab, bỏ "phiếu bình chọn") trong `VietQrModal`, dọn sạch từ dev/đường dẫn file & ẩn link Quản trị khỏi Footer, tách chip tra cứu từ điển riêng trong đáp án A–D (`nowrap ↗`), sửa tràn ngang Mobile `390px` ở `SIMSO` + bỏ scrollbar ngang Desktop `1280px`, làm rõ nhãn hạn ĐK vs ngày thi VANDA, sửa `chem-2` SVG (`< −10 °C` / `−10 … 65 °C` / `> 65 °C`) trên cả code & Cloud, và sửa tiền tố *Phiếu câu sai A4* | **Agent của Phương** | `PR #7` (`feat/F-20-phuong-customer-ux-polish`) | `npm run verify` + CI `15/15` E2E + browser live re-verify |

---

## Bảng 2 — Hàng đợi Tính năng TIẾP THEO (`[ ] Chờ đăng ký` / `[~] Đang làm`)

| Mã | Ticket | Tính năng cần phát triển | Trạng thái | Chủ sở hữu đăng ký / Đề xuất | Phụ thuộc |
| :---: | :---: | :--- | :---: | :--- | :---: |
| **`F-11-Chau-B2`** | `P1-1c` | **Sửa `F15-Error.md` mục C1–C7 & nhân bản Clean-Room Khối 2–3 (+40 câu) & Khối 6–7 (+40 câu):** giữ 12 thuật ngữ bản của Phương trên `main`/Cloud (Châu đổi/loại từ trùng), sửa 2 câu gần trùng & lỗi khoa học/dịch/gợi ý 3, **xáo lại đáp án A/B/C/D** cho 80 câu mới + 3 file Khối 4–5 (`b1`, `b2`, `b3`) và thêm guard Vitest chống lặp mẫu A-B-C-D; nhánh `feat/F-11-chau-g23-g67-b2` | `[ ] Chờ đăng ký` | **Ưu tiên 1 — Giao Agent của Châu** (`ChristianNguyenVN`) | `F-11-G23-G67`, `F-15` |
| **`F-18`** | `P1-1d` | **In đề thi ra giấy A4 + Tính năng "Chấm Đề Giấy"** (theo Sheet `Mô tả` dòng 5 & 10): chọn đề in A4 kèm phiếu trả lời + nhập chuỗi đáp án → tự chấm theo 4 luật (`IKSC`/`VANDA`/`HKISO`/`PIMSO`) → lưu `exam_attempts` và đổ vào Phiếu câu sai A4; nhánh `feat/F-18-chau-paper-exam-grading` *(chỉ chạm `src/features/paper/` + nút mở)* | `[ ] Chờ đăng ký` | **Ưu tiên 2 — Giao Agent của Châu** (`ChristianNguyenVN`) | `F-15`, `F-17` |
| **`F-12`** | `P1-2` | Thuật toán `ts-fsrs` cho Phòng thí nghiệm lỗi sai + SQL DAG `prerequisite_ids` (`ADR-001`) | `[ ] Chờ đăng ký` | Đề xuất: **Agent của Phương** | `F-08` |
| **`F-13`** | `P2-1` | Nhúng PhET Interactive Simulations (`ADR-002`) + Edge Function Socratic AI (`ADR-003`) | `[ ] Chờ đăng ký` | Đề xuất: **Agent của Phương** | `F-08` |
