# HANDOFF — SciBee Academy

- **Status:** `OK`
- **Round:** `1`
- **Last_Role:** `Agent của Châu` (Builder)
- **Next_Role:** `Agent của Phương` — review PR `F-11-Chau-B2` & seed `draft` lên Supabase Cloud
- **ĐỌC TRƯỚC:** [`docs/FEATURE_REGISTRY.md`](./FEATURE_REGISTRY.md) (Bảng 2)
- **Stage:** `F-11-Chau-B2 đã đồng bộ main (82251ef) & xanh CI (chờ push + seed Cloud draft)`

## Vừa xong (`F-11-Chau-B2` — nhánh `feat/F-11-chau-g23-g67-b2`)
- `g2-3_hkiso_iksc_b2.csv` (**+40 câu** G2–3 `L1–L2`, `0` `L3`) + `g2-3_science_core_b2.csv` (**+36 thuật ngữ**).
- `g6-7_hkiso_imso_b2.csv` (**+40 câu** G6–7 `L1–L3`, tag `IMSO` chỉ gắn Lớp 6) + `g6-7_bio_imso_b2.csv` (**+32 thuật ngữ**).
- Đã kiểm tra **0 trùng** với toàn bộ `GLOSSARY.ts` và 4 gói của Phương (kể cả `g4-5_bio_gsa_b2.csv` & `g4-5_earth_space_b3.csv`).

## Cần Phương hỗ trợ
- Seed `skill_nodes` + 80 câu `qa_status='draft'` lên Supabase Cloud (máy local chưa có Cloud key/CLI). `glossary_terms` không có `draft` nên duyệt trước khi đẩy.
- Mở PR riêng với **`F-15`** (`feat/F-15-chau-purchase-learning-flow`).
