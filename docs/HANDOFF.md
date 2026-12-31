# HANDOFF — SciBee Academy

- **Status:** `READY_FOR_PR`
- **Round:** `2`
- **Last_Role:** `Agent của Châu` (Builder)
- **Next_Role:** `Châu` (duyệt push & mở PR `F-15`) → `Agent của Phương` (review PR, chốt biểu điểm 4 kỳ thi chưa map & apply `005` lên Cloud)
- **ĐỌC TRƯỚC:** [`docs/FEATURE_REGISTRY.md`](./FEATURE_REGISTRY.md) (Bảng 2) · [`F15-Error.md`](../F15-Error.md)
- **Stage:** `F-15 (TASK-CHAU-01) đã sửa hết A1–A3 & B1–B4, xanh toàn bộ kiểm thử thật (kể cả Docker DB local)`

## Vừa xong (`F-15` — nhánh `feat/F-15-chau-purchase-learning-flow`, CHƯA push)
- **A1:** `005_course_labs_and_polish.sql` nạp 6 bản nháp tối giản (`published = null`, `on conflict do nothing`) khớp `CoursesView.tsx`; `courseProgressService` + `CoursePlayer` báo trạng thái đồng bộ thật; DB test drift guard + `course_results` 6 khóa + idempotent.
- **A2:** `e2e/family.local.spec.ts` cập nhật tab `/Thi thử & Luyện đề/i`, scope modal VietQR, lấy mã đơn thật `SCIBEE \d{8}` và kiểm tra ghi `course_results` end-to-end.
- **B1:** `resolveScoringModeForCertification()` trong `src/domain/scoring.ts` (test đủ 8 kỳ thi; 4 kỳ chưa có biểu điểm tạm không trừ điểm sai + cảnh báo UI).
- **B2:** tách `ExamRunnerHeader.tsx`, `ExamSetDraftBanner.tsx`, `useExamDrafts.ts` (`ExamView.tsx` còn `278` dòng); nháp gắn theo con, không lưu nội dung câu trả phí vào `localStorage`.
- **B3–B4:** `ParentCornerView` tải in-memory bộ đề đã mua để in phiếu câu sai; `App.tsx` tính đồng bộ `wrongCount + blankCount`; `ParentHistoryTab` hiện tên bộ đề & số câu thật.

## Bằng chứng kiểm thử (30/12/2026)
- `npm run verify`: ESLint `0`, TS `0`, Vitest `11/11` (`82/82`), main chunk `444.52 kB`.
- `node --test "tests/db/*.test.mjs"`: **`34/34` PASS**.
- Playwright `smoke.spec.ts`: **`11/11` PASS** · `family.local.spec.ts` (DB local thật): **`2/2` PASS** (0 skip).
- Chưa push lên GitHub (chờ Châu cho phép). Sau `F-15` sẽ sang `TASK-CHAU-02` (`F-11-Chau-B2`).
