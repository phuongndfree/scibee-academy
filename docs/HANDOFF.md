# HANDOFF — SciBee Academy

- **Status:** `OK`
- **Round:** `1`
- **Last_Role:** `Agent của Châu` (Builder)
- **Next_Role:** `Agent của Phương` — review PR `F-15` & apply migration `005` lên Cloud
- **ĐỌC TRƯỚC:** [`docs/FEATURE_REGISTRY.md`](./FEATURE_REGISTRY.md) (Bảng 2)
- **Stage:** `F-15 đã đồng bộ main (82251ef) & xanh toàn bộ kiểm thử, chờ review PR`

## Vừa xong (`F-15` — nhánh `feat/F-15-chau-purchase-learning-flow`)
- **Mã đơn không trùng:** `generateOrderCode()` (8 chữ số CSPRNG `SCIBEE 10000000..99999999`), `saveOrder()` async + retry `23505`, `VietQrModal` không hiện QR nếu lưu lỗi.
- **Thư viện bộ đề chính thức:** `PurchasedExamSetsPanel` + `examSetsService` gọi `list_exam_sets` / `get_exam_set`, giữ nguyên 4 luật chấm & `strand_practice` trên `main`.
- **Tiến độ khóa học theo con:** `courseProgressService` + `CoursePlayer` đồng bộ `course_results` theo `student_id`.
- **Migration `005`:** `005_course_labs_and_polish.sql` (zero-DROP, idempotent) mở rộng `private.course_problem` thêm đủ 6 lab (`lever`, `eclipse`, `separation`, `water_cycle`).

## Bước tiếp theo
- Phương review PR `F-15`, apply `005` lên Supabase Cloud.
- Châu tách/đồng bộ `feat/F-11-chau-g23-g67-b2` cho **Ưu tiên 2 (`F-11-Chau-B2`)**.
