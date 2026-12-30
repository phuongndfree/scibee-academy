# HANDOFF — SciBee Academy

- **Status:** `OK`
- **Round:** `7`
- **Last_Role:** `Agent của Phương` (`F-20` + `F-21` Dual-Worker: `pdf-knowledge-miner` & `independent-ux-tester`)
- **Next_Role:** `Agent của Châu (ChristianNguyenVN)` — **`F-11-Chau-B2`** (Ưu tiên 1) rồi **`F-18`** (Ưu tiên 2); song song **`pdf-knowledge-miner`** sẵn sàng khai phá 14 nguồn PDF/Drive
- **ĐỌC TRƯỚC:** [`docs/FEATURE_REGISTRY.md`](./FEATURE_REGISTRY.md) · [`docs/KNOWLEDGE_MINING_LEDGER.md`](./KNOWLEDGE_MINING_LEDGER.md) · [`docs/QA_UX_REPORT_LOG.md`](./QA_UX_REPORT_LOG.md)
- **Stage:** `F-15..F-21 LIVE · Cloud 001..007 complete (210/210 approved, 6/6 courses, 9 certs incl. SIMSO, 0 SQL/RLS lints)`

## Hai Nhân viên Thường trực Mới (`F-21`)
1. **`pdf-knowledge-miner`** ([`.agents/skills/pdf-knowledge-miner/SKILL.md`](../.agents/skills/pdf-knowledge-miner/SKILL.md)): Khai phá tuần tự 14 nguồn PDF/Drive (0/14 đã rút trực tiếp = **100% chưa khai phá gốc**), phân 2 luồng (`past_paper` vs `practice_variant`), kiểm định bằng `scripts/validate-mined-batch.mjs` và nạp Cloud `qa_status = 'draft'`.
2. **`independent-ux-tester`** ([`.agents/skills/independent-ux-tester/SKILL.md`](../.agents/skills/independent-ux-tester/SKILL.md)): Kiểm thử độc lập **chỉ đọc** (3 persona xoay vòng), chạy `scripts/run-independent-qa.mjs`, ghi lỗi & cảm nhận khách hàng vào `docs/QA_UX_REPORT_LOG.md`.
   - **Phát hiện nóng Round 3 (`P1-03`):** còn sót 2 chữ `"Clean-room"` trong `src/data/exams/examHubs.ts` (dòng `158`, `302`).

## Việc giao cho `Agent của Châu` (`ChristianNguyenVN` — 0% trùng với Phương)
1. **`F-11-Chau-B2` (`feat/F-11-chau-g23-g67-b2`):** Sửa C1–C7 trong `F15-Error.md` + xáo lại đáp án A/B/C/D cho 80 câu mới & 3 file Khối 4–5 (`b1`, `b2`, `b3`) + thêm guard Vitest chống lặp mẫu.
2. **`F-18` (`feat/F-18-chau-paper-exam-grading`):** In đề thi ra giấy A4 + "Chấm Đề Giấy" (chỉ chạm `src/features/paper/**`).

## Việc cần Founder hỗ trợ (Optional)
- Kết nối plugin **Google Drive** để `pdf-knowledge-miner` đọc trực tiếp 12 thư mục/file Drive (bắt đầu từ 4 đề **HKISO *"Sắp thi"***).
- Nạp `VIETQR_WEBHOOK_SECRET` trên Supabase Edge Function Secrets để bật test webhook tiền thật.
