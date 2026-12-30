# HANDOFF — SciBee Academy

- **Status:** `OK`
- **Round:** `8`
- **Last_Role:** `Agent của Phương` (`F-22`: `usage_type` routing + `HKISO-B1` 25 past papers + vá `P1-03`/`P2-01`)
- **Next_Role:** `Founder` duyệt nhanh 25 câu `HKISO-B1` (`draft` → `approved`) trong `#admin`; **`pdf-knowledge-miner`** tiếp tục rút phần còn lại của `#3 HKISO 4–5` & `#1–#14`; `Agent của Châu` làm `F-11-Chau-B2` & `F-18`
- **ĐỌC TRƯỚC:** [`docs/KNOWLEDGE_MINING_LEDGER.md`](./KNOWLEDGE_MINING_LEDGER.md) · [`docs/QA_UX_REPORT_LOG.md`](./QA_UX_REPORT_LOG.md) · [`docs/FEATURE_REGISTRY.md`](./FEATURE_REGISTRY.md)
- **Stage:** `F-15..F-22 LIVE · Cloud: 210 approved (practice) + 25 draft (past_paper/exam) · 246 glossary terms · 6 courses · 9 certs`

## Những gì vừa thông luồng (`F-22`)
1. **Phân tách rõ 2 bộ đề (`usage_type`):**
   - `210` câu tự soạn cũ trên Cloud đã được gắn nhãn `usage_type = 'practice'`.
   - `selectQuestionsForMode()` tự ưu tiên `exam` cho đề thi thử (`quick10`/`full30`) và `practice` cho luyện chuyên đề (`strand_practice`), có fallback mềm khi khối lớp chưa đủ câu `exam`.
   - `#admin` đã thêm bộ lọc **Bộ đề** (`exam` / `practice` / `both`).
2. **Lô khai phá PDF thật đầu tiên (`HKISO-B1`):**
   - Đã kết nối Google Drive, rút **25 câu đề thi thật** từ `#3 HKISO 4–5` (*Preliminary Round 2021–2022 G4 & G5*), vẽ lại 4 SVG sạch, bổ sung 16 thuật ngữ mới (`246` tổng), cân bằng `A=7, B=6, C=6, D=6` (`maxRun=2`), nạp Cloud `qa_status = 'draft'`.
3. **Vá lỗi Tester Round 2/3:** Đã xóa 2 chữ `"Clean-room"` trong `src/data/exams/examHubs.ts` (`P1-03`) và thêm `role="dialog"` cho `GlossaryModal` (`P2-01`).

## Việc giao cho `Agent của Châu` (`ChristianNguyenVN` — 0% trùng với Phương)
1. **`F-11-Chau-B2` (`feat/F-11-chau-g23-g67-b2`):** Sửa C1–C7 + xáo cân bằng A/B/C/D cho 80 câu mới & 3 file Khối 4–5 (`b1`, `b2`, `b3`).
2. **`F-18` (`feat/F-18-chau-paper-exam-grading`):** In đề thi ra giấy A4 + "Chấm Đề Giấy" (`src/features/paper/**`).
