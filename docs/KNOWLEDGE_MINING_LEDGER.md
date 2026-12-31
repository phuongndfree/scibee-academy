# KNOWLEDGE MINING LEDGER — Sổ Theo Dõi Khai Phá Kho Tri Thức SciBee Academy

> **Quy tắc Clean-Room:** File này **CHỈ lưu ID thư mục/tệp Drive hoặc tên miền BTC chính thức** — tuyệt đối KHÔNG lưu URL chia sẻ trực tiếp hoặc đuôi tệp tài liệu gốc. Mọi file thô phải xử lý offline bên ngoài Git.

---

## 1. Tổng quan Độ phủ Kho tri thức (Cập nhật: 31/12/2026 — Round 17)

| Chỉ số | Thực tế trên Cloud hiện tại | Mục tiêu | **Ghi chú** |
| :--- | :---: | :---: | :--- |
| **Nguồn tài liệu Olympic đang mở (bỏ `#14 Cambridge`)** | **`7 / 13`** *(đang/đã rút `#1`, `#2`, `#3`, `#4`, `#7`, `#9`, `#12`)* | `13` nguồn | **`#1`, `#2`, `#3`, `#4` hoàn tất digital text; `#9` IMSO T1 & `#12` ASMO đã xong Wave 1** |
| **Đề thi thật (`past_paper`)** | **`690` câu `approved`** | `~1.000` câu | `+66` Wave 1 (ASMO 2014 + IMSO 19–22) + `+77` Wave 2 (HKISO 2–3 QT) |
| **Câu phục dựng (`reconstructed` · `F-26` + ASMO/IMSO W1)** | **`238` `approved` + `25` `draft`** | — | `24` Wave 1 (`ASMO2014` L2/L3 + `IMSO-2223`) + `1` ASMO2020 còn chờ duyệt `#admin` |
| **Kho luyện tập gốc (`original`)** | **`210` câu `approved`** | `~1.500` câu | Toàn bộ đã duyệt live |
| **Tổng câu hỏi trên Cloud** | **`1.163` câu (`1.138 approved`, `25 draft`)** | `~2.500` câu | **Round 17 hoàn tất `+167` câu, `+8` bộ đề (`5` mở live + `3` chờ duyệt)** |
| **Thuật ngữ chuyên ngành (`glossary_terms`)** | **`601`** | `~600` từ | **Đạt `100%` mục tiêu giai đoạn 1** (`+7` từ mới từ ASMO 2020) |
| **Bộ đề kiểm kê (`public.exam_sets`)** | **`41` bộ** (**`37` mở live, `4` chờ duyệt**) | — | HKISO `31` + IKSC `4` + ASMO `4` + IMSO `2` (`0` lỗ hổng/trùng slot) |
| **Khóa học tương tác 4 bước (`public.courses`)** | **`6`** (đủ 5 trụ cột) | `12` khóa | `50.0%` |

---

## 2. Danh mục 14 Nguồn Tri Thức (từ Sheet `Database`)

| # | Ưu tiên | Kỳ thi / Nhóm | Loại nguồn | Tham chiếu an toàn (ID / Host) | Ghi chú khai phá | Trạng thái | Đã rút (Git `main`) | Đã kiểm định | Nạp Cloud `draft` |
| :-: | :-: | :--- | :--- | :--- | :--- | :-: | :-: | :-: | :-: |
| 1 | **P0** | **HKISO** (*Sắp thi*) | File trực tiếp (2–3 QG) | Drive File ID: `1McbCsGtM01DGJ5lkQFNSu9OKn1kPXrfh` | 87 trang; **hoàn tất digital text**: `80` (B1) + `32` Heat 2019–2021 (PR #18) + `40` Ôn tập (PR #19); còn `10` câu quota thấp để sau | `mined_draft` | 152 | 152 | 80 *(+72 chờ 1-click SQL)* |
| 2 | **P0** | **HKISO** (*Sắp thi*) | File trực tiếp (2–3 QT) | Drive File ID: `1Mk1nDfFA2vp4mTzmWX5L-m7kVvV83y2z` | 71 trang; tách đủ `200/200` câu + key, loại `67` trùng Cloud, `10` trùng nội bộ, `21` thiếu hình, `22` lỗi key/mơ hồ; nạp **`77` câu sạch `approved`** (`Set 1–3` × `20`, `Sprint 4` × `17`, mở live) | `completed` | 77 | 77 | 0 *(+77 approved)* |
| 3 | **P0** | **HKISO** (*Sắp thi*) | File trực tiếp (4–5 QG) | Drive File ID: `1V_FV3qAUw-Qfa1dcLRBA19W3WEeK8dFA` | 110 trang; **hoàn tất digital text**: `80` (B1/B2) + `22` Heat 2019–2021 (PR #16) + `40` Ôn tập (PR #17); còn `15` câu quota thấp để sau | `mined_draft` | 142 | 142 | 80 *(+62 chờ 1-click SQL)* |
| 4 | **P0** | **HKISO** (*Sắp thi*) | File trực tiếp (6–7 QG) | Drive File ID: `1m8fqNjQQRnS_J-RrrM55b0BgOeTfEo2T` | 127 trang; **hoàn tất digital text**: `30` Prelim (PR #11) + `40` Heat (PR #13) + `40` Ôn tập P1 (PR #14) + `36` Ôn tập P2 (PR #15, đã bỏ 1 câu thiếu bản đồ); còn `36` câu quota thấp để sau | `mined_draft` | 146 | 146 | 0 *(+146 chờ 1-click SQL)* |
| 5 | **P0** | **HKISO** (*Sắp thi*) | Thư mục tổng hợp | Drive Folder ID: `1mGHaIn42nxxorjqOVYcsioDskeWWladg` | Kiểm tra trùng với #1–#4 | `pending` | 0 | 0 | 0 |
| 6 | **P1** | **IKSC** | Website BTC chính thức | `kangaroopakistan.org/contests/iksc` | Nguồn Past Papers gốc chuẩn | `pending` | 0 | 0 | 0 |
| 7 | **P1** | **IKSC** | Thư mục tổng hợp | Drive Folder ID: `1_X93P-Hc7cV008Uk3dnXC5WACOQmHis2` | **100% file digital text** (2019 PreEcolier/Ecolier/Benjamin + Sample) đã rút & nạp Cloud (`61` câu); các file 2016–2018 & 2020 còn lại là **ảnh scan (`ch=0`)**, chờ Vision OCR hoặc bản digital từ `#6` | `in_progress` | 61 | 61 | 61 |
| 8 | **P2** | **IMSO** | Website BTC (2022–2025) | `imso-official.org/auth/imsoPastproblem` | Chỉ lấy phân môn **Science** | `pending` | 0 | 0 | 0 |
| 9 | **P2** | **IMSO** | Thư mục Drive | Drive Folder ID: `1r5DgZREV-yK-YQFE8lMZOWcOkzLxpwiQ` | **Lẫn Math — đã lọc bỏ Toán**; nạp `IMSO 19–22 Theory 1` (`40` câu: `20/20` `IMSO-2425` **mở live**, `17 approved + 3 draft` `IMSO-2223` chờ duyệt `#admin`) | `in_progress` | 40 | 40 | 3 *(+37 approved)* |
| 10 | **P2** | **IMSO** | File (Thầy Đỗ Đức Thành) | Drive File ID: `1IvTpOPTYZ7-nBdgsNJfEoIj4zGSd896G` | Ghi chú cẩn thận đáp án/lời giải | `pending` | 0 | 0 | 0 |
| 11 | **P2** | **IMSO** | File tổng hợp (2011–2021) | Drive File ID: `1O1CfOKv-z3xCcRgq5l4puHEALybOVCAz` | Lọc theo mức `L2/L3` Khối 4–7 | `pending` | 0 | 0 | 0 |
| 12 | **P2** | **ASMO** | Thư mục Drive | Drive Folder ID: `1fLxMnDkc04Rl89NZOIDaHUF7u-VBtMyr` | Chỉ lấy **Science**; đã rút `2020 L1/L2` (`50` câu) + **`2014 L2/L3`** (`50` câu: `29 past_paper approved` + `21 reconstructed draft` chờ duyệt `#admin`); `2017+2018` là scan (`ch=0`) | `in_progress` | 100 | 100 | 22 *(+78 approved)* |
| 13 | **P3** | **Tổng hợp** | Thư mục Drive | Drive Folder ID: `1tTMaii0IOJuOYXGe-GcXSL3FgqQqGFxx` | Phân loại theo kỳ thi & chống trùng | `pending` | 0 | 0 | 0 |
| 14 | **—** | **Cambridge** | Thư mục Drive | Drive Folder ID: `150KkDfBTr8SLFx-C8Rr8yUp1f9v8nqXp` | Founder chốt **bỏ qua** (tập trung 13 nguồn Olympic cốt lõi) | `skipped_by_founder` | 0 | 0 | 0 |

---

## 3. Quy ước trạng thái

- `pending`: Chưa khai phá.
- `in_progress`: Đang rút và chuẩn hóa.
- `mined_draft`: Đã rút sạch, qua `validate-mined-batch.mjs` và kiểm định chéo, merge `main` (sẵn sàng hoặc đã nạp Cloud `qa_status = 'draft'`).
- `completed`: Đã duyệt phát hành (`approved`) và được `independent-ux-tester` kiểm tra live.
- `blocked_access`: Chưa có quyền đọc nguồn offline/Drive.

---

## 4. Nhật ký Các đợt Khai phá (Batch Run Log)

| Ngày | Đợt (Batch ID) | Nguồn (#) | Luồng (`usage_type`) | Số câu rút | Cân bằng A/B/C/D | Kết quả Validator | Cloud `draft` | Ghi chú |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 2026-12-31 | `INIT-LEDGER` | — | — | 0 | — | — | 0 | Khởi tạo sổ theo dõi 14 nguồn |
| 2026-12-31 | `HKISO-B1` | `#3` | `past_paper` / `exam` | 25 | `A=7, B=6, C=6, D=6` (`maxRun=2`) | `PASS` | 25 | Preliminary 2021–2022 (G4: 15, G5: 10) + 16 từ mới |
| 2026-12-31 | `HKISO-B2` | `#3` | `past_paper` / `exam` | 55 | `A=14, B=14, C=13, D=14` (`maxRun=2`) | `PASS` | 55 | Preliminary 2020–2021 + Heat 2021–2022 (G4 & G5) + Wave 1 từ điển |
| 2026-12-31 | `HKISO-G23-B1` | `#1` | `past_paper` / `exam` | 80 | `A=20, B=20, C=20, D=20` (`maxRun=2`) | `PASS` | 80 | Preliminary 2020–2022 + Heat 2021–2022 (G2 & G3, chỉ `L1/L2`) |
| 2026-12-31 | `IKSC-G2-B1` | `#7` | `past_paper` / `exam` | 6 | `A=1, B=2, C=1, D=2` (`maxRun=1`) | `PASS` | 6 | 2019 PreEcolier câu khoa học độc lập (`L1`) |
| 2026-12-31 | `IKSC-G34-B1` | `#7` | `past_paper` / `exam` | 21 | `A=5, B=5, C=6, D=5` (`maxRun=2`) | `PASS` | 21 | 2019 Ecolier (`G3=10, G4=11`); bỏ Q06 key lỗi |
| 2026-12-31 | `IKSC-G56-B1` | `#7` | `past_paper` / `exam` | 34 | `A=8, B=9, C=8, D=9` (`maxRun=2`) | `PASS` | 34 | 2019 Benjamin (`25`) + Sample (`9`) + `+33` từ mới Cloud |
| 2026-12-31 | `HKISO-G67-B1` (PR #11) | `#4` | `past_paper` / `exam` | 30 | `A=8, B=8, C=7, D=7` (`maxRun=2`) | `PASS` | SQL* | Prelim 2020–2022 (G6/G7); đã sửa 3 lỗi khoa học cũ + bổ sung `8` từ mồ côi & sửa `atp`→`adenosine triphosphate` |
| 2026-12-31 | `HKISO-G67-B2` (PR #13) | `#4` | `past_paper` / `exam` | 40 | `A=10, B=10, C=10, D=10` (`maxRun=2`) | `PASS` | SQL* | Heat 2019–2022 (G6/G7); audit thay `"None of the above"` (`HKHG67-G7-BIO-003`) & sửa typo `"Đồng đồng thiếc"` |
| 2026-12-31 | `HKISO-G67-B3a` (PR #14) | `#4` | `past_paper` / `practice` | 40 | `A=10, B=10, C=10, D=10` (`maxRun=2`) | `PASS` | SQL* | Phần 1 Ôn tập Lý/Sinh; audit bỏ cụm thừa *"in this picture/below"* ở 5 câu |
| 2026-12-31 | `HKISO-G67-B3b` (PR #15) | `#4` | `past_paper` / `practice` | 36 | `A=10, B=8, C=9, D=9` (`maxRun=2`) | `PASS` | SQL* | Phần 1 Ôn tập Hóa/TĐ/KH; audit thay `"None of the above"` (`HKR67B-G6-CHE-102`) & **loại `HKR67B-G7-EAR-102`** thiếu bản đồ Mỹ |
| 2026-12-31 | `HKISO-G45-B3` (PR #16) | `#3` | `past_paper` / `exam` | 22 | `A=6, B=6, C=5, D=5` (`maxRun=2`) | `PASS` | SQL* | Heat 2019–2020 (G4, G5) & đề ghép G4–5 2020–2021 |
| 2026-12-31 | `HKISO-G45-B4` (PR #17) | `#3` | `past_paper` / `practice` | 40 | `A=10, B=10, C=10, D=10` (`maxRun=2`) | `PASS` | SQL* | Phần 1 Ôn tập G4–5; audit thay `"None of the above"` (`HKR45-G5-CHE-001`) |
| 2026-12-31 | `HKISO-G23-B2` (PR #18) | `#1` | `past_paper` / `exam` | 32 | `A=8, B=8, C=8, D=8` (`maxRun=2`) | `PASS` | SQL* | Heat 2019–2021 (2 đề ghép G2–3, mỗi bộ đã có `16/20` câu thật!) |
| 2026-12-31 | `HKISO-G23-B3` (PR #19) | `#1` | `past_paper` / `practice` | 40 | `A=10, B=10, C=10, D=10` (`maxRun=2`) | `PASS` | SQL* | Phần 1 Ôn tập G2–3 (`L1/L2`, cấm `L3`) |

| 2026-12-31 | `F26-WAVE3` | `#1,#3,#4` | `reconstructed` / `exam` | 29 | Cân bằng `A/B/C/D` (`maxRun=2`) | `PASS` | 29 | Mở 4 bộ (`G3 Heat 21–22`, `G5 Prelim 21–22`, `G5 Heat 21–22`, `G6 Prelim 21–22`); sửa `ki-tô-mét`→`ki-lô-mét` |
| 2026-12-31 | `F26-WAVE4` | `#3,#4` | `reconstructed` / `exam` | 45 | Cân bằng `A/B/C/D` (`maxRun=2`) | `PASS` | 45 | Mở 4 bộ (`G7 Prelim 21–22`, `G4 Heat 19–20`, `G7 Prelim 20–21`, `G4–5 Heat 20–21`); sửa marble=`đá cẩm thạch`, asteroid moon, Da Lat volcano, typo |
| 2026-12-31 | `F26-WAVE5` | `#4` | `reconstructed` / `exam` | 52 | Cân bằng `A/B/C/D` (`maxRun=2`) | `PASS` | 52 | Mở 4 bộ (`G6/G7 Heat 20–21 & 21–22`); sửa lỗi sinh học vi khuẩn không có lục lạp (`HKG6H2021-Q09`) |
| 2026-12-31 | `F26-WAVE6` | `#3,#4,#7` | `reconstructed` / `exam` | 60 | Cân bằng `A/B/C/D` (`maxRun=2`) | `PASS` | 60 | Mở 4 bộ cuối (`G5/G6/G7 Heat 19–20` + `IKSC PreEcolier 2019`); xóa 5 thẻ `[[...]]` lọt TV, sửa `hỏa hồn`→`hố thiên thạch`, amylase→đường mạch nha, hoàn tất **`31/31` bộ mở (`946` câu)** |
| 2026-12-31 | `ASMO-2020-W1` | `#12` | `past_paper` + `reconstructed` / `exam` | 50 | `L1: 6/6/6/7`, `L2: 6/8/5/6` (`maxRun=2`) | `PASS` | 4 *(+46 approved)* | ASMO 2020 L1 & L2 (5→4 đáp án giữ nguyên key BTC); Antigravity kiểm tra chéo 100%, phát hiện & thay `4` key lỗi (`L1-Q02/Q11/Q16`, `L2-Q02`) thành `reconstructed` `draft` chờ duyệt `#admin`, sửa false-alarm quang học `L1-Q14`, thêm `+7` từ vựng (`601` tổng) |
| 2026-12-31 | `TRI-W1-ASMO2014` | `#12` | `past_paper` + `reconstructed` / `exam` | 50 | `L2: 6/8/7/4`, `L3: 7/6/6/6` (`maxRun=2`) | `PASS` | 21 *(+29 approved)* | ASMO 2014 L2 & L3; Antigravity vá 4 key lỗi (`L2-Q02/Q07/Q10/Q18`), sửa distractor `L2-Q20`/`L3-Q02`, typo `L3-Q09/Q17`, `0` warn |
| 2026-12-31 | `TRI-W1-IMSO1922` | `#9` | `past_paper` + `reconstructed` / `exam` | 40 | `2223: 5/5/5/5`, `2425: 5/6/4/5` (`maxRun=2`) | `PASS` | 3 *(+37 approved)* | IMSO Theory 1 (`2022–2023` & `2024–2025`); sửa `"dây mê hoặc"`→`"dây thần kinh phế vị"` (`2425-Q03`), **`IMSO-2425` mở live (`20/20`)** |
| 2026-12-31 | `TRI-W2-HKISOQT` | `#2` | `past_paper` / `exam` | 77 | `S1–3: 5/5/5/5`, `S4: 4/3/5/5` (`maxRun=1`) | `PASS` | 0 *(+77 approved)* | HKISO 2–3 QT (`200` gốc → `77` duy nhất, `0` trùng Cloud, chỉ `L1/L2`, sửa OCR/tiếng Việt lọt EN, bỏ `White` mơ hồ `S2-Q16`); **mở live cả 4 bộ** |

> **Ghi chú:** Toàn bộ `280` câu Hermes HKISO F-25 đã được Founder nạp 1-click và duyệt `approved` cùng `186` câu phục dựng Wave 3–6 (`0` `draft` còn lại trên Cloud).
