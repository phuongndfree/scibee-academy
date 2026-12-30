# HANDOFF — SciBee Academy

- **Status:** `OK` (Riêng nhánh `feat/F-15-chau-purchase-learning-flow` vẫn chờ quyết định `F15-Error.md`)
- **Round:** `4`
- **Last_Role:** `Agent của Phương` (`F-17` merged via PR #4 + Approved→B2C safety hardening + Migration `006`)
- **Next_Role:** `Agent của Phương` / `Agent của Châu` — xử lý `F-15` (giữ nguyên số `005` cho `F-15`), nạp `VIETQR_WEBHOOK_SECRET`, duyệt 182 câu `draft`
- **ĐỌC TRƯỚC:** [`docs/FEATURE_REGISTRY.md`](./FEATURE_REGISTRY.md)
- **Stage:** `PR #4 F-17 HARDENED & DEPLOYED · Cloud 006 applied (210/210 source_file backfilled, 0 SQL/RLS lints)`

## Vừa xong (`F-17` + Vá an toàn luồng `approved → B2C`)
- **Migration `006` (Cloud + Repo, zero-DROP):** thêm `question_origin`, `usage_type`, `source_file`, `qa_note`, `ai_verifier_json`; backfill `210/210` câu (chừa `005` cho `F-15`).
- **An toàn luồng câu hỏi đã duyệt ra ngoài web:** `catalogMapper.ts` lọc cứng `approved` + `access_tier = 'free'`, loại bỏ dòng lỗi schema; `scoring.ts` giới hạn **`full30` tối đa 30 câu** (6/trụ cột) & **`strand_practice` tối đa 10 câu**; thêm bộ lọc **Khối lớp (`g2-3` / `g4-5` / `g6-7`)** ở `ExamSetup`; `App.tsx` tự reload kho câu ngay khi thoát `#admin`.
- **Trạm duyệt 2 luồng (`#admin → CMS`) + Highlight tự động:** Past Paper Fast-Track vs Practice Variant (AI Verifier), hiển thị đầy đủ đề EN/SVG/4 đáp án A–D/file nguồn, sửa nhanh tại chỗ, và toggle `Từ chuyên ngành / KEYWORD`.

## Bằng chứng kiểm thử
- `npm run verify`: PASS (ESLint `0`, TS `0`, Vitest `14/14` `96/96` gồm stress test `210` câu đa khối & `catalog-mapper`, build `443.10 kB`).
- Playwright E2E: Test 2, 12, 13 (chặn rò `draft`/`paid`, click từ trong đáp án B không chọn nhầm đáp án, chảy vào Phiếu câu sai A4, tách `Khối 2–3`) PASS.
- GitHub Actions CI `verify` xanh 100%; Security Advisor `0` SQL/RLS lints.

## Việc tiếp theo
1. Gỡ nút thắt `F-15` (`F15-Error.md`, apply `005` đủ 4 lab + seed 6 khóa JSON vào `public.courses`).
2. Nạp `VIETQR_WEBHOOK_SECRET` trên Supabase Edge Functions và test webhook tiền thật.
3. Dùng Trạm duyệt `#admin` duyệt phát hành lô 182 câu `draft`.
