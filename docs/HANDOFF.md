# HANDOFF — SciBee Academy

- **Status:** `OK`
- **Round:** `11`
- **Last_Role:** `Agent của Phương` (`F-25`: Migration `008` Kiểm kê Bộ Đề + nhãn `reconstructed` + lý do khuyết + backfill `221/221` câu vào `16` bộ đề)
- **Next_Role:** `Agent của Phương` (`F-26` phục dựng câu khuyết cho 16 bộ đề để tròn 100% câu chuẩn) · `Hermes Agent (DeepSeek)` tiếp tục HKISO/ASMO/IMSO · `Agent của Châu` làm `F-11-Chau-B2` & `F-18`
- **ĐỌC TRƯỚC:** [`docs/KNOWLEDGE_MINING_LEDGER.md`](./KNOWLEDGE_MINING_LEDGER.md) · [`docs/FEATURE_REGISTRY.md`](./FEATURE_REGISTRY.md) · [`.agents/skills/pdf-knowledge-miner/SKILL.md`](../.agents/skills/pdf-knowledge-miner/SKILL.md)
- **Stage:** `F-15..F-25 LIVE · Cloud: 16 exam_sets (221/221 past_paper linked) + 210 approved practice = 431 câu · 354 từ · 0 SQL/RLS lints`

## Những gì vừa xong (`F-25`)
1. **Migration `008_exam_sets_inventory_and_reconstructed.sql` (applied Cloud):**
   - `questions`: mở rộng `question_origin` thêm `'reconstructed'`; thêm `exam_slot`, `missing_reason`, `replaces_ref`, unique index `(exam_set_id, exam_slot)`.
   - `exam_sets`: thêm `expected_question_count`, `exam_year`, `round_label`, `editorial_note`.
   - RPC staff-only `list_exam_set_inventory()` tính rõ `% Đề gốc`, `% Phục dựng`, số slot thiếu & phân loại lý do khuyết.
   - Seed `exam_levels` + **16 bộ đề** đặt tên trung thực (*"Dựa trên đề thi thật..."*), gắn đủ **`221/221`** câu `past_paper` có `exam_set_id` + `exam_slot`.
2. **Domain + Admin CMS + Validator:** `examSetInventory.ts`, bảng kiểm kê `AdminExamSetInventoryPanel.tsx`, tab/lọc `Phục dựng` & bộ đề trong `AdminCmsTab.tsx`, chốt chặn bắt buộc `missing_reason` + `replaces_ref` + AI Verifier trong `qaAudit.ts` & `validate-mined-batch.mjs`.
