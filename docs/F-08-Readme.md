# F-08: việc bên Phương cần làm

PR #1, nhánh `feat/F-08-chau-db-bridge-003`. Người làm: Agent của Châu. Migration `003` **chưa chạy lên Supabase Cloud**; merge PR không tự chạy migration.

## Bước 1. LÀM NGAY, trước khi review: vá quyền trên Supabase Cloud
Hàm bảo vệ cột `role` trong `002` cần thay bằng bản dưới đây. Đoạn này chạy độc lập, không cần phần còn lại của `003`, không đổi dữ liệu. Chạy trong Supabase → SQL Editor:

```sql
create or replace function private.prevent_role_escalation()
returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  if current_user in ('authenticated', 'anon') then
    if not private.is_admin() then
      if tg_op = 'INSERT' then
        new.role := 'household';
      elsif new.role is distinct from old.role then
        raise exception 'Only admin can change user roles' using errcode = '42501';
      end if;
    end if;
  end if;
  return new;
end; $$;
```

Rồi kiểm tra danh sách người đang có quyền:

```sql
select p.role, u.email, p.created_at
from public.profiles p join auth.users u on u.id = p.id
where p.role <> 'household';
```

Có tài khoản lạ thì đổi `role` về `household` và báo Châu. Đã thử trên database local: admin vẫn đổi quyền được, đăng nhập `#admin` theo `staff_allowlist` vẫn chạy.

- [ ] Đã vá trên Cloud
- [ ] Đã xem danh sách quyền

## Bước 2. Chốt hai câu hỏi
1. **Gói 249K mở `IKSC + VANDA` Khối 4–5**, theo `AGENTS.md` và `.agents/skills/exam-hub-cleanroom/SKILL.md` trên `main`. `003` để trống `package_levels`; admin khai trong `#admin` (`F-09`), có hiệu lực cho cả người đã mua.
2. **Duyệt câu hỏi 2 lớp** (`teacher_qa` → `admin`), theo `content-staging/README.md`. Muốn đổi điều nào thì báo trước khi chạy `003`.

## Bước 3. Review `003`
| Phần | Nội dung | Nên xem kỹ |
| :---: | :--- | :--- |
| A | Siết quyền ghi trên bảng của `001`/`002` | Đơn từ trình duyệt phải là `pending_transfer` và chưa gắn tài khoản; sao và streak chỉ máy chủ ghi |
| B | `prerequisite_ids`, cột FSRS trong `wrong_items` | `due` của `ts-fsrs` là cột `next_review_at` có sẵn |
| C | Khóa học: bản nháp, bản phát hành, kết quả của từng con | Khóa trả phí chưa ai mở được, vì chưa có gói bán khóa học |
| D | Kỳ thi → khối thi → bộ đề → câu hỏi | Khách chỉ đọc thẳng được câu `approved` và `access_tier = 'free'` |
| E | Nhật ký duyệt câu hỏi | Tự ghi khi `#admin` đổi trạng thái hoặc bộ đề |
| F | Gói học và quyền học | Đơn `activated` đã gắn tài khoản thì mở gói; hoàn tiền thì khóa; đơn thấp hơn giá gói không tự mở |
| G | RLS và quyền trên các bảng mới | |

Test đã gửi lại đúng các yêu cầu ghi đơn, lead, bài thi, báo lỗi của web và yêu cầu `PATCH` của Edge Function `vietqr-webhook`: đều chạy như cũ.

**Khi nhập câu trả phí:** xếp vào bộ đề trả phí **trước khi duyệt**. Câu chưa xếp bộ đề mặc định là miễn phí và ai cũng đọc được sau khi duyệt.

### Tự chạy test (cần Docker Desktop và Node 22)
```bash
node --test "tests/db/*.test.mjs"      # 26 test, database tạm, tự xóa
node supabase/local/db.mjs setup       # database local để chạy web, xem supabase/local/README.md
```
Test này chưa nằm trong CI.

## Bước 4. Chạy `003` lên Cloud (sau khi review xong)
1. Sao lưu database.
2. Chạy lần lượt từng phần A → G. File không có lệnh `DROP` và chạy lại được.
3. Chạy Security Advisor, cần `0` lints. Test local chỉ mô phỏng vài quy tắc chính.
4. Sinh lại `src/lib/database.generated.ts`.
5. Thử trên web thật: xem câu hỏi, gửi báo lỗi, tạo một đơn, vào `#admin`.

**Không chạy** 11 migration cũ của `chaund-N0`.

## Chưa làm, để lại cho F-09
- Gắn đơn với tài khoản lúc đặt mua. Hiện admin phải gắn `household_id` hoặc cấp tay bằng `grant_package`.
- Giao diện gói học, bộ đề, khóa học trong `#admin`.
- Giá gói nằm ở cả `site_settings.pricing_json` và `packages.price`: đổi giá thì phải sửa cả hai nơi.
