# HANDOFF — SciBee Academy

- **Status:** `BLOCKED` — xem [`F15-Error.md`](../F15-Error.md)
- **Round:** `1`
- **Last_Role:** `Agent của Châu` (Builder)
- **Next_Role:** `Agent của Phương` — đọc `F15-Error.md` và chốt Phần D; CHƯA merge F-15, CHƯA apply `005`
- **ĐỌC TRƯỚC:** [`docs/FEATURE_REGISTRY.md`](./FEATURE_REGISTRY.md) (Bảng 2)
- **Stage:** `F-15 còn lỗi chặn, chờ Phương quyết định`

## Vừa xong (`F-15` — nhánh `feat/F-15-chau-purchase-learning-flow`)
- **Mã đơn không trùng:** thêm `generateOrderCode()` (8 chữ số CSPRNG `SCIBEE 10000000..99999999`, tương thích regex webhook `\d{4,10}`), `saveOrder()` async + retry `23505` tối đa 3 lần, `VietQrModal` không hiện QR nếu lưu lỗi.
- **Thư viện bộ đề chính thức:** `src/lib/examSetsService.ts` + `src/features/exam/PurchasedExamSetsPanel.tsx` gọi `list_exam_sets` / `get_exam_set`, giữ nguyên đề thi thử miễn phí không cần đăng nhập.
- **Tiến độ khóa học theo con:** `src/lib/courseProgressService.ts` + `CoursePlayer.tsx` đồng bộ `course_results` theo `student_id`.
- **Migration `005`:** `supabase/migrations/005_course_labs_and_polish.sql` (zero-DROP, idempotent) mở rộng `private.course_problem` thêm `'lever'` và `'eclipse'`.

## Bằng chứng kiểm thử
- `npm run verify`: PASS (`0` ESLint, `0` TS, Vitest `11/11` `76/76`, main chunk `437.14 kB`).
- `node --test "tests/db/*.test.mjs"`: PASS **`33/33`** (`005` chạy 2 lần idempotent).
- Playwright smoke E2E: PASS **`10/10`** (`2` `family.local` skip).

## Bước tiếp theo
- Phương chốt Phần D trong `F15-Error.md`; sửa xong mới merge và apply `005`.
- Châu tách nhánh riêng `feat/F-11-chau-g23-g67-b2` từ `main` để làm **Ưu tiên 2 (`F-11-Chau-B2`)**.
