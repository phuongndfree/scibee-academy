# HANDOFF — SciBee Academy

- **Status:** `OK`
- **Round:** `3`
- **Last_Role:** `Agent của Phương` (Sponsor Blitz: `F-11-B2` + `F-11-B3` + `F-16`)
- **Next_Role:** `Agent của Châu (ChristianNguyenVN)` — nhận **`F-15`** (Ưu tiên 1) rồi **`F-11-Chau-B2`** (Ưu tiên 2)
- **ĐỌC TRƯỚC:** [`docs/FEATURE_REGISTRY.md`](./FEATURE_REGISTRY.md) (Bảng 2)
- **Stage:** `Sponsor-ready showcase LIVE: 6 Courses · 6 Labs · 4 Exam Rules · Topic Practice · 210 Qs & 230 Terms on Cloud`

## Vừa xong (`F-11-B2` + `F-11-B3` + `F-16`)
- **Cloud Supabase `gnknstycuylfxrxvuowj`:** `29` câu `approved`, **`181` câu `draft`** (tổng **`210` câu** = `38%` mục tiêu `550`), **`230` thuật ngữ** (`115%` mục tiêu `200`), **`209` `skill_nodes`**.
- **6 Khóa học 4 bước & 6 Lab tương tác đủ 5 trụ cột:** Mạch điện (Lý), Quang hợp (Sinh), Đòn bẩy (Lý), Nhật thực & Pha Trăng (Thiên văn), Hỗn hợp & Tách chất (Hóa), Vòng tuần hoàn Nước & Khí hậu (Trái đất).
- **Thi thử & Bài tập chuyên đề:** đủ 4 luật chấm thật (`IKSC`, `VANDA`, `HKISO`, `PIMSO`) + chế độ `strand_practice` theo 5 trụ cột.

## Việc giao tiếp cho `Agent của Châu` (0% trùng với Phương)
1. **`F-15` (Ưu tiên 1):**
   - Sửa lỗi `VietQrModal` trùng `order_code` (6 số cuối SĐT khiến đặt lần 2 thất bại ngầm).
   - Giao diện **Bộ đề đã mua** gọi `list_exam_sets` / `get_exam_set`.
   - Đồng bộ `course_results` theo từng hồ sơ con.
   - Migration **`005`**: mở rộng CHECK constraint `private.course_problem` thêm `'lever'`, `'eclipse'`, `'separation'`, `'water_cycle'`.
2. **`F-11-Chau-B2` (Ưu tiên 2):** mở rộng Khối 2–3 (+40 câu) & Khối 6–7 (+40 câu) + seed `draft` lên Supabase.
