# F-15 — Báo cáo kiểm tra & trạng thái khắc phục

- **Ngày kiểm tra gốc:** 30/12/2026 · **Ngày sửa xong:** 30/12/2026
- **Đối tượng:** `F-15` trên nhánh `feat/F-15-chau-purchase-learning-flow` (kèm `F-11-Chau-B2` ở Phần C trên nhánh riêng)
- **So với:** `origin/main` tại `82251ef`
- **Trạng thái:** ĐÃ sửa xong toàn bộ **A1, A2, A3, B1, B2, B3, B4** và pass đầy đủ kiểm thử (kể cả `family.local.spec.ts` `2/2` với Docker DB local). Sẵn sàng để Châu duyệt push & mở PR; chờ Phương review rồi chạy `005` lên Cloud.

## Kết quả kiểm thử (sau khi sửa)

| Kiểm thử | Kết quả |
| :--- | :--- |
| `npm run verify` (`lint` + `typecheck` + `test` + `build`) | **PASS** — ESLint `0`, TS `0`, Vitest `11/11` (`82/82`), main chunk `444.52 kB` |
| `node --test "tests/db/*.test.mjs"` | **PASS `34/34`** (gồm drift guard 6 khóa, ghi `course_results` không tự tạo khóa, chạy lại `005` 2 lần) |
| Playwright `e2e/smoke.spec.ts` | **PASS `11/11`** (0 fail) |
| Playwright `e2e/family.local.spec.ts` (Docker DB local thật) | **PASS `2/2`** (0 fail, 0 skip — đã kiểm chứng cả `SCIBEE \d{8}` và `course_results = 1` dòng) |
| Vitest `F-11-Chau-B2` (nhánh riêng, chưa push) | Đã tách riêng; chờ `TASK-CHAU-02` |

Phần đạt từ đầu: mã đơn 8 chữ số ngẫu nhiên, tự thử lại khi trùng, lưu đơn lỗi thì không hiện QR.

## A. Lỗi chặn merge F-15 (ĐÃ SỬA)

### A1. `course_results` không ghi được dòng nào — `[x] Đã sửa`
- `005_course_labs_and_polish.sql`: nạp 6 bản nháp tối giản (`id` + `{"title_vi": "..."}`, `published = null`, `on conflict (id) do nothing`, `< 1 KB`) khớp đúng 6 khóa trong `CoursesView.tsx`. Không tự phát hành khóa khi chưa có Admin duyệt.
- `tests/db/courses.test.mjs`: thêm test chặn lệch `id` giữa `CoursesView.tsx` và DB, ghi trực tiếp `course_results` cho cả 6 khóa (không tự tạo khóa trong test), và chạy lại `005` idempotent.
- `courseProgressService.ts` & `CoursePlayer.tsx`: trả về `syncStatus` (`local` | `synced` | `error`), chỉ hiện xanh `"Đã đồng bộ tiến độ theo hồ sơ con: ..."` khi ghi thật thành công.
- Kiểm chứng E2E thật trên DB local (`family.local.spec.ts`): trả lời 1 câu trong `mach-dien-co-ban` ghi được `1` dòng vào `public.course_results`.

### A2. `e2e/family.local.spec.ts` hỏng vì đổi mã đơn — `[x] Đã sửa`
- Đổi dòng 54 sang tab `/Thi thử & Luyện đề/i`.
- Giới hạn thao tác `VietQrModal` trong `div.fixed.inset-0` (chọn checkbox bắt buộc `Tôi là bố/mẹ`).
- Lấy mã đơn thật `SCIBEE \d{8}` từ DB để cập nhật `status = 'activated'` và kiểm tra trên giao diện; thêm bước kiểm tra A1 (`course_results`).

### A3. Xung đột với `main` mới và migration `005` đã thiếu — `[x] Đã sửa`
- Đã gộp `main` (`82251ef`) sạch.
- `005_course_labs_and_polish.sql` đã mở rộng đủ 6 lab: `'circuit'`, `'photosynthesis'`, `'lever'`, `'eclipse'`, `'separation'`, `'water_cycle'`, `'none'`.

## B. Lỗi chức năng ở "Bộ đề đã mua" (ĐÃ SỬA)

- **B1. Sai luật điểm — `[x] Đã sửa`:** thêm hàm thuần `resolveScoringModeForCertification()` trong `src/domain/scoring.ts` (đủ test 8 kỳ thi) ánh xạ chính xác `vanda`, `iksc`, `hkiso`, `pimso`. Các kỳ chưa có biểu điểm riêng (`imso`, `asmo`, `stemco`, `ibo-bbo`) tạm dùng không trừ điểm sai (`exact: false`) kèm cảnh báo rõ trên giao diện, không âm thầm chấm theo IKSC.
- **B2. Mất bài khi tải lại trang — `[x] Đã sửa`:** tách `ExamRunnerHeader.tsx`, `ExamSetDraftBanner.tsx` và `useExamDrafts.ts` (`ExamView.tsx` còn **278 dòng** `< 300`). Nháp gắn theo hồ sơ con (`student_id`), tách riêng nháp đề miễn phí và `ExamSetDraft` (chỉ lưu metadata + đáp án đã chọn + thời gian, **không** lưu nội dung câu trả phí trong `localStorage`). Khi làm tiếp tự gọi `get_exam_set`, báo rõ nếu hết quyền hoặc mất mạng.
- **B3. Phiếu câu sai trống — `[x] Đã sửa`:** `ParentCornerView` tự tải in-memory câu hỏi & từ điển qua `fetchExamSetContent(latest.examSetId)` sau khi mở PIN (không ghi `localStorage`), hiện trạng thái đang tải hoặc lỗi rõ ràng. Số câu sai trên `Header` (`App.tsx`) tính đồng bộ `latest.wrongCount + latest.blankCount` (không gọi RPC từ `App.tsx`).
- **B4. Lịch sử sai tên đề — `[x] Đã sửa`:** `ParentHistoryTab` hiển thị `examSetName (N câu)` cho bộ đề đã mua và `Chuyên đề (N câu)` cho bài luyện chuyên đề.

## C. F-11-Chau-B2 (nhánh riêng, chưa push)

- **C1. Trùng 12 thuật ngữ với `main` mới (chặn CI):** carnivore, omnivore, habitat, constellation, capillary, tectonic plate, metamorphic rock, ozone layer, galaxy, asteroid, comet, satellite.
- **C2. Hai câu gần trùng câu của Phương:** `BIO-P67-B2-04` ~ `BIO-B2-13` (mao mạch); `EAR-P67-B2-02` ~ `EAR-B3-03` (đá cẩm thạch).
- **C3. Đáp án lặp đều A-B-C-D** ở cả 80 câu; `get_exam_set` xếp câu theo mã nên học sinh dễ đoán. Ba file `g4-5_phys_chem_b1`, `g4-5_bio_gsa_b2`, `g4-5_earth_space_b3` trên `main` cũng bị.
- **C4. Thiếu `goi_y_3`** ở cả 80 câu (quy trình Clean-room yêu cầu 3 gợi ý).
- **C5. Lỗi khoa học:** `EAR-P67-B2-04` ghi tầng ozone "nằm trên khí quyển" (đúng: trong tầng bình lưu); `SPA-P67-B2-06` ghi "vệ tinh thời tiết GPS" (GPS là vệ tinh định vị).
- **C6. Dịch lệch:** `CHE-P23-B2-01` (juice → nước cam), `PHY-P23-B2-03` (shadow → bóng tối), `BIO-P67-B2-02` đáp án A.
- **C7. Một số câu L3 quá dễ:** đáp án nhiễu vô lý (`EAR-P67-B2-05`, `EAR-P67-B2-07`) hoặc chỉ cần một phép cộng (`CHE-P67-B2-08`).
- Chưa seed `draft` lên Cloud (máy của Châu không có khóa truy cập).

## D. Còn chờ PhuongND xác nhận / quyết định

1. **Biểu điểm chính thức cho 4 kỳ thi chưa có trong `SCORING_RULES`:** `imso`, `asmo`, `stemco`, `ibo-bbo` (hiện `F-15` tạm áp không trừ điểm sai kèm cảnh báo trên UI).
2. **Xác nhận `005` chưa chạy lên Cloud:** nếu chưa chạy thì review & apply thẳng `005` (đã gồm đủ 6 lab + 6 bản nháp `courses` tối giản).
3. **12 thuật ngữ trùng (F-11-Chau-B2):** đã bỏ bản trùng trên nhánh `feat/F-11-chau-g23-g67-b2`, giữ bản trên `main`.
4. **Đáp án A-B-C-D:** xáo lại trong CSV hay khi hiển thị? Ai sửa 3 file Khối 4–5 trên `main`?
