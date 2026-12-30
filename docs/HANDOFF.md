# HANDOFF — SciBee Academy

- **Status:** `OK`
- **Round:** `9`
- **Last_Role:** `Agent của Phương` (`F-23`: Hybrid PDF cleaner + `HKISO-B2`/`G23-B1` `+135` đề thi thật + `HERMES_DEEPSEEK_BRIEF.md`)
- **Next_Role:** `Hermes Agent (DeepSeek)` — nhận **Lane `H1` (`#7 IKSC 2016–2020`)**; `Founder` duyệt nhanh `160` câu `past_paper` (`draft` → `approved`) trong `#admin`; `Agent của Châu` làm `F-11-Chau-B2` & `F-18`
- **ĐỌC TRƯỚC:** [`docs/HERMES_DEEPSEEK_BRIEF.md`](./HERMES_DEEPSEEK_BRIEF.md) · [`docs/KNOWLEDGE_MINING_LEDGER.md`](./KNOWLEDGE_MINING_LEDGER.md) · [`docs/FEATURE_REGISTRY.md`](./FEATURE_REGISTRY.md)
- **Stage:** `F-15..F-23 LIVE · Cloud: 210 approved (practice) + 160 draft (past_paper/exam) · 321 glossary terms · 6 courses · 9 certs`

## Những gì vừa xong (`F-23`)
1. **Chế độ Hybrid tiết kiệm token:** `scripts/extract-pdf-clean.py` (`pymupdf`) lọc sạch 24–27% header/footer/SĐT ở **0 token**.
2. **HKISO Wave 1 (`+135` câu mới, tổng `160` câu thi thật `draft`):**
   - `HKISO-B1` (`#3`, G4–5): `25` câu (`A=7, B=6, C=6, D=6`)
   - `HKISO-B2` (`#3`, G4–5): `55` câu (`A=14, B=14, C=13, D=14`)
   - `HKISO-G23-B1` (`#1`, G2–3): `80` câu (`A=20, B=20, C=20, D=20`, chỉ `L1/L2`)
   - Từ điển mới `+75` từ → tổng **`321` từ** trên Cloud.
3. **Bỏ qua `#14 Cambridge`**, còn **13 nguồn Olympic**; đã lập bản giao việc 4 làn `H1..H4` cho **Hermes/DeepSeek** tại [`docs/HERMES_DEEPSEEK_BRIEF.md`](./HERMES_DEEPSEEK_BRIEF.md).
4. **Sửa nốt `P2-04`** (`examHubs.ts:302`) và dọn `"Clean-room"` nội bộ cuối cùng trong `qaAudit.ts:54` → live QA `4/4 PASS`.
