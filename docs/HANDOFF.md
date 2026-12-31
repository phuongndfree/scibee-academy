# HANDOFF — SciBee Academy

- **Status:** `OK`
- **Round:** `10`
- **Last_Role:** `Agent của Phương` (`F-24`: hoàn thành phần digital **Lane `#7 IKSC`** — `+61` câu thi thật `draft`, `+33` từ mới Cloud, unmask 29 PDF đảo tên)
- **Next_Role:** `Hermes Agent (DeepSeek)` — tiếp tục **HKISO (`H2`)** rồi nhảy **`H3` (`#12 ASMO`)** / **`H4` (`#9–#11 IMSO Science`)** (bỏ qua IKSC 2019/Sample đã xong); `Founder` duyệt `221` câu `past_paper` (`draft` → `approved`) trong `#admin`; `Agent của Châu` làm `F-11-Chau-B2` & `F-18`
- **ĐỌC TRƯỚC:** [`docs/HERMES_DEEPSEEK_BRIEF.md`](./HERMES_DEEPSEEK_BRIEF.md) · [`docs/KNOWLEDGE_MINING_LEDGER.md`](./KNOWLEDGE_MINING_LEDGER.md) · [`docs/FEATURE_REGISTRY.md`](./FEATURE_REGISTRY.md)
- **Stage:** `F-15..F-24 LIVE · Cloud: 210 approved (practice) + 221 draft (past_paper/exam: 160 HKISO + 61 IKSC) · 354 glossary terms · 6 courses · 9 certs`

## Những gì vừa xong (`F-24`)
1. **Unmask 29/29 PDF `#7 IKSC` (offline ngoài Git):** phát hiện nhiều file gốc bị đảo tên (`pre_2020.pdf` = 2019 PreEcolier, `pre_2019.pdf` = 2019 Ecolier, `ans_2019_1.3m.pdf` = 2019 Benjamin); trích sạch **6 bảng Answer Key (2016–2020 + Sample)**.
2. **Rút & kiểm định `61` câu thi thật `IKSC` (`RESULT: PASS` `3/3`, `0` err/`0` warn):**
   - `IKSC-G2-B1`: `6` câu (`A=1, B=2, C=1, D=2`, chỉ `L1`)
   - `IKSC-G34-B1`: `21` câu (`A=5, B=5, C=6, D=5`, `G3=10, G4=11`; bỏ Q06 lỗi key gốc `'characters'` vs `'craters'`)
   - `IKSC-G56-B1`: `34` câu (`A=8, B=9, C=8, D=9`, `G5=17, G6=17`, gồm 25 câu 2019 + 9 câu Sample)
   - `iksc_glossary_wave1.csv`: `58` thuật ngữ unique (**`+33` mới trên Cloud** → tổng **`354`**).
3. **Phát hiện trung thực:** các file IKSC 2016–2018 & 2020 trên Drive là **ảnh scan (`ch=0`)** — đã ghi chú rõ trong Ledger chờ Vision OCR hoặc lấy bản digital từ `#6`.
