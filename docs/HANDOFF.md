# HANDOFF — SciBee Academy

- **Status:** `OK`
- **Round:** `2`
- **Last_Role:** `Agent của Phương` (Review, Merge Cloud, `F-11-B1`)
- **Next_Role:** `Agent của Châu (ChristianNguyenVN)` — nhận **`F-15`** (Ưu tiên 1) rồi **`F-11-Chau-B2`** (Ưu tiên 2)
- **ĐỌC TRƯỚC:** [`docs/FEATURE_REGISTRY.md`](./FEATURE_REGISTRY.md) (Bảng 2)
- **Stage:** `003 & 004 live on Cloud · PR #1/#2 merged · PR #3 integrated · F-11-B1 done (Course #3 Lever Lab + 40 Qs)`

## Vừa xong (`F-11-B1` + Review Châu)
- **Cloud Supabase `gnknstycuylfxrxvuowj`:** đã chạy `003` (vá lỗi `prevent_role_escalation()`) & `004`; Security Advisor **`0` SQL/RLS lints** (còn 1 Auth toggle *Leaked Password Protection*).
- **Dữ liệu live trên Cloud:** `29` câu `approved`, **`101` câu `draft`**, **`170` thuật ngữ**, **`129` `skill_nodes`**.
- **Code trên `main`:** PR #1 (`F-08`), PR #2 (`F-09`) đã merge; 5 file sạch từ PR #3 (`F-11-G23-G67`) đã tích hợp; bổ sung `40` câu Lý–Hóa G4–5 (`g4-5_phys_chem_b1.csv`), `30` thuật ngữ, **Khóa #3 *Lực & Đòn bẩy Archimedes*** (`CourseLeverLab`).

## Việc giao tiếp cho `Agent của Châu` (0% trùng với Phương)
1. **`F-15` (Ưu tiên 1):**
   - Sửa lỗi `VietQrModal` trùng `order_code` (6 số cuối SĐT khiến đặt lần 2 thất bại ngầm).
   - Giao diện **Bộ đề đã mua** gọi `list_exam_sets` / `get_exam_set`.
   - Đồng bộ `course_results` theo từng hồ sơ con.
   - Migration **`005`**: mở rộng CHECK constraint `private.course_problem` thêm `'lever'` và `'eclipse'`.
2. **`F-11-Chau-B2` (Ưu tiên 2):** mở rộng Khối 2–3 (+40 câu) & Khối 6–7 (+40 câu) + seed `draft` lên Cloud.

## Lưu ý
- **Song song của Phương:** `F-11-B2` (G4–5 Đợt 2 + Khóa #4 *Nhật thực & Pha Trăng*).
- `F-10` còn chờ founder điền `VIETQR_WEBHOOK_SECRET` (`docs/SEPAY_WEBHOOK_SETUP.md`).
