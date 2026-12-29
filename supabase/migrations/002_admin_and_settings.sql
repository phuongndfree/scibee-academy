-- =====================================================================
-- SciBee Academy — Migration 002: Admin Portal, Staff Allowlist,
-- Global Site Settings & 2-Layer QA RLS Policies (Idempotent, zero-DROP)
-- Applied to Supabase project gnknstycuylfxrxvuowj
-- Security: NEVER uses user_metadata or auth.role().
-- Privileged helpers live in non-exposed `private` schema with
-- explicit search_path = '' and auth.uid() checks.
-- =====================================================================

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.staff_allowlist (
  email text primary key,
  role text not null check (role in ('admin', 'teacher_qa')),
  added_at timestamptz not null default now()
);

insert into private.staff_allowlist (email, role)
values ('phuongndfree@gmail.com', 'admin')
on conflict (email) do update set role = excluded.role;

create or replace function private.current_user_role()
returns text language sql stable security definer set search_path = '' as $$
  select case when auth.uid() is null then null else (select p.role from public.profiles p where p.id = auth.uid()) end;
$$;

create or replace function private.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(private.current_user_role() = 'admin', false);
$$;

create or replace function private.is_staff()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(private.current_user_role() in ('admin', 'teacher_qa'), false);
$$;

create or replace function private.bootstrap_staff_profile()
returns text language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid; v_email text; v_role text;
begin
  v_uid := auth.uid();
  if v_uid is null then return null; end if;
  select u.email into v_email from auth.users u where u.id = v_uid;
  select s.role into v_role from private.staff_allowlist s where lower(s.email) = lower(coalesce(v_email, ''));
  if v_role is null then v_role := 'household'; end if;
  insert into public.profiles (id, full_name, role)
  values (v_uid, split_part(coalesce(v_email, ''), '@', 1), v_role)
  on conflict (id) do update
    set role = case when v_role in ('admin', 'teacher_qa') then v_role else public.profiles.role end;
  return (select p.role from public.profiles p where p.id = v_uid);
end; $$;

revoke all on function private.current_user_role() from public, anon;
revoke all on function private.is_admin() from public, anon;
revoke all on function private.is_staff() from public, anon;
revoke all on function private.bootstrap_staff_profile() from public, anon;

grant usage on schema private to authenticated;
grant execute on function private.current_user_role() to authenticated;
grant execute on function private.is_admin() to authenticated;
grant execute on function private.is_staff() to authenticated;
grant execute on function private.bootstrap_staff_profile() to authenticated;

create or replace function public.bootstrap_my_staff_profile()
returns text language sql security invoker set search_path = '' as $$
  select private.bootstrap_staff_profile();
$$;

create or replace function public.get_my_staff_role()
returns text language sql stable security invoker set search_path = '' as $$
  select p.role from public.profiles p where p.id = auth.uid();
$$;

revoke all on function public.bootstrap_my_staff_profile() from public, anon;
grant execute on function public.bootstrap_my_staff_profile() to authenticated;
revoke all on function public.get_my_staff_role() from public, anon;
grant execute on function public.get_my_staff_role() to authenticated;

create or replace function private.prevent_role_escalation()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if current_user in ('authenticated', 'anon') and not private.is_admin() then
    if tg_op = 'INSERT' and new.role <> 'household' then new.role := 'household';
    elsif tg_op = 'UPDATE' and new.role is distinct from old.role then raise exception 'Only admin can change user roles';
    end if;
  end if;
  return new;
end; $$;

revoke all on function private.prevent_role_escalation() from public, anon, authenticated;

do $$ begin
  if not exists (select 1 from pg_trigger where tgname = 'trg_prevent_role_escalation') then
    create trigger trg_prevent_role_escalation
      before insert or update on public.profiles
      for each row execute function private.prevent_role_escalation();
  end if;
end $$;

create table if not exists public.site_settings (
  id text primary key default 'default' check (id = 'default'),
  brand_name text not null,
  tagline text not null,
  zalo_phone text not null default '',
  zalo_group_url text not null default '',
  contact_email text not null default '',
  bank_json jsonb not null,
  pricing_json jsonb not null,
  expert_json jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles(id) on delete set null
);

insert into public.site_settings (id, brand_name, tagline, zalo_phone, zalo_group_url, contact_email, bank_json, pricing_json, expert_json)
values (
  'default',
  'SciBee Academy',
  'Khoa học Quốc tế Song ngữ Tương tác · Khối 4–5',
  '',
  '',
  'phuongndfree@gmail.com',
  jsonb_build_object('name','VPBank','code','VPB','accountNumber','906288528','accountNameAscii','HO KINH DOANH SACH APP ANBEE','accountNameDisplay','Hộ kinh doanh sách APP ANBEE'),
  jsonb_build_object('earlyBird',249000,'listPrice',399000,'bundleTwo',699000,'earlyBirdDeadline','08/01/2027'),
  jsonb_build_object('name','Cố vấn Khoa học & AI (Cập nhật hồ sơ)','title','Nhà nghiên cứu AI · Chuyên gia Mô phỏng 3D & Machine Learning','institution','Đại học Văn Lang · Từng nghiên cứu tại Đức','bio','Định hướng học thuật: giúp học sinh hiểu sâu bản chất hiện tượng khoa học qua mô phỏng tương tác và câu hỏi suy luận bậc cao (HOTS), không học vẹt.','highlights',jsonb_build_array('Công bố khoa học quốc tế trong lĩnh vực AI & Simulation','Từng nghiên cứu và làm việc học thuật tại Đức','Thẩm định chuyên môn cuối cho ngân hàng câu hỏi SciBee'))
) on conflict (id) do nothing;

alter table public.site_settings enable row level security;
grant select on public.site_settings to anon, authenticated;
grant insert, update on public.site_settings to authenticated;
grant select, update on public.orders to authenticated;
grant select, delete on public.leads to authenticated;
grant select on public.exam_attempts to authenticated;
grant select, update on public.bug_reports to authenticated;
grant insert, update, delete on public.questions to authenticated;
grant insert, update, delete on public.glossary_terms to authenticated;
grant insert, update on public.skill_nodes to authenticated;

do $$ begin
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='site_settings' and policyname='Public read site settings') then
    create policy "Public read site settings" on public.site_settings for select to anon, authenticated using (true);
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='site_settings' and policyname='Admin insert site settings') then
    create policy "Admin insert site settings" on public.site_settings for insert to authenticated with check ((select private.is_admin()));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='site_settings' and policyname='Admin update site settings') then
    create policy "Admin update site settings" on public.site_settings for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='orders' and policyname='Admin read orders') then
    create policy "Admin read orders" on public.orders for select to authenticated using ((select private.is_admin()));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='orders' and policyname='Admin update orders') then
    create policy "Admin update orders" on public.orders for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='leads' and policyname='Admin read leads') then
    create policy "Admin read leads" on public.leads for select to authenticated using ((select private.is_admin()));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='leads' and policyname='Admin delete leads') then
    create policy "Admin delete leads" on public.leads for delete to authenticated using ((select private.is_admin()));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='exam_attempts' and policyname='Staff read exam attempts') then
    create policy "Staff read exam attempts" on public.exam_attempts for select to authenticated using ((select private.is_staff()));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='bug_reports' and policyname='Staff read bug reports') then
    create policy "Staff read bug reports" on public.bug_reports for select to authenticated using ((select private.is_staff()));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='bug_reports' and policyname='Staff update bug reports') then
    create policy "Staff update bug reports" on public.bug_reports for update to authenticated using ((select private.is_staff())) with check ((select private.is_staff()));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='questions' and policyname='Staff read all questions') then
    create policy "Staff read all questions" on public.questions for select to authenticated using ((select private.is_staff()));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='questions' and policyname='Staff insert questions (admin for approved)') then
    create policy "Staff insert questions (admin for approved)" on public.questions for insert to authenticated with check ((select private.is_staff()) and (qa_status <> 'approved' or (select private.is_admin())));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='questions' and policyname='Staff update questions (admin for approved)') then
    create policy "Staff update questions (admin for approved)" on public.questions for update to authenticated using ((select private.is_staff())) with check ((select private.is_staff()) and (qa_status <> 'approved' or (select private.is_admin())));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='questions' and policyname='Admin delete questions') then
    create policy "Admin delete questions" on public.questions for delete to authenticated using ((select private.is_admin()));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='glossary_terms' and policyname='Staff insert glossary') then
    create policy "Staff insert glossary" on public.glossary_terms for insert to authenticated with check ((select private.is_staff()));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='glossary_terms' and policyname='Staff update glossary') then
    create policy "Staff update glossary" on public.glossary_terms for update to authenticated using ((select private.is_staff())) with check ((select private.is_staff()));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='glossary_terms' and policyname='Admin delete glossary') then
    create policy "Admin delete glossary" on public.glossary_terms for delete to authenticated using ((select private.is_admin()));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='skill_nodes' and policyname='Staff insert skill nodes') then
    create policy "Staff insert skill nodes" on public.skill_nodes for insert to authenticated with check ((select private.is_staff()));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='skill_nodes' and policyname='Staff update skill nodes') then
    create policy "Staff update skill nodes" on public.skill_nodes for update to authenticated using ((select private.is_staff())) with check ((select private.is_staff()));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='profiles' and policyname='Admin read all profiles') then
    create policy "Admin read all profiles" on public.profiles for select to authenticated using ((select private.is_admin()));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='profiles' and policyname='Admin update all profiles') then
    create policy "Admin update all profiles" on public.profiles for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
  end if;
end $$;

create index if not exists idx_leads_created on public.leads (created_at desc);
create index if not exists idx_bug_reports_status_created on public.bug_reports (status, created_at desc);
