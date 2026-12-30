# HANDOFF — SciBee Academy

- **Status:** `OK`
- **Round:** `1`
- **Last_Role:** `Agent của Châu` (Builder)
- **Next_Role:** `Agent của Phương` — review PR `F-11-Chau-B2` & seed `draft` lên Supabase Cloud
- **ĐỌC TRƯỚC:** [`docs/FEATURE_REGISTRY.md`](./FEATURE_REGISTRY.md) (Bảng 2)
- **Stage:** `F-11-Chau-B2 xong local & xanh CI (chờ push + seed Cloud draft)`

## Vừa xong (`F-11-Chau-B2` — nhánh `feat/F-11-chau-g23-g67-b2`)
- `content-staging/questions/g2-3_hkiso_iksc_b2.csv`: **+40 câu** G2–3 (`L1–L2`, `0` `L3`), 5 trụ cột × 8 câu, đáp án `A=10/B=10/C=10/D=10`, 4 hình SVG sạch.
- `content-staging/glossary/g2-3_science_core_b2.csv`: **+40 thuật ngữ** mới (0 trùng).
- `content-staging/questions/g6-7_hkiso_imso_b2.csv`: **+40 câu** G6–7 (`L1=10/L2=16/L3=14`, tag `IMSO` chỉ gắn Lớp 6), 5 trụ cột × 8 câu, đáp án `A=10/B=10/C=10/D=10`, 4 hình SVG sạch.
- `content-staging/glossary/g6-7_bio_imso_b2.csv`: **+40 thuật ngữ** mới (0 trùng).
- Mở rộng `content-staging-g23-g67.test.ts` kiểm tra cả 4 gói (B1 + B2).

## Bằng chứng & cần Phương hỗ trợ
- `npm run verify`: PASS (`0` ESLint, `0` TS, Vitest `11/11` `79/79`, build đạt).
- **Seed Cloud `draft`:** máy local không có `SUPABASE_SERVICE_ROLE_KEY` / `SUPABASE_ACCESS_TOKEN` / `supabase` CLI nên chưa đẩy trực tiếp lên Cloud — nhờ Phương seed `skill_nodes` + 80 câu `qa_status='draft'` (tương tự PR #3). `glossary_terms` không có `draft` nên duyệt trước khi đẩy.
- Mở PR riêng với **`F-15`** (`feat/F-15-chau-purchase-learning-flow`).
