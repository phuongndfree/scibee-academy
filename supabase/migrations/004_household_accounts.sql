-- =====================================================================
-- SciBee Academy — Migration 004: tài khoản gia đình (F-09 / INT-3)
-- CHƯA chạy trên Supabase Cloud. Chạy sau 003, chạy lại được, không có lệnh DROP.
-- =====================================================================

-- Phụ huynh đồng ý chính sách dữ liệu cá nhân bản nào, lúc nào (NĐ 13/2023).
alter table public.profiles
  add column if not exists consent_version text,
  add column if not exists consent_at timestamptz;

do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'students_name_length') then
    alter table public.students add constraint students_name_length check (length(trim(display_name)) between 1 and 60) not valid;
  end if;
end $$;

-- Người đang đăng nhập đặt mua thì đơn gắn luôn vào tài khoản của họ. Khách chưa đăng nhập có auth.uid() null
-- nên chỉ gửi được household_id trống. Quyền học chỉ mở khi đơn được kích hoạt và đủ tiền (xem 003).
alter policy "Submit presale order" on public.orders
  with check (
    length(trim(order_code)) >= 4 and amount > 0
    and status = 'pending_transfer' and (household_id is null or household_id = (select auth.uid()))
    and webhook_tx_id is null and activated_at is null and expires_at is null
  );

create index if not exists idx_orders_household on public.orders (household_id);
create index if not exists idx_exam_attempts_household on public.exam_attempts (household_id, created_at desc);

grant delete on public.students to authenticated;
do $$ begin
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='orders' and policyname='Read own orders') then
    create policy "Read own orders" on public.orders for select to authenticated using (household_id = (select auth.uid()));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='exam_attempts' and policyname='Read own exam attempts') then
    create policy "Read own exam attempts" on public.exam_attempts for select to authenticated using (household_id = (select auth.uid()));
  end if;
  -- Xóa hồ sơ con thì xóa luôn kết quả khóa học và lỗi sai của con; bài thi chỉ còn lại ở dạng ẩn danh trong nhà.
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='students' and policyname='Delete own students') then
    create policy "Delete own students" on public.students for delete to authenticated using (household_id = (select auth.uid()));
  end if;
end $$;

-- Admin tìm gia đình theo email, tên hoặc SĐT để cấp gói. Email nằm trong auth.users nên phải qua hàm.
create or replace function private.list_households(p_search text)
returns table (id uuid, email text, full_name text, zalo_phone text, student_count bigint, created_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
declare
  v_search text := lower(trim(coalesce(p_search, '')));
begin
  if not private.is_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  return query
    select p.id, u.email::text, p.full_name, p.zalo_phone,
      (select count(*) from public.students s where s.household_id = p.id), p.created_at
    from public.profiles p join auth.users u on u.id = p.id
    where v_search = '' or strpos(lower(concat_ws(' ', u.email::text, p.full_name, p.zalo_phone)), v_search) > 0
    order by p.created_at desc
    limit 50;
end; $$;

create or replace function public.list_households(p_search text default '')
returns table (id uuid, email text, full_name text, zalo_phone text, student_count bigint, created_at timestamptz)
language sql stable security invoker set search_path = '' as $$
  select * from private.list_households(p_search)
$$;
revoke all on function private.list_households(text), public.list_households(text) from public, anon, authenticated;
grant execute on function private.list_households(text), public.list_households(text) to authenticated;

notify pgrst, 'reload schema';
