# HERMES / DEEPSEEK HANDOFF BRIEF — Giao việc Khai phá Kho tri thức SciBee

> **Mục đích:** Giúp **Hermes Agent** (chạy model **DeepSeek**) đọc repo `scibee-academy` là hiểu ngay nhiệm vụ, quy tắc, vùng file độc quyền và có thể xuất lô câu hỏi chuẩn `RESULT: PASS` mà **0% đè chân Agent của Phương hay Agent của Châu**.

---

## 1. Hermes phải đọc 3 file nào TRƯỚC khi bắt đầu?
1. [`AGENTS.md`](../AGENTS.md) — Hiến pháp repo & quy tắc 3 tầng.
2. [`.agents/skills/pdf-knowledge-miner/SKILL.md`](../.agents/skills/pdf-knowledge-miner/SKILL.md) — Quy trình khai phá 2 luồng + Chế độ Hybrid tiết kiệm token.
3. [`docs/KNOWLEDGE_MINING_LEDGER.md`](./KNOWLEDGE_MINING_LEDGER.md) — Danh mục **13 nguồn Olympic đang mở** (đã **bỏ qua `#14 Cambridge`** theo lệnh Founder), tiến độ từng nguồn & danh sách ID Drive.

> **Điều kiện tiên quyết duy nhất:** Repo Git **tuyệt đối KHÔNG chứa file PDF gốc** (quy tắc Zero-PDF). Hermes cần được trỏ tới **thư mục PDF offline** chứa các tài liệu tải từ Google Drive ID ghi trong `KNOWLEDGE_MINING_LEDGER.md` (hoặc cấp quyền đọc Google Drive).

---

## 2. Vùng việc độc quyền của Hermes / DeepSeek (0% xung đột)

| Làn (Lane) | Ưu tiên | Nguồn trong Ledger | Phạm vi khai phá | Tên file CSV xuất ra |
| :---: | :---: | :--- | :--- | :--- |
| **`H1`** *(Phần digital 2019+Sample **ĐÃ XONG** bởi `F-24`)* | **P1 — Còn bản scan 2016–2018 & 2020** | **`#7 IKSC` (2016–2020)** | **KHÔNG làm lại 2019 & Sample** (`61` câu đã nạp Cloud). File 2016–2018/2020 trên Drive là ảnh scan (`ch=0`) → ưu tiên nhảy sang `H3` (`ASMO`) / `H4` (`IMSO Science`) sau khi xong `H2` | *(Đã có `iksc_*.csv` từ `F-24`)* |
| **`H2`** | **P0/P1** | **`#4 HKISO 6–7`** (`127` trang) + phần còn lại của **`#3 HKISO 4–5`** | Chỉ rút **Heat 2019–2020** & **Phần 1 ôn tập** *(tránh trùng `Preliminary 2020–2022` & `Heat 2021–2022` đã rút!)* | `content-staging/mined/hermes_hkiso_<batch>.csv` |
| **`H3`** | **P2** | **`#12 ASMO` (2014–2023)** | Chỉ lấy phân môn **Science** | `content-staging/mined/hermes_asmo_<year>.csv` |
| **`H4`** | **P2** | **`#9–#11 IMSO` Science** | Chỉ lấy **Science** (bỏ qua toàn bộ file/phần **Math**) | `content-staging/mined/hermes_imso_<batch>.csv` |
| **BỎ QUA** | — | **`#14 Cambridge`** | Founder đã chốt **bỏ qua** | Không đụng tới |

**Thuật ngữ đi kèm:** `content-staging/mined/hermes_glossary_<batch>.csv`.

---

## 3. Quy trình 4 bước tiết kiệm token cho DeepSeek (Hybrid Mode)

1. **Cắt & lọc PDF bằng Python (0 token):**
   ```bash
   python scripts/extract-pdf-clean.py <duong_dan_pdf_offline> --out-txt <scratch/clean.txt> --pages <khoang_trang>
   ```
   *(Tự bỏ header/footer/SĐT lặp lại và gắn nhãn `[PAGE N | diagrams=K]`.)*
2. **Dùng DeepSeek chuyển text sạch → CSV chuẩn `F-07`:**
   - Bỏ qua câu phụ thuộc hình/bảng thiếu ảnh (ghi rõ vào mục báo cáo).
   - **Bắt buộc đối chiếu bảng Answer Key chính thức** — không đoán đáp án.
   - Đủ 4 phương án A/B/C/D EN/VI (không để sót `"B and C"`, `"All/None of the above"` bị vỡ khi xáo đáp án), 4 giải thích (`giai_a..d`), 2–3 gợi ý Socratic, `tu_vung`, `nguon` sạch.
   - `grade` `2..3` **tuyệt đối cấm `L3`**.
   - **Cân bằng đáp án `A/B/C/D`:** mỗi chữ `15%–35%` (với lô `>= 12` câu), tối đa `2` câu trùng liên tiếp, không lặp chu kỳ `A-B-C-D`.
3. **Bắt buộc chạy Validator cục bộ (0 token) cho đến khi `RESULT: PASS`:**
   ```bash
   node scripts/validate-mined-batch.mjs content-staging/mined/hermes_<batch>.csv content-staging/mined/hermes_glossary_<batch>.csv --sql-out <scratch/hermes_<batch>.sql>
   ```
4. **Mở PR sạch:**
   - Nhánh riêng: `feat/mine-hermes-<slug>`.
   - **Chỉ chạm:** `content-staging/mined/hermes_*.csv` và cập nhật số đếm trong `docs/KNOWLEDGE_MINING_LEDGER.md`.
   - **Cấm:** push thẳng `main`, sửa `src/**`, đụng file CSV của Châu (`content-staging/questions/*`, `content-staging/glossary/*`), commit file tài liệu nhị phân / URL Drive / SĐT watermark, hoặc tự phát hành `approved`.

---

## 4. Prompt mẫu dán thẳng vào Hermes Agent (DeepSeek)

```text
Hãy đọc AGENTS.md, .agents/skills/pdf-knowledge-miner/SKILL.md, docs/KNOWLEDGE_MINING_LEDGER.md và docs/HERMES_DEEPSEEK_BRIEF.md.
Nhiệm vụ của bạn là chạy Lane H1 (#7 IKSC 2016–2020) từ thư mục PDF offline [<ĐƯỜNG_DẪN_THƯ_MỤC_PDF>]:
1. Dùng `python scripts/extract-pdf-clean.py` lọc sạch text đề + file Answer Key tương ứng trước khi đọc.
2. Rút các câu text-complete (bỏ qua câu thiếu hình vẽ hoặc đáp án mơ hồ, ghi log câu bỏ qua).
3. Xuất CSV chuẩn F-07 vào `content-staging/mined/hermes_iksc_<level>_<year>.csv` và từ vựng mới vào `content-staging/mined/hermes_glossary_<batch>.csv`.
4. Cân bằng đáp án A/B/C/D và chạy `node scripts/validate-mined-batch.mjs` đến khi `RESULT: PASS` (0 lỗi, 0 vi phạm Clean-room).
5. Cập nhật `docs/KNOWLEDGE_MINING_LEDGER.md` và mở PR nhánh `feat/mine-hermes-iksc-<slug>` (tuyệt đối không sửa `src/`, không đẩy thẳng `main`, không tự đặt `approved`).
```
