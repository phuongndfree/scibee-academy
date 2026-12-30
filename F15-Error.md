# F-15 — Lỗi phát hiện khi kiểm tra lại (chờ PhuongND quyết định)

- **Ngày kiểm tra:** 30/12/2026
- **Đối tượng:** `F-15` (`d759a39`), kèm `F-11-Chau-B2` (`e8c5c14`, nhánh này chưa push) ở Phần C
- **So với:** `origin/main` tại `82251ef`
- **Trạng thái:** CHƯA sửa lỗi nào. **Chưa nên merge F-15 và chưa nên chạy migration `005` lên Cloud.**

## Kết quả kiểm thử

| Kiểm thử | Kết quả |
| :--- | :--- |
| `npm run verify` (F-15) | Xanh, Vitest `76/76` |
| `node --test "tests/db/*.test.mjs"` (F-15) | Xanh, `33/33` |
| Playwright `smoke.spec.ts` (F-15) | Xanh, `10/10` |
| Playwright `family.local.spec.ts` với database local thật | **FAIL** (lần báo cáo trước ghi là skip) |
| Vitest F-11-Chau-B2 sau khi gộp thử `main` mới | **FAIL** `1/84` (trùng thuật ngữ) |

Phần đạt: mã đơn 8 chữ số ngẫu nhiên, tự thử lại khi trùng, lưu đơn lỗi thì không hiện QR.

## A. Lỗi chặn merge F-15

### A1. `course_results` không ghi được dòng nào
- `course_results.course_id` có khóa ngoại tới `public.courses(id)` (`003_learning_and_entitlements.sql:133`), nhưng các khóa học nằm trong file JSON và repo không có chỗ nào nạp chúng vào `public.courses`.
- Thử thật (đăng nhập, chọn con, trả lời 1 câu): lỗi `23503 course_results_course_id_fkey`, bảng có `0` dòng. Lỗi chỉ ra `console.warn`; màn hình vẫn ghi "Đang đồng bộ tiến độ theo hồ sơ con".
- `tests/db/courses.test.mjs` không bắt được vì tự tạo khóa `electric-circuits` trước khi ghi.
- Chưa kiểm tra được Cloud: cần Phương xem `public.courses` trên Cloud đã có các khóa này chưa.

### A2. `e2e/family.local.spec.ts` hỏng vì đổi mã đơn
- Dòng 66, 67 và 72 vẫn tìm đơn `SCIBEE <6 số cuối SĐT>`. Đây là test duy nhất chạy luồng đăng nhập → mua → mở gói.

### A3. Xung đột với `main` mới và migration `005` đã thiếu
- Xung đột code/test: `src/features/exam/ExamView.tsx`, `src/lib/storage.ts`, `src/domain/courses/types.ts`, `e2e/smoke.spec.ts`; kèm 4 file `docs/` (`EXPERIMENTS`, `FEATURE_REGISTRY`, `HANDOFF`, `PROGRESS_TRACKER`).
- `main` đã có thêm lab `separation` và `water_cycle`. `005` chỉ thêm `lever` và `eclipse`, nên phát hành khóa dùng hai lab kia sẽ báo `invalid_lab`.

## B. Lỗi chức năng ở "Bộ đề đã mua"

- **B1. Sai luật điểm:** `startExamSet()` chấm mọi kỳ thi khác VANDA theo IKSC. Đề HKISO hiện `+3/−0,75`; `main` mới quy định HKISO `+2/−1`, PIMSO `+4/−1`.
- **B2. Mất bài khi tải lại trang:** bộ đề đã mua không được lưu nháp, nhưng màn hình vẫn ghi "đã tự động lưu".
- **B3. Phiếu câu sai trống:** `ParentCornerView` chỉ tra câu trong kho câu công khai, không có câu trả phí.
- **B4. Lịch sử sai tên đề:** `ParentHistoryTab` hiện mọi bộ đề đã mua là "30 câu" (đề thử chỉ có 2 câu).

## C. F-11-Chau-B2 (nhánh riêng, chưa push)

- **C1. Trùng 12 thuật ngữ với `main` mới (chặn CI):** carnivore, omnivore, habitat, constellation, capillary, tectonic plate, metamorphic rock, ozone layer, galaxy, asteroid, comet, satellite.
- **C2. Hai câu gần trùng câu của Phương:** `BIO-P67-B2-04` ~ `BIO-B2-13` (mao mạch); `EAR-P67-B2-02` ~ `EAR-B3-03` (đá cẩm thạch).
- **C3. Đáp án lặp đều A-B-C-D** ở cả 80 câu; `get_exam_set` xếp câu theo mã nên học sinh dễ đoán. Ba file `g4-5_phys_chem_b1`, `g4-5_bio_gsa_b2`, `g4-5_earth_space_b3` trên `main` cũng bị.
- **C4. Thiếu `goi_y_3`** ở cả 80 câu (quy trình Clean-room yêu cầu 3 gợi ý).
- **C5. Lỗi khoa học:** `EAR-P67-B2-04` ghi tầng ozone "nằm trên khí quyển" (đúng: trong tầng bình lưu); `SPA-P67-B2-06` ghi "vệ tinh thời tiết GPS" (GPS là vệ tinh định vị).
- **C6. Dịch lệch:** `CHE-P23-B2-01` (juice → nước cam), `PHY-P23-B2-03` (shadow → bóng tối), `BIO-P67-B2-02` đáp án A.
- **C7. Một số câu L3 quá dễ:** đáp án nhiễu vô lý (`EAR-P67-B2-05`, `EAR-P67-B2-07`) hoặc chỉ cần một phép cộng (`CHE-P67-B2-08`).
- Chưa seed `draft` lên Cloud (máy của Châu không có khóa truy cập).

## D. Cần PhuongND quyết định

1. **Sửa A1 theo hướng nào?**
   - (a) Nạp các khóa JSON vào `public.courses` bằng migration — **Châu đề xuất**: giữ được ràng buộc dữ liệu.
   - (b) Bỏ khóa ngoại `course_id` — nhanh hơn, nhưng dễ sinh dữ liệu rác và trái quy tắc zero-DROP.
2. **Migration `005`:** bổ sung `separation`, `water_cycle` ngay trong `005` (nếu chưa chạy lên Cloud) hay tách `006`?
3. **12 thuật ngữ trùng:** giữ bản của Phương trên `main` và Châu thay từ khác, đúng không?
4. **Đáp án A-B-C-D:** xáo lại trong CSV, hay xáo thứ tự khi hiển thị? Ai sửa 3 file Khối 4–5?
5. **Ai sửa F-15:** Châu sửa tiếp trên nhánh này, hay Phương nhận?
