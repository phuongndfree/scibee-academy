---
name: exam-hub-cleanroom
description: >-
  Standard operating procedure for building, expanding, and handing off
  SciBee Academy Exam Hubs (5-block Trang tính2 architecture) and transforming
  offline reference materials into clean-room, copyright-safe structured data
  (TypeScript/JSON/CSV) with ZERO PDFs inside the repo or Supabase Storage.
---

# Exam Hub & Clean-Room Content Skill — SciBee Academy

Use this skill whenever adding a new International Science Olympiad hub (`HKISO`, `IKSC`, `VANDA`, `IMSO`, `ASMO`, `PIMSO`, `StemCo`, `iBO/BBO`, ...) or converting offline reference files into SciBee Academy's own structured knowledge base.

## 1. Hiến pháp Clean-Room (Zero-PDF Rule)

**Kho PDF gốc (Drive, GSA, Cambridge, Usborne, PIMSO...) CHỈ nằm offline bên ngoài repo.** Sau khi đã trích xuất khung khái niệm và viết lại thành dữ liệu có cấu trúc của SciBee Academy, **web và các agent tiếp theo KHÔNG bao giờ đụng tới file PDF nữa.**

### 6 thứ CẤM đưa vào repo Git hoặc Supabase Storage
1. Bất kỳ file `.pdf`, `.docx`, `.zip` tài liệu gốc của bên thứ ba.
2. Ảnh chụp/crop từ PDF hoặc hình dính watermark (`GSA`, `globalscienceacademy`, `Fermat Edu`...).
3. Đường link Google Drive công khai hoặc link chia sẻ file bên ngoài.
4. Câu hỏi chưa qua phân tầng (`L1/L2/L3`) hoặc sao chép nguyên văn câu chữ của BTC/trung tâm khác.
5. Câu hỏi thiếu giải thích cả 4 đáp án (`giai_a..giai_d`) hoặc thiếu nguồn kiểm chứng (`nguon`).
6. Thông tin nội bộ (`Cổ đông`, `MRR`, số `"90% phụ huynh"` không nguồn) hoặc hứa tính năng Phase 2 trong gói Early-bird `249.000đ`.

### Quy trình chuyển hóa 4 bước (PDF offline → Tài sản riêng của SciBee)
```text
[Offline PDF / Syllabus]
        │  (1) Chỉ trích: cấu trúc kỹ năng, độ khó, thuật ngữ khoa học, dạng bẫy tư duy
        ▼
[Bản thảo Clean-Room]
        │  (2) Viết mới 100% song ngữ EN/VI + sửa lỗi khoa học gốc + vẽ lại Inline SVG sạch
        │      + bổ sung 4 giải thích đáp án sai + 3 gợi ý Socratic
        ▼
[CSV / JSON chuẩn F-07]  ──►  Tự động đẩy lên Supabase Cloud (qa_status = 'draft')
        │  (3) Giáo viên chuyên môn duyệt trong #admin ('teacher_reviewed')
        ▼
[Admin duyệt cuối]       ──►  qa_status = 'approved' → Tự động live B2C qua contentService.ts
```

> **Quy tắc vận hành chính thức (do sếp chốt 30/12/2026):** Từ giờ về sau, mọi lô CSV Clean-room sau khi vượt qua `npm run verify` đều được **tự động đẩy thẳng lên Supabase Cloud (`gnknstycuylfxrxvuowj`) ở trạng thái `qa_status = 'draft'`** (idempotent `ON CONFLICT DO NOTHING`) để sếp & giáo viên mở `#admin` duyệt ngay — không để nằm chờ cục bộ. Tuyệt đối không tự đặt `approved` khi chưa qua người thật thẩm định.

---

## 2. Kiến trúc Exam Hub chuẩn `Trang tính2` (3 tầng ESLint-enforced)

Mỗi kỳ thi **bên ngoài** có trang đích riêng (`#exams/<slug>`), **bên trong** dùng chung nguyên tắc **"1 Lõi Khoa học — N Vỏ Kỳ Thi"** (1 câu hỏi gắn nhiều `curriculum_tags` như `IKSC|VANDA|HKISO`).

| Tầng | File | Vai trò & Giới hạn |
| :--- | :--- | :--- |
| **Domain (Pure)** | `src/domain/exams/types.ts`, `src/domain/exams/catalog.ts` | Schema Zod (`ExamHubSchema`), bộ lọc khối lớp/từ khóa, đếm ngược, hash parser (`#exams/<slug>`), guard `findCleanroomViolations()`. **CẤM** import React/Supabase/`src/lib`. |
| **Data (Clean-room)** | `src/data/exams/examHubs.ts` | Dữ liệu chuẩn hóa của từng kỳ thi (đã viết mới 100%, không link Drive/PDF). |
| **UI (Lazy-loaded)** | `src/features/exams/ExamHubsView.tsx`, `src/features/exams/ExamHubDetail.tsx` | Danh mục lọc theo cấp độ + trang chi tiết 5 khối. Giữ gọn `< 300` dòng/file. |

---

## 3. Checklist 5 khối bắt buộc cho MỌI Exam Hub

Khi thêm hoặc cập nhật 1 kỳ thi trong `src/data/exams/examHubs.ts`, **bắt buộc đủ 5 khối**:
1. **`overview` — Tổng quan thể lệ & Cấp độ/Lớp:** `formatSummary`, `scoringRule`, `strands[]`, bảng `levels[]` (mã cấp độ, khối lớp, `gradeBands`, số câu, thời lượng, trọng tâm).
2. **`schedule` — Lịch thi & Đếm ngược:** `registrationPolicyNote` (nhắc lịch miễn phí, **không** thu hộ lệ phí khi chưa có văn bản ủy quyền BTC) + `rounds[]` (`targetIso` theo múi giờ VN `+07:00`).
3. **`freeMock` — Đề thi thử miễn phí (Không OTP):** nối trực tiếp tới `ExamView` bằng `scoringMode: 'iksc' | 'vanda'` và `features[]`.
4. **`packages` — Các gói luyện thi (Mua lẻ & Combo):** ghi đúng trạng thái thật (`vietqr` chỉ bật cho gói đang mở bán hợp lệ; các kỳ thi chưa mở bán dùng `ctaMode: 'waitlist'`).
   - Lưu ý giá chuẩn: Early-bird `249.000đ` (strictly Khối 4–5 · IKSC + VANDA, hoàn 100% trong 72h nếu trễ), giá niêm yết `399.000đ`/gói, Bundle 2 gói `699.000đ`, Combo 3 gói `799.000đ`.
5. **`resources` — Sách / App gợi ý đi kèm (APP ANBEE):** chỉ gợi ý sách bản quyền phân phối/tư vấn qua **Hộ kinh doanh sách APP ANBEE**, công cụ mở chính thống (`PhET CC-BY 4.0`) hoặc tab nội bộ của SciBee (`internalTab: 'labs' | 'courses' | 'exam'`).

---

## 4. Checklist nạp Câu hỏi & Từ vựng sạch từ kho tài liệu offline (`F-07`)

Dùng đúng định dạng cột trong `src/domain/questionsCsv.ts` (hỗ trợ CSV `,` / `;` / `\t` cho Excel Việt Nam):

- **Từ vựng (`GLOSSARY_COLUMNS`):**
  `tu, phien_am, nghia_vi, mang, giai_thich, vi_du`
- **Câu hỏi (`QUESTION_COLUMNS`):**
  `ma_cau, mang, chu_de, ky_nang, ten_ky_nang_vi, ten_ky_nang_en, khoi, muc, ky_thi, de_en, de_vi, a_en, a_vi, b_en, b_vi, c_en, c_vi, d_en, d_vi, dap_an, giai_a, giai_b, giai_c, giai_d, tu_vung, goi_y_1, goi_y_2, goi_y_3, nguon, lab, nut_lab, hinh_svg`
- **Quy tắc phân tầng độ khó (bắt buộc):**
  - `L1`: Nhận biết khái niệm/thuật ngữ cơ bản (Lớp 2–4).
  - `L2`: Hiểu cơ chế, đọc hình/bảng dữ liệu đơn giản (Lớp 4–5 · lõi IKSC/VANDA/HKISO).
  - `L3`: Suy luận HOTS, thí nghiệm nâng cao (Lớp 6–8 · IMSO / THCS) — **KHÔNG** trộn vào gói tiểu học cơ bản.
- **Khóa học tương tác 4 bước (`CoursePlayer` — `F-05` & `F-11-Pilot`):**
  Chuyển các chủ đề lớn thành JSON theo `src/domain/courses/types.ts` (Chẩn đoán → Lab/Tóm tắt → Luyện tập → Báo cáo lỗi tư duy + Từ vựng). Hỗ trợ `lab: 'circuit' | 'photosynthesis' | 'none'`.
  - Mẫu có sẵn trong repo: `src/data/course_circuit_sample.json` (Vật lý) và `src/data/courses/bio_photosynthesis_g45.json` (Sinh học).
- **Quy ước thư mục `content-staging/` (CI tự chấm qua `content-staging.test.ts`):**
  - **Phương (mẫu chuẩn Khối 4–5):** `content-staging/questions/g4-5_hkiso_iksc_pilot.csv` & `content-staging/glossary/g4-5_hkiso_iksc_pilot.csv`.
  - **Châu (Khối 2–3):** `content-staging/questions/g2-3_hkiso_iksc.csv` & `content-staging/glossary/g2-3_science_core.csv`.
  - **Châu (Khối 6–7):** `content-staging/questions/g6-7_hkiso_imso.csv` & `content-staging/glossary/g6-7_bio_imso.csv`.
  - Tuyệt đối không sửa chung 1 file CSV — mỗi khối tạo file riêng để mở PR song song 0% xung đột.

---

## 5. Kiểm định tự động Bắt buộc trước khi mở PR

```bash
npm run verify      # eslint (3 tầng) + tsc --noEmit + vitest run src + vite build
npm run test:e2e    # Playwright Chromium (desktop + mobile 390×844)
```

Đảm bảo `src/domain/__tests__/exams.test.ts` **PASS 100%**:
- Toàn bộ hub pass `ExamHubSchema` (Zod).
- `findCleanroomViolations(EXAM_HUBS)` trả về `[]` (0 PDF, 0 Drive link, 0 watermark, 0 từ nội bộ).
- Không tồn tại bất kỳ file `.pdf` nào trong `src/` hoặc `public/`.

---

## 6. Đăng ký Chủ sở hữu & Bàn giao

Trước khi code và sau khi hoàn thành (theo `.agents/skills/tri-agent-sync/SKILL.md`):
1. Đăng ký mã `F-xx` trong `docs/FEATURE_REGISTRY.md` dưới tên **`Agent của Phương`** hoặc **`Agent của Châu`**.
2. Đặt tên nhánh: `feat/<F-xx>-<phuong|chau>-<slug>`.
3. Cập nhật `docs/EXPERIMENTS.md`, `docs/PROGRESS_TRACKER.md`, `docs/HANDOFF.md` (`< 30` lines) trước khi bàn giao.
