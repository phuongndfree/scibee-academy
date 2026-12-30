# Kiểm toán tích hợp nhánh `chaund-N0` vào `main`

- **Nguồn:** `scibee-academy.zip` (tách từ commit `5960ae8`, commit local `63baa4e`, **156 file**).
- **Trạng thái trên `main`:** Commit `148b24a` (đã có `#admin`, `001`+`002` trên Supabase Cloud, ESLint 3 tầng, 31 Vitest, 6 Playwright E2E, Branch Protection).
- **Nguyên tắc:** **KHÔNG merge trực tiếp** `chaund-N0` vào `main` và **KHÔNG chạy 11 migration local của nhánh đó lên Supabase Cloud** (`gnknstycuylfxrxvuowj`). Chỉ **cherry-pick sạch** qua 3 PR độc lập `INT-1`, `INT-2`, `INT-3`.

---

## 1. Sáu tài sản GIÁ TRỊ CAO nên lấy từ `chaund-N0`

| # | Tài sản | File tiêu biểu trong `chaund-N0` | Giá trị mang lại cho `main` |
| :-: | :--- | :--- | :--- |
| **1** | **Schema Khóa học, Bộ đề & Gói học** | `000900_courses.sql`, `001000_exam_sets.sql`, `001100_packages_unlock_sets.sql` | Mô hình `courses` (`draft`/`published`/`revision`), `certifications → exam_levels → exam_sets`, `packages → package_levels → entitlements` (có `pg_advisory_xact_lock` chống cộng trùng hạn). |
| **2** | **Trình học khóa học 4 bước (`CoursePlayer`)** | `src/components/CoursePlayer.tsx`, `CourseCircuit.tsx`, `src/courses/*` | Luồng học chuẩn bán khóa học: *Chẩn đoán → Lab → Luyện tập → Phiếu lỗi sai* + từ điển + khóa mẫu "Mạch điện cơ bản". |
| **3** | **Tuân thủ dữ liệu cá nhân (NĐ 13/2023) & Hồ sơ nhiều con** | `PrivacyModal.tsx`, `ConsentFields.tsx`, `docs/chinh-sach-du-lieu-NHAP.md`, `000800` | Bảo vệ pháp lý khi thu SĐT/tên trẻ em tại VN + 1 tài khoản gia đình quản lý nhiều hồ sơ con. *(Lưu ý: KHÔNG dùng email giả `.invalid` cho nhân sự!)* |
| **4** | **Bộ nhập & kiểm tra CSV câu hỏi** | `src/questions/csv.ts`, `check.ts`, `svg.ts`, `scripts/content-check.mjs` | Giáo viên soạn câu bằng Excel/CSV rồi import hàng loạt kèm kiểm tra SVG & quy tắc `question_reviews` (2 chữ ký). |
| **5** | **Môi trường Docker Supabase Local + 69 test RLS thật** | `supabase/local/compose.yaml`, `tests/db/*.test.mjs` | Cho phép test RLS trên Postgres/PostgREST/GoTrue thật ở máy local trước khi đẩy lên Cloud. |
| **6** | **Cấu hình triển khai VPS thương mại** | `Dockerfile`, `Caddyfile`, `compose.yaml`, `api/server.ts`, `api/sepay.ts` | Sẵn sàng chuyển khỏi GitHub Pages sang VPS + HTTPS riêng khi chạy bán hàng chính thức (SePay HMAC). |

---

## 2. Năm vùng XUNG ĐỘT (Cấm merge mù)

| Vùng | `main` (giữ chuẩn này) | `chaund-N0` (cần điều chỉnh khi lấy) |
| :--- | :--- | :--- |
| **Trang quản trị** | `#admin` (`src/features/admin/`, 5 tab đang sống) | `/crm` (`src/crm/`, chưa nối Supabase thật) → *chỉ lấy tính năng thiếu (Packages/Exam Sets/Courses/CSV) gắn vào `#admin`* |
| **Vai trò & Bảo mật DB** | `private.staff_allowlist`, `private.is_admin()`, `teacher_qa` | `public.my_role()`, `teacher` + `scientist` → *khi tích hợp giữ `private` schema, mở rộng thêm role `scientist` nếu chốt duyệt 2 chữ ký* |
| **Migrations** | `001` + `002` đã chạy trên Cloud | `20261229000100..001100` chỉ chạy local → *viết **1 file cầu nối `003_learning_and_entitlements.sql`*** |
| **Kiến trúc UI & Test** | Modular `features/*` (`<260` dòng), ESLint 3 tầng, Vitest, Playwright | `ExamView`/`LabsView` nguyên khối, `node:test` → *bỏ phần đè `ExamView`/`LabsView`, giữ modular `features/`* |
| **Routing** | SPA đơn + `#admin` (tương thích GitHub Pages) | 6 file HTML (`course.html`, `learn.html`, `crm.html`...) → *giữ SPA hash/route tương thích Pages trước, chuyển multi-route khi lên VPS* |

---

## 3. Kế hoạch tích hợp 3 PR sạch (Không đè chân nhau)

- **PR `INT-1` — Database Bridge & Local Docker Harness**
  - **Thư mục độc quyền:** `supabase/migrations/003_learning_and_entitlements.sql`, `supabase/local/`, `tests/db/`
  - **Nội dung:** Hợp nhất `courses`, `certifications/exam_levels/exam_sets`, `packages/package_levels/entitlements`, `question_reviews`, `skill_nodes.prerequisite_ids` + FSRS cols trên nền `002` (giữ `private` schema & `site_settings`).
- **PR `INT-2` — Courses UI + Privacy Compliance + CSV Importer**
  - **Thư mục độc quyền:** `src/features/courses/`, `src/components/PrivacyModal.tsx`, `src/components/ConsentFields.tsx`, `src/questions/`, `docs/chinh-sach-du-lieu-NHAP.md`
  - **Nội dung:** Mang `CoursePlayer` 4 bước + khóa mẫu Mạch điện + modal NĐ 13/2023 + bộ kiểm tra/import CSV gắn vào CMS `#admin`.
- **PR `INT-3` — Household Multi-Child Profiles, Package Unlock & VPS Ready**
  - **Thư mục độc quyền:** `src/features/auth/`, mở rộng `src/features/parent/` & `src/features/admin/`, `Dockerfile`, `Caddyfile`, `compose.yaml`, `api/server.ts`.
  - **Nội dung:** Tài khoản gia đình nhiều con (giữ email thật cho nhân sự), giao diện quản lý Gói học / Cấp quyền tay / Mở bộ đề, và bộ Docker VPS.

## 4. Câu hỏi cần Sếp chốt trước khi mở `INT-1`
1. **Gói `249K` Khối 4–5** mở khóa chính xác **`VANDA + IKSC`** (theo `main`) hay **`VANDA + HKISO`** (đang thấy trong `chaund-N0`)?
2. **Duyệt nội dung câu hỏi:** dùng **2 cấp (`teacher_qa` → `admin`)** như `main` hay thêm cấp **`scientist`** ở giữa (**3 cấp: `teacher` → `scientist` → `admin`**)?
