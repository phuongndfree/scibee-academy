# KNOWLEDGE MINING LEDGER — Sổ Theo Dõi Khai Phá Kho Tri Thức SciBee Academy

> **Quy tắc Clean-Room:** File này **CHỈ lưu ID thư mục/tệp Drive hoặc tên miền BTC chính thức** — tuyệt đối KHÔNG lưu URL chia sẻ trực tiếp hoặc đuôi tệp tài liệu gốc. Mọi file thô phải xử lý offline bên ngoài Git.

---

## 1. Tổng quan Độ phủ Kho tri thức (Cập nhật: 31/12/2026)

| Chỉ số | Hiện tại | Mục tiêu | Tỷ lệ đã làm | **% Chưa khai phá** |
| :--- | :---: | :---: | :---: | :---: |
| **Nguồn tài liệu gốc (Sheet `Database`) đã rút trực tiếp** | **`0 / 14`** | `14` nguồn | **`0.0%`** | **`100.0%`** |
| **Câu hỏi live Khối 4–5 (Wave 1, biên soạn Clean-room từ khung)** | **`170`** | `~550` câu | **`30.9%`** | **`69.1%`** |
| **Tổng kho câu hỏi live đa kỳ thi & đa khối lớp** | **`210`** (`g2-3: 20`, `g4-5: 170`, `g6-7: 20`) | `~2.500` câu (8 kỳ thi × 3–4 khối) | **`8.4%`** | **`91.6%`** |
| **Thuật ngữ chuyên ngành (`glossary_terms` trên Cloud)** | **`230`** | `~600` từ | **`38.3%`** | **`61.7%`** |
| **Khóa học tương tác 4 bước (`public.courses`)** | **`6`** (đủ 5 trụ cột) | `12` khóa | **`50.0%`** | **`50.0%`** |

> **Giải thích rõ số liệu:** 210 câu hỏi hiện đang live trên Cloud đều là câu **biên soạn mới Clean-room theo khung chương trình** (`30` nền TS + `20` pilot + `40` G2-3/G6-7 + `120` đợt B1/B2/B3). **Chưa có câu hỏi nào được rút trực tiếp (Batch OCR/Extract) từ 14 nguồn PDF/Drive gốc.**

---

## 2. Danh mục 14 Nguồn Tri Thức (từ Sheet `Database`)

| # | Ưu tiên | Kỳ thi / Nhóm | Loại nguồn | Tham chiếu an toàn (ID / Host) | Ghi chú khai phá | Trạng thái | Đã rút | Đã kiểm định | Nạp Cloud `draft` |
| :-: | :-: | :--- | :--- | :--- | :--- | :-: | :-: | :-: | :-: |
| 1 | **P0** | **HKISO** (*Sắp thi*) | File trực tiếp (2–3 QG) | Drive File ID: `1McbCsGtM01DGJ5lkQFNSu9OKn1kPXrfh` | Rút đầu tiên cho Khối 2–3 | `pending` | 0 | 0 | 0 |
| 2 | **P0** | **HKISO** (*Sắp thi*) | File trực tiếp (2–3 QT) | Drive File ID: `1Mk1nDfFA2vp4mTzmWX5L-m7kVvV83y2z` | Đề quốc tế Khối 2–3 | `pending` | 0 | 0 | 0 |
| 3 | **P0** | **HKISO** (*Sắp thi*) | File trực tiếp (4–5 QG) | Drive File ID: `1V_FV3qAUw-Qfa1dcLRBA19W3WEeK8dFA` | Ưu tiên cao nhất Wave 1 | `pending` | 0 | 0 | 0 |
| 4 | **P0** | **HKISO** (*Sắp thi*) | File trực tiếp (6–7 QG) | Drive File ID: `1m8fqNjQQRnS_J-RrrM55b0BgOeTfEo2T` | Rút cho Khối 6–7 (`L2/L3`) | `pending` | 0 | 0 | 0 |
| 5 | **P0** | **HKISO** (*Sắp thi*) | Thư mục tổng hợp | Drive Folder ID: `1mGHaIn42nxxorjqOVYcsioDskeWWladg` | Kiểm tra trùng với #1–#4 | `pending` | 0 | 0 | 0 |
| 6 | **P1** | **IKSC** | Website BTC chính thức | `kangaroopakistan.org/contests/iksc` | Nguồn Past Papers gốc chuẩn | `pending` | 0 | 0 | 0 |
| 7 | **P1** | **IKSC** | Thư mục tổng hợp | Drive Folder ID: `1_X93P-Hc7cV008Uk3dnXC5WACOQmHis2` | Lọc trùng với nguồn #6 | `pending` | 0 | 0 | 0 |
| 8 | **P2** | **IMSO** | Website BTC (2022–2025) | `imso-official.org/auth/imsoPastproblem` | Chỉ lấy phân môn **Science** | `pending` | 0 | 0 | 0 |
| 9 | **P2** | **IMSO** | Thư mục Drive | Drive Folder ID: `1r5DgZREV-yK-YQFE8lMZOWcOkzLxpwiQ` | **Lẫn Math — bắt buộc lọc bỏ Toán** | `pending` | 0 | 0 | 0 |
| 10 | **P2** | **IMSO** | File (Thầy Đỗ Đức Thành) | Drive File ID: `1IvTpOPTYZ7-nBdgsNJfEoIj4zGSd896G` | Ghi chú cẩn thận đáp án/lời giải | `pending` | 0 | 0 | 0 |
| 11 | **P2** | **IMSO** | File tổng hợp (2011–2021) | Drive File ID: `1O1CfOKv-z3xCcRgq5l4puHEALybOVCAz` | Lọc theo mức `L2/L3` Khối 4–7 | `pending` | 0 | 0 | 0 |
| 12 | **P2** | **ASMO** | Thư mục Drive | Drive Folder ID: `1fLxMnDkc04Rl89NZOIDaHUF7u-VBtMyr` | Chỉ lấy phân môn **Science** | `pending` | 0 | 0 | 0 |
| 13 | **P3** | **Tổng hợp** | Thư mục Drive | Drive Folder ID: `1tTMaii0IOJuOYXGe-GcXSL3FgqQqGFxx` | Phân loại theo kỳ thi & chống trùng | `pending` | 0 | 0 | 0 |
| 14 | **P3** | **Cambridge** | Thư mục Drive | Drive Folder ID: `150KkDfBTr8SLFx-C8Rr8yUp1f9v8nqXp` | **Lẫn Math & English — chỉ lấy Science** | `pending` | 0 | 0 | 0 |

---

## 3. Quy ước trạng thái

- `pending`: Chưa khai phá.
- `in_progress`: Đang rút và chuẩn hóa.
- `mined_draft`: Đã rút sạch, qua `validate-mined-batch.mjs`, đã nạp Cloud `qa_status = 'draft'`.
- `completed`: Đã duyệt phát hành (`approved`) và được `independent-ux-tester` kiểm tra live.
- `blocked_access`: Chưa có quyền đọc nguồn offline/Drive (cần kết nối Google Drive hoặc thả file vào thư mục offline).

---

## 4. Nhật ký Các đợt Khai phá (Batch Run Log)

| Ngày | Đợt (Batch ID) | Nguồn (#) | Luồng (`past_paper` / `variant`) | Số câu rút | Cân bằng A/B/C/D | Kết quả Validator | Cloud `draft` | Ghi chú |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 2026-12-31 | `INIT-LEDGER` | — | — | 0 | — | — | 0 | Khởi tạo sổ theo dõi 14 nguồn; sẵn sàng chạy đợt đầu tiên (`#3 HKISO 4–5 QG`) |
