# KNOWLEDGE MINING LEDGER — Sổ Theo Dõi Khai Phá Kho Tri Thức SciBee Academy

> **Quy tắc Clean-Room:** File này **CHỈ lưu ID thư mục/tệp Drive hoặc tên miền BTC chính thức** — tuyệt đối KHÔNG lưu URL chia sẻ trực tiếp hoặc đuôi tệp tài liệu gốc. Mọi file thô phải xử lý offline bên ngoài Git.

---

## 1. Tổng quan Độ phủ Kho tri thức (Cập nhật: 31/12/2026)

| Chỉ số | Hiện tại | Mục tiêu | Tỷ lệ đã làm | **% Chưa khai phá** |
| :--- | :---: | :---: | :---: | :---: |
| **Nguồn tài liệu Olympic đang mở (đã bỏ qua `#14 Cambridge`)** | **`3 / 13`** *(đang rút `#1`, `#3`, `#7`)* | `13` nguồn | **`23.1%`** | **`76.9%`** |
| **Đề thi thật (`past_paper` · `usage_type = 'exam'`) đã rút** | **`221` câu `draft`** (`g2-3: 96`, `g4-5: 108`, `g6: 17` — `160` HKISO + `61` IKSC) | `~1.000` câu | **`22.1%`** | **`77.9%`** |
| **Kho luyện tập (`original` · `usage_type = 'practice'`) live** | **`210` câu `approved`** (`g2-3: 20`, `g4-5: 170`, `g6-7: 20`) | `~1.500` câu | **`14.0%`** | **`86.0%`** |
| **Tổng câu hỏi trên Cloud (`draft` + `approved`)** | **`431` câu** (`210` live + `221` draft) | `~2.500` câu | **`17.2%`** | **`82.8%`** |
| **Thuật ngữ chuyên ngành (`glossary_terms` trên Cloud)** | **`354`** | `~600` từ | **`59.0%`** | **`41.0%`** |
| **Khóa học tương tác 4 bước (`public.courses`)** | **`6`** (đủ 5 trụ cột) | `12` khóa | **`50.0%`** | **`50.0%`** |

> **Phân công mở rộng:** Đã bật **Chế độ Hybrid** (`scripts/extract-pdf-clean.py` tiền xử lý 0 token + `flash`/DeepSeek), bỏ qua `#14 Cambridge`, và tạo bàn giao [`docs/HERMES_DEEPSEEK_BRIEF.md`](./HERMES_DEEPSEEK_BRIEF.md) để **Hermes Agent (DeepSeek)** nhận các làn **`H1` (`IKSC`) → `H2` (`HKISO 6–7` & phần còn lại `4–5`) → `H3` (`ASMO`) → `H4` (`IMSO Science`)** không trùng lặp.

---

## 2. Danh mục 14 Nguồn Tri Thức (từ Sheet `Database`)

| # | Ưu tiên | Kỳ thi / Nhóm | Loại nguồn | Tham chiếu an toàn (ID / Host) | Ghi chú khai phá | Trạng thái | Đã rút | Đã kiểm định | Nạp Cloud `draft` |
| :-: | :-: | :--- | :--- | :--- | :--- | :-: | :-: | :-: | :-: |
| 1 | **P0** | **HKISO** (*Sắp thi*) | File trực tiếp (2–3 QG) | Drive File ID: `1McbCsGtM01DGJ5lkQFNSu9OKn1kPXrfh` | 87 trang; đã rút `Preliminary 2020–2022` & `Heat 2021–2022` G2–G3 (còn Phần 1 ôn tập & Heat 2019–2021) | `in_progress` | 80 | 80 | 80 |
| 2 | **P0** | **HKISO** (*Sắp thi*) | File trực tiếp (2–3 QT) | Drive File ID: `1Mk1nDfFA2vp4mTzmWX5L-m7kVvV83y2z` | 71 trang; đã tải & xem TOC offline | `pending` | 0 | 0 | 0 |
| 3 | **P0** | **HKISO** (*Sắp thi*) | File trực tiếp (4–5 QG) | Drive File ID: `1V_FV3qAUw-Qfa1dcLRBA19W3WEeK8dFA` | 110 trang; đã rút `Preliminary 2020–2022` & `Heat 2021–2022` G4–G5 (còn Phần 1 ôn tập & Heat 2019–2021) | `in_progress` | 80 | 80 | 80 |
| 4 | **P0** | **HKISO** (*Sắp thi*) | File trực tiếp (6–7 QG) | Drive File ID: `1m8fqNjQQRnS_J-RrrM55b0BgOeTfEo2T` | 127 trang; giao Hermes Lane `H2` (xem `HERMES_DEEPSEEK_BRIEF.md`) | `pending` | 0 | 0 | 0 |
| 5 | **P0** | **HKISO** (*Sắp thi*) | Thư mục tổng hợp | Drive Folder ID: `1mGHaIn42nxxorjqOVYcsioDskeWWladg` | Kiểm tra trùng với #1–#4 | `pending` | 0 | 0 | 0 |
| 6 | **P1** | **IKSC** | Website BTC chính thức | `kangaroopakistan.org/contests/iksc` | Nguồn Past Papers gốc chuẩn | `pending` | 0 | 0 | 0 |
| 7 | **P1** | **IKSC** | Thư mục tổng hợp | Drive Folder ID: `1_X93P-Hc7cV008Uk3dnXC5WACOQmHis2` | Đã unmask file đặt nhầm tên; **100% file digital text** (2019 PreEcolier/Ecolier/Benjamin + Sample) đã rút & nạp Cloud (`61` câu); các file 2016–2018 & 2020 còn lại là **ảnh scan (`ch=0`)**, chờ Vision OCR hoặc lấy bản digital từ `#6` | `in_progress` | 61 | 61 | 61 |
| 8 | **P2** | **IMSO** | Website BTC (2022–2025) | `imso-official.org/auth/imsoPastproblem` | Chỉ lấy phân môn **Science** | `pending` | 0 | 0 | 0 |
| 9 | **P2** | **IMSO** | Thư mục Drive | Drive Folder ID: `1r5DgZREV-yK-YQFE8lMZOWcOkzLxpwiQ` | **Lẫn Math — bắt buộc lọc bỏ Toán** | `pending` | 0 | 0 | 0 |
| 10 | **P2** | **IMSO** | File (Thầy Đỗ Đức Thành) | Drive File ID: `1IvTpOPTYZ7-nBdgsNJfEoIj4zGSd896G` | Ghi chú cẩn thận đáp án/lời giải | `pending` | 0 | 0 | 0 |
| 11 | **P2** | **IMSO** | File tổng hợp (2011–2021) | Drive File ID: `1O1CfOKv-z3xCcRgq5l4puHEALybOVCAz` | Lọc theo mức `L2/L3` Khối 4–7 | `pending` | 0 | 0 | 0 |
| 12 | **P2** | **ASMO** | Thư mục Drive | Drive Folder ID: `1fLxMnDkc04Rl89NZOIDaHUF7u-VBtMyr` | Chỉ lấy phân môn **Science** | `pending` | 0 | 0 | 0 |
| 13 | **P3** | **Tổng hợp** | Thư mục Drive | Drive Folder ID: `1tTMaii0IOJuOYXGe-GcXSL3FgqQqGFxx` | Phân loại theo kỳ thi & chống trùng | `pending` | 0 | 0 | 0 |
| 14 | **—** | **Cambridge** | Thư mục Drive | Drive Folder ID: `150KkDfBTr8SLFx-C8Rr8yUp1f9v8nqXp` | Founder chốt **bỏ qua** (tập trung 13 nguồn Olympic cốt lõi) | `skipped_by_founder` | 0 | 0 | 0 |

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
| 2026-12-31 | `HKISO-B1` | `#3` | `past_paper` / `exam` | 25 | `A=7, B=6, C=6, D=6` (`maxRun=2`) | `PASS` (`0` err, `0` warn) | 25 | Preliminary Round 2021–2022 (G4: 15, G5: 10); bỏ G4-Q15 mơ hồ, G5-Q8/Q16 thiếu hình gốc, G5-Q11/Q12 trùng; vẽ lại 4 SVG sạch + 16 thuật ngữ mới |
| 2026-12-31 | `HKISO-B2` | `#3` | `past_paper` / `exam` | 55 | `A=14, B=14, C=13, D=14` (`maxRun=2`) | `PASS` (`0` err, `0` warn) | 55 | Hybrid `flash` từ `extract-pdf-clean.py`: Preliminary 2020–2021 + Heat 2021–2022 (G4 & G5); bỏ 17 câu lỗi/thiếu hình; kèm từ điển Wave 1 (+76 từ mới chung) |
| 2026-12-31 | `HKISO-G23-B1` | `#1` | `past_paper` / `exam` | 80 | `A=20, B=20, C=20, D=20` (`maxRun=2`) | `PASS` (`0` err, `0` warn) | 80 | Hybrid `flash`: Preliminary 2020–2022 + Heat 2021–2022 (G2 & G3, chỉ `L1/L2`); tự lọc bỏ 4 câu trùng stem + 20 câu thiếu hình/mơ hồ |
| 2026-12-31 | `IKSC-G2-B1` | `#7` | `past_paper` / `exam` | 6 | `A=1, B=2, C=1, D=2` (`maxRun=1`) | `PASS` (`0` err, `0` warn) | 6 | Hybrid `flash`: 2019 PreEcolier câu khoa học độc lập (`L1`); bỏ 18 câu truyện/hình ảnh |
| 2026-12-31 | `IKSC-G34-B1` | `#7` | `past_paper` / `exam` | 21 | `A=5, B=5, C=6, D=5` (`maxRun=2`) | `PASS` (`0` err, `0` warn) | 21 | Hybrid `flash`: 2019 Ecolier (`G3=10, G4=11`, kèm ngữ cảnh ngắn tự đủ nghĩa); bỏ Q06 (key gốc `'characters'` lệch `'craters'`), Q23–24 không có text |
| 2026-12-31 | `IKSC-G56-B1` | `#7` | `past_paper` / `exam` | 34 | `A=8, B=9, C=8, D=9` (`maxRun=2`) | `PASS` (`0` err, `0` warn) | 34 | Hybrid `flash`: 2019 Benjamin (`25`) + Benjamin Sample (`9`, `G5=17, G6=17`) + `+33` từ mới Cloud (`58` unique trong `iksc_glossary_wave1.csv`) |
