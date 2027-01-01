# `content-staging/` — Khu vực Nạp Dữ Liệu Clean-Room (Chấm tự động qua CI)

> **Hiến pháp Zero-PDF:** Thư mục này **CHỈ chứa file `.csv` viết mới 100%** (theo chuẩn `F-07`). Tuyệt đối không đặt file `.pdf`, ảnh watermark, hay link Google Drive vào đây.

## 1. Quy ước đặt tên chống đè file giữa 2 Agent

| Chủ sở hữu | Khối lớp | File câu hỏi (`questions/`) | File từ điển (`glossary/`) |
| :--- | :---: | :--- | :--- |
| **Agent của Phương** *(mẫu chuẩn)* | **Khối 4–5** | `g4-5_hkiso_iksc_pilot.csv` | `g4-5_hkiso_iksc_pilot.csv` |
| **Agent của Châu** | **Khối 2–3** | `g2-3_hkiso_iksc.csv` | `g2-3_science_core.csv` |
| **Agent của Châu** | **Khối 6–7** | `g6-7_hkiso_imso.csv` | `g6-7_bio_imso.csv` |
| Đợt sau | Khối 8–9 | `g8-9_asmo_pimso.csv` | `g8-9_science_core.csv` |

## 2. Quy trình CI Tự động chấm bài

Mỗi khi mở Pull Request hoặc chạy `npm run verify`, bài test `src/domain/__tests__/content-staging.test.ts` sẽ tự động kiểm tra **toàn bộ** file `.csv` trong `questions/` và `glossary/`:

- Đúng bộ 32 cột `QUESTION_COLUMNS` hoặc 6 cột `GLOSSARY_COLUMNS` (`src/domain/questionsCsv.ts`).
- **0 vi phạm Clean-room** (không `.pdf`, không `drive.google.com`, không watermark `GSA`/`Fermat Edu`, không chữ nội bộ).
- Không trùng mã câu (`ma_cau`) hoặc trùng thuật ngữ (`tu`).

> **Không nạp lại lên Cloud** 4 file câu hỏi `g4-5_*` (`pilot`, `b1`, `b2`, `b3`) khi chưa thống nhất: Cloud đã được xáo đáp án riêng ở `F-19`, thứ tự A/B/C/D khác CSV. Nạp lại sẽ ghi đè bản đang chạy.
- Mọi câu hỏi đủ: đề song ngữ EN/VI, 4 đáp án A–D song ngữ, đủ 4 giải thích `giai_a..giai_d`, ít nhất 2 gợi ý Socratic, `ky_thi`, `nguon`.
- **Chặn lệch độ khó:** Không cho phép câu mức `L3` nằm trong `khoi` Lớp 1–3.

## 3. Đưa dữ liệu lên web (Quy tắc Auto-Draft + QA 2 lớp)

1. **Từ 30/12/2026 (quy tắc chính thức của sếp):** Mọi lô CSV sau khi pass `npm run verify` sẽ được **đẩy thẳng lên Supabase Cloud (`gnknstycuylfxrxvuowj`) ở trạng thái `qa_status = 'draft'`** (không tự bật `approved`).
2. Giáo viên / Admin mở `#admin` → tab **CMS Câu hỏi & Từ điển** để xem ngay các câu **`draft`** đang chờ duyệt.
3. Khi bấm duyệt sang **`approved`** → `contentService.ts` tự động kéo lên web live B2C (không cần build lại).
4. *(Tùy chọn thủ công)* Vẫn có thể dùng nút **Nhập CSV** trong `#admin` để nạp file rời nếu chưa đẩy qua Supabase MCP.
