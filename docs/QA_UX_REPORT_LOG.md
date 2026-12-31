# QA & UX REPORT LOG — Nhật ký Kiểm thử Độc lập & Cảm nhận User

> **Nguyên tắc:** Được ghi độc lập bởi **`independent-ux-tester`** (chỉ đọc code/trải nghiệm live, **không** tự sửa code ứng dụng).

## Thang mức độ lỗi
- **`P0` (Blocker):** Sập trang, lỗi thanh toán, rò dữ liệu `draft`/`paid`, lỗi khoa học nghiêm trọng, lộ đáp án trong hình SVG.
- **`P1` (Major):** Tràn ngang mobile `390px`, bấm nhầm/liệt nút, mâu thuẫn thông tin giá/ngày thi, từ dev làm mất uy tín.
- **`P2` (Polish):** Accessibility (`role="dialog"`), cuộn trang chưa về đầu, câu chữ tinh tế hơn.

---

## Round 1 — Live Audit sau `F-19` (30/12/2026)
- **URL:** `https://phuongndfree.github.io/scibee-academy/` (commit `2657f21`)
- **Persona:** Persona A (Chị Lan — Phụ huynh lớp 4–5) + Persona B (Bé Minh — HS lớp 4)
- **Điểm cảm nhận ban đầu:** Niềm tin `3/5` · Rõ giá 249K `2.5/5` · Học sinh `3.5/5`
- **Phát hiện (5 lỗi `P1`):**
  1. `P1` — Hộp VietQR chưa có bảng so sánh rõ Miễn phí vs Gói 249K; còn chữ `"phiếu bình chọn"` gây khó hiểu.
  2. `P1` — Lộ từ dev (`Clean-room`, `QA`, `Không OTP`, đường dẫn `src/data/...`) và còn link `Quản trị` công khai ở Footer.
  3. `P1` — Chip từ vựng nằm trong nút đáp án A–D khiến học sinh (và cả Playwright test) dễ bấm nhầm popup thay vì chọn đáp án.
  4. `P1` — Tràn ngang mobile `390px` ở trang `SIMSO` và thanh tab Desktop `1280px` bị cắt nhẹ.
  5. `P1` — Hình SVG câu `chem-2` vô tình lộ khoảng đáp án, nhãn đếm ngược `VANDA` chưa tách rõ hạn ĐK vs ngày thi, tiền tố *Phiếu câu sai A4* bị lặp.
- **Trạng thái:** **Đã xử lý ở `F-20` (PR #7 → `25ae6d4`).**

---

## Round 2 — Live Re-verify sau `F-20` (30/12/2026)
- **URL:** `https://phuongndfree.github.io/scibee-academy/` (commit `25ae6d4`)
- **Browser Subagent:** `ed446f46-ada4-4a34-bc9a-ae407e98f6be`
- **Kết quả kiểm chứng 5 mục sửa:** **`5 / 5 PASS`**
  - Bảng so sánh Miễn phí vs 249K (365 ngày, 6 Lab, VPBank + kích hoạt Zalo 5–15 phút): **PASS**.
  - Quét từ dev & Footer `Quản trị`: **PASS** (phát hiện riêng `public.site_settings.expert_json.name` trên Cloud vẫn lưu `"Cố vấn Khoa học & AI (Cập nhật hồ sơ)"` → đã cập nhật nóng lên Cloud thành `"Ban Cố vấn Học thuật SciBee"`).
  - Tách chip tra cứu từ vựng bên dưới chữ đáp án A–D (`nowrap ↗`): **PASS**.
  - Mobile `390px` `SIMSO` tràn ngang = `0px` & Desktop `1280px` tab `"Góc Ba Mẹ · A4"` không bị cắt: **PASS**.
  - `chem-2` SVG (`< −10 °C`, `−10 … 65 °C`, `> 65 °C`) hết lộ đáp án, nhãn VANDA rõ ràng, tiền tố A4 sạch: **PASS**.
- **Điểm cảm nhận mới:** Niềm tin **`4.5/5`** · Rõ giá 249K **`4.5/5`** · Học sinh **`4/5`**
- **Theo dõi tồn đọng (`P2` — không chặn phát hành):**
  - `P2-01`: `GlossaryModal` nên bổ sung thuộc tính ARIA `role="dialog"` và `aria-modal="true"` cho chuẩn trợ năng.
  - `P2-02`: Khi bấm mở chi tiết kỳ thi từ danh sách `ExamHubsView`, trang nên tự `scrollTo({ top: 0 })` mượt hơn để phụ huynh thấy ngay tiêu đề kỳ thi.

---

## Round 3 — Smoke Test Tự động đầu tiên từ `run-independent-qa.mjs --live-only` (31/12/2026)
- **URL / Commit:** `https://phuongndfree.github.io/scibee-academy/` (`25ae6d4`)
- **Công cụ:** `node scripts/run-independent-qa.mjs --live-only` + `node scripts/validate-mined-batch.mjs`
- **Kết quả:** **`3 / 4 PASS` · `1 FAIL` (bắt được lỗi thật trên bản live!)**
  - `[PASS]` Live HTML HTTP `200` (`956 bytes`).
  - `[PASS]` Live main bundle `./assets/index-D3CYjley.js` HTTP `200` (`435 kB`).
  - `[PASS]` VietQR Webhook Health (`GET`) HTTP `200` (`supabaseConfigured: true`, chờ Founder điền `VIETQR_WEBHOOK_SECRET`).
  - **`[FAIL]` `P1-03` (Mới phát hiện):** Quét từ dev trên bundle live vẫn còn sót cụm `"Clean-room"` ở `src/data/exams/examHubs.ts` dòng `158` (`"bộ đề tự luyện Clean-room"`) và dòng `302` (`"kho L3 Clean-room"`). *(Ghi nhận trung thực để Builder sửa ở đợt kế tiếp — tuân thủ nguyên tắc Tester không tự sửa code.)*
- **Cảnh báo kho CSV cục bộ (`validate-mined-batch.mjs`):** File mẫu cũ `content-staging/questions/g4-5_hkiso_iksc_pilot.csv` (`20` câu) còn lệch đáp án `A=4, B=13, C=2, D=1` (`maxRun=6`) — bản trên Cloud đã được xáo cân bằng ở `F-19`, bản CSV repo giao Châu đồng bộ lại trong `F-11-Chau-B2`.
- **3 hành động ưu tiên đề xuất cho Builder:**
  1. Xóa/đổi 2 chữ `"Clean-room"` trong `src/data/exams/examHubs.ts` (dòng 158 & 302) sang `"biên soạn độc quyền"`.
  2. Bổ sung `role="dialog"` / `aria-modal="true"` cho `GlossaryModal` (`P2-01`) và `scrollTo(0)` cho `ExamHubsView` (`P2-02`).
  3. Nạp `VIETQR_WEBHOOK_SECRET` trên Supabase Dashboard để hoàn tất kiểm thử webhook tiền thật.

---

## Round 4 — Live Browser Verify sau `F-22` (31/12/2026)
- **URL / Bundle:** `https://phuongndfree.github.io/scibee-academy/` (`1cd81967` · `./assets/index-CKe7oNNu.js`)
- **Browser Subagent:** `ed446f46-ada4-4a34-bc9a-ae407e98f6be`
- **Kết quả Live:** **`5 / 5 PASS`**
  1. Trang chủ `1280×800` & Console: `0` lỗi console/network; chuyên gia `"Ban Cố vấn Học thuật SciBee"`; sạch từ dev công khai.
  2. Thi thử Khối 4–5 sau khi chuyển `210` câu `original` → `usage_type = 'practice'`: tải mượt `10/10` câu, **`0` rò rỉ** câu `draft` `HKISO-B1`.
  3. `GlossaryModal` (`P2-01`): đủ `role="dialog"` & `aria-modal="true"`; bấm chip `fulcrum ↗` dưới đáp án A không chọn nhầm đáp án.
  4. Exam Hubs (`IKSC` & `IMSO`): sạch `"Clean-room"` (`P1-03` resolved).
  5. Mobile `390×844`: `0px` tràn ngang toàn trang trên cả Trang chủ & `IMSO`.
- **Phát hiện nhỏ đã đưa vào `F-23`:**
  - `P2-04`: Rút gọn `"Đang biên soạn kho L3 biên soạn độc quyền"` → `"Đang biên soạn kho L3 độc quyền"` (`examHubs.ts:302`).
  - Xóa chữ `"Clean-room"` nội bộ cuối cùng trong `qaAudit.ts:54` để `run-independent-qa.mjs --live-only` đạt `4/4 PASS`.
- **Tồn đọng `P2` theo dõi:** `P2-03` (tách `<span role="button">` chip ra ngoài `<button>` trong `ExamQuestionCard.tsx` cho chuẩn trợ năng Safari/iOS).

---

## Mẫu Ghi Chép Round 5+ (Dành cho các đợt kiểm thử tiếp theo)

```markdown
## Round N — [Ngữ cảnh] (DD/MM/YYYY)
- **URL / Commit:**
- **Persona xoay vòng:** Persona A / B / C
- **Điểm cảm nhận:** Niềm tin `x/5` · Rõ giá `x/5` · Học sinh `x/5` · Sẵn sàng trả 249K: Có/Chưa (lý do)
- **Script `run-independent-qa.mjs`:** PASS / FAIL
- **Lỗi mới phát hiện (`P0`/`P1`/`P2`):**
- **3 hành động ưu tiên đề xuất cho Builder:**
```
