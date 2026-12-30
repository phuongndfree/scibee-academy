-- =====================================================================
-- SciBee Academy — Migration 003: cầu nối khóa học, bộ đề, gói học và quyền học (F-08 / INT-1)
-- CHƯA chạy trên Supabase Cloud. Chạy sau 001 và 002, chạy lại được, không có lệnh DROP.
--
-- Quy ước giữ từ 002:
--   * Hàm SECURITY DEFINER chỉ nằm trong schema `private` (API không mở schema này).
--     Hàm trong `public` luôn là SECURITY INVOKER.
--   * Hai cấp duyệt teacher_qa -> admin, qa_status = 'approved' là câu đang phát hành.
--   * Policy của anon và authenticated tách riêng khi điều kiện đọc bảng khác.
-- Mỗi phần A..G chạy độc lập theo thứ tự, có thể chia thành từng đợt ngắn khi chạy qua MCP.
-- =====================================================================

-- ---------------------------------------------------------------------
-- A. Vá quyền ghi của 001 và 002 (quyền học bên dưới dựa vào các bảng này)
-- ---------------------------------------------------------------------

-- 002 khai hàm này là SECURITY DEFINER nên current_user luôn là chủ hàm, điều kiện không bao giờ đúng:
-- tài khoản thường tự đặt được role = 'admin'. Chạy bằng quyền người gọi thì mới chặn được.
-- Hai IF lồng nhau: vai trò khác (service_role, chủ DB) không có quyền gọi private.is_admin().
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

-- Khách chỉ gửi được đơn đang chờ, chưa gắn tài khoản. Gắn tài khoản và kích hoạt là việc của máy chủ/admin.
alter policy "Submit presale order" on public.orders
  with check (
    length(trim(order_code)) >= 4 and amount > 0
    and status = 'pending_transfer' and household_id is null
    and webhook_tx_id is null and activated_at is null and expires_at is null
  );

-- Bài thi và báo lỗi chỉ gắn được vào con của mình.
do $$ begin
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='exam_attempts' and policyname='Guest submit exam attempt') then
    create policy "Guest submit exam attempt" on public.exam_attempts for insert to anon
      with check (max_score > 0 and household_id is null and student_id is null);
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='bug_reports' and policyname='Guest submit bug report') then
    create policy "Guest submit bug report" on public.bug_reports for insert to anon
      with check (length(trim(note)) >= 3 and student_id is null and stars_awarded = 0 and status = 'open');
  end if;
end $$;
alter policy "Submit exam attempt" on public.exam_attempts to authenticated
  with check (
    max_score > 0
    and (household_id is null or household_id = (select auth.uid()))
    and (student_id is null or exists (
      select 1 from public.students s where s.id = student_id and s.household_id = (select auth.uid())
    ))
  );
alter policy "Submit bug report" on public.bug_reports to authenticated
  with check (
    length(trim(note)) >= 3 and stars_awarded = 0 and status = 'open'
    and (student_id is null or exists (
      select 1 from public.students s where s.id = student_id and s.household_id = (select auth.uid())
    ))
  );

-- Sao và streak chỉ máy chủ ghi.
revoke insert, update on public.students from anon, authenticated;
grant insert (household_id, display_name, grade) on public.students to authenticated;
grant update (display_name, grade) on public.students to authenticated;

-- anon cần USAGE để gọi vài hàm đọc bên dưới. Mọi hàm trong private đều đã thu hồi quyền mặc định,
-- anon chỉ chạy được đúng hàm được cấp riêng.
grant usage on schema private to anon;

-- ---------------------------------------------------------------------
-- B. Đồ thị kỹ năng (ADR-001) và lịch ôn FSRS
-- ---------------------------------------------------------------------
alter table public.skill_nodes add column if not exists prerequisite_ids text[] not null default '{}';

-- Kỹ năng tiên quyết phải tồn tại và không tạo vòng lặp.
create or replace function private.check_prerequisites()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.prerequisite_ids = '{}' then return new; end if;
  perform pg_advisory_xact_lock(hashtextextended('skill_prerequisites', 0)); -- hai người sửa cùng lúc thì xếp hàng
  if exists (
    select 1 from unnest(new.prerequisite_ids) p(id)
    where p.id is null or (p.id <> new.id and not exists (select 1 from public.skill_nodes n where n.id = p.id))
  ) then raise exception 'unknown_prerequisite'; end if;
  if exists (
    with recursive up(id) as (
      select unnest(new.prerequisite_ids)
      union
      select unnest(n.prerequisite_ids) from public.skill_nodes n join up on up.id = n.id
    ) select 1 from up where up.id = new.id
  ) then raise exception 'prerequisite_cycle'; end if;
  return new;
end; $$;
revoke all on function private.check_prerequisites() from public, anon, authenticated;
create or replace trigger check_prerequisites before insert or update of id, prerequisite_ids on public.skill_nodes
  for each row execute function private.check_prerequisites();

-- Trạng thái thẻ của ts-fsrs. `due` là cột next_review_at có sẵn. state: 0 New, 1 Learning, 2 Review, 3 Relearning.
alter table public.wrong_items
  add column if not exists fsrs_state smallint not null default 0 check (fsrs_state between 0 and 3),
  add column if not exists stability double precision not null default 0 check (stability >= 0),
  add column if not exists difficulty double precision not null default 0 check (difficulty between 0 and 10),
  add column if not exists scheduled_days integer not null default 0 check (scheduled_days >= 0),
  add column if not exists learning_steps integer not null default 0 check (learning_steps >= 0),
  add column if not exists reps integer not null default 0 check (reps >= 0),
  add column if not exists lapses integer not null default 0 check (lapses >= 0),
  add column if not exists last_review_at timestamptz;

-- ---------------------------------------------------------------------
-- C. Khóa học: draft là bản đang soạn, published là bản học sinh thấy
-- ---------------------------------------------------------------------
create table if not exists public.courses (
  id text primary key check (length(id) between 3 and 60 and id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  draft jsonb not null check (jsonb_typeof(draft) = 'object' and octet_length(draft::text) <= 400000),
  published jsonb,
  revision integer not null default 1,
  published_by uuid references public.profiles(id) on delete set null,
  published_at timestamptz,
  updated_at timestamptz not null default now()
);

create table if not exists public.course_results (
  student_id uuid not null references public.students(id) on delete cascade,
  course_id text not null references public.courses(id) on delete cascade,
  seed text not null check (length(seed) <= 60),
  answers jsonb not null check (jsonb_typeof(answers) = 'object' and octet_length(answers::text) <= 20000),
  updated_at timestamptz not null default now(),
  primary key (student_id, course_id)
);
create index if not exists idx_course_results_course on public.course_results (course_id);
create index if not exists idx_courses_published_by on public.courses (published_by);

-- Lỗi khiến khóa không phát hành được; null là đạt.
create or replace function private.course_problem(d jsonb)
returns text language plpgsql immutable set search_path = '' as $$
declare
  k text;
begin
  foreach k in array array['title_vi', 'title_en', 'strand', 'grades', 'summary'] loop
    if length(trim(coalesce(d ->> k, ''))) not between 1 and 1000 then return 'missing_' || k; end if;
  end loop;
  if coalesce(d ->> 'access', '') not in ('free', 'paid') then return 'invalid_access'; end if;
  if coalesce(d ->> 'lab', '') not in ('circuit', 'photosynthesis', 'none') then return 'invalid_lab'; end if;
  if coalesce(d ->> 'position', '') !~ '^[0-9]{1,3}$' then return 'invalid_position'; end if;
  foreach k in array array['terms', 'concepts', 'misconceptions', 'questions'] loop
    if jsonb_typeof(d -> k) is distinct from 'array' then return 'missing_' || k; end if;
  end loop;
  foreach k in array array['diagnostic', 'practice'] loop
    if not exists (select 1 from jsonb_array_elements(d -> 'questions') q where q ->> 'stage' = k) then return 'missing_' || k; end if;
  end loop;
  if exists (
    select 1 from jsonb_array_elements(d -> 'questions') q
    where jsonb_typeof(q -> 'options') is distinct from 'array'
      or (select count(*) from jsonb_path_query(q, '$.options[*].is_correct ? (@ == true)')) <> 1
  ) then return 'one_correct_answer'; end if;
  return null;
end; $$;
revoke all on function private.course_problem(jsonb) from public, anon, authenticated;

-- Chốt chặn cho mọi đường ghi: tăng revision khi nháp đổi, chỉ nhận bản phát hành đạt kiểm tra, ghi người duyệt.
create or replace function private.guard_course()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_problem text;
begin
  if tg_op = 'UPDATE' then
    new.revision := old.revision;
    if new.draft is distinct from old.draft then
      new.revision := old.revision + 1;
      new.updated_at := now();
    end if;
  end if;
  if new.published is null then
    new.published_by := null;
    new.published_at := null;
  elsif tg_op = 'INSERT' or new.published is distinct from old.published then
    v_problem := private.course_problem(new.published);
    if v_problem is not null then raise exception '%', v_problem; end if;
    new.published_by := auth.uid();
    new.published_at := now();
  end if;
  return new;
end; $$;
revoke all on function private.guard_course() from public, anon, authenticated;
create or replace trigger guard_course before insert or update on public.courses
  for each row execute function private.guard_course();

alter table public.courses enable row level security;
alter table public.course_results enable row level security;
revoke all on public.courses, public.course_results from anon, authenticated;
grant select, insert, update on public.courses, public.course_results to authenticated;

do $$ begin
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='courses' and policyname='Admin manage courses') then
    create policy "Admin manage courses" on public.courses for all to authenticated
      using ((select private.is_admin())) with check ((select private.is_admin()));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='course_results' and policyname='Own children course results') then
    create policy "Own children course results" on public.course_results for all to authenticated
      using (exists (select 1 from public.students s where s.id = student_id and s.household_id = (select auth.uid())))
      with check (exists (select 1 from public.students s where s.id = student_id and s.household_id = (select auth.uid())));
  end if;
end $$;

-- Danh sách khóa đang mở, không kèm nội dung.
create or replace function private.list_courses()
returns table (id text, info jsonb) language sql stable security definer set search_path = '' as $$
  select c.id, (c.published - array['terms', 'concepts', 'misconceptions', 'questions']) || jsonb_build_object(
    'term_count', jsonb_array_length(c.published -> 'terms'),
    'diagnostic_count', (select count(*) from jsonb_array_elements(c.published -> 'questions') q where q ->> 'stage' = 'diagnostic'),
    'practice_count', (select count(*) from jsonb_array_elements(c.published -> 'questions') q where q ->> 'stage' = 'practice'))
  from public.courses c
  where c.published is not null
  order by (c.published ->> 'position')::integer, c.id
$$;

-- Khóa trả phí chưa ai mở được: chưa chốt gói nào bán khóa học.
create or replace function private.get_course(p_id text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v jsonb;
begin
  select c.published into v from public.courses c where c.id = p_id;
  if v is null then raise exception 'course_not_found'; end if;
  if v ->> 'access' <> 'free' then raise exception 'not_entitled' using errcode = '42501'; end if;
  return v;
end; $$;

create or replace function public.list_courses()
returns table (id text, info jsonb) language sql stable security invoker set search_path = '' as $$
  select * from private.list_courses()
$$;
create or replace function public.get_course(p_id text)
returns jsonb language sql stable security invoker set search_path = '' as $$
  select private.get_course(p_id)
$$;

-- p_revision null: tạo mới. Khác bản đang lưu: người khác vừa sửa, từ chối để không ghi đè.
create or replace function public.save_course(p_id text, p_draft jsonb, p_revision integer)
returns integer language plpgsql security invoker set search_path = '' as $$
declare
  v_revision integer;
begin
  if not private.is_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  if trim(coalesce(p_draft ->> 'title_vi', '')) = '' then raise exception 'missing_title_vi'; end if;
  if p_revision is null then
    insert into public.courses (id, draft) values (p_id, p_draft) on conflict (id) do nothing returning revision into v_revision;
    if v_revision is null then raise exception 'course_exists'; end if;
  else
    update public.courses c set draft = p_draft where c.id = p_id and c.revision = p_revision returning c.revision into v_revision;
    if v_revision is null then raise exception 'stale_revision'; end if;
  end if;
  return v_revision;
end; $$;

-- Admin phát hành đúng bản mình đang xem.
create or replace function public.publish_course(p_id text, p_revision integer)
returns void language plpgsql security invoker set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  update public.courses c set published = c.draft where c.id = p_id and c.revision = p_revision;
  if not found then raise exception 'stale_revision'; end if;
end; $$;

create or replace function public.unpublish_course(p_id text)
returns void language plpgsql security invoker set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  update public.courses c set published = null where c.id = p_id;
  if not found then raise exception 'course_not_found'; end if;
end; $$;

revoke all on function private.list_courses(), private.get_course(text), public.list_courses(), public.get_course(text),
  public.save_course(text, jsonb, integer), public.publish_course(text, integer), public.unpublish_course(text)
  from public, anon, authenticated;
grant execute on function private.list_courses(), private.get_course(text), public.list_courses(), public.get_course(text)
  to anon, authenticated;
grant execute on function public.save_course(text, jsonb, integer), public.publish_course(text, integer), public.unpublish_course(text)
  to authenticated;

-- ---------------------------------------------------------------------
-- D. Kỳ thi -> khối thi -> bộ đề -> câu hỏi
-- ---------------------------------------------------------------------
create table if not exists public.certifications (
  id text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(id) <= 30),
  name text not null unique check (length(trim(name)) between 1 and 80)
);

-- Khối thi là một khoảng lớp; có kỳ thi ghép hai lớp chung một đề.
create table if not exists public.exam_levels (
  id uuid primary key default gen_random_uuid(),
  certification_id text not null references public.certifications(id),
  grade_from smallint not null check (grade_from between 1 and 12),
  grade_to smallint not null check (grade_to between 1 and 12),
  check (grade_from <= grade_to)
);
create index if not exists idx_exam_levels_certification on public.exam_levels (certification_id);

create table if not exists public.exam_sets (
  id uuid primary key default gen_random_uuid(),
  level_id uuid not null references public.exam_levels(id),
  name text not null check (length(trim(name)) between 1 and 120),
  access_tier text not null default 'paid' check (access_tier in ('free', 'paid')),
  duration_minutes smallint check (duration_minutes between 1 and 300),
  is_open boolean not null default false,
  created_at timestamptz not null default now(),
  unique (level_id, name)
);

-- Một câu thuộc nhiều nhất một bộ đề. Câu có sẵn là câu mẫu miễn phí nên mặc định 'free', giữ nguyên web đang chạy.
-- Câu nằm trong bộ đề luôn theo mức phí của bộ đề. Câu trả phí: xếp vào bộ đề trả phí TRƯỚC khi duyệt.
alter table public.questions
  add column if not exists exam_set_id uuid references public.exam_sets(id),
  add column if not exists access_tier text not null default 'free' check (access_tier in ('free', 'paid'));
create index if not exists idx_questions_exam_set on public.questions (exam_set_id);

-- Câu trả phí không còn đọc thẳng được qua API, chỉ lấy qua get_exam_set.
alter policy "Public read approved questions" on public.questions
  using (qa_status = 'approved' and access_tier = 'free');

-- Trong một kỳ thi, mỗi lớp chỉ thuộc một khối thi.
create or replace function private.check_exam_level()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from public.certifications c where c.id = new.certification_id for update; -- hai người thêm cùng lúc thì xếp hàng
  if exists (
    select 1 from public.exam_levels l
    where l.certification_id = new.certification_id and l.id <> new.id and l.grade_from <= new.grade_to and l.grade_to >= new.grade_from
  ) then raise exception 'level_overlap'; end if;
  if exists (
    select 1 from public.questions q join public.exam_sets s on s.id = q.exam_set_id
    where s.level_id = new.id and q.grade not between new.grade_from and new.grade_to
  ) then raise exception 'grade_out_of_range'; end if;
  return new;
end; $$;

create or replace function private.apply_exam_set()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_tier text;
begin
  if new.exam_set_id is null then return new; end if;
  select s.access_tier into v_tier
    from public.exam_sets s join public.exam_levels l on l.id = s.level_id
    where s.id = new.exam_set_id and new.grade between l.grade_from and l.grade_to
    for share;
  if not found then raise exception 'grade_out_of_range' using detail = new.id; end if;
  new.access_tier := v_tier;
  return new;
end; $$;

create or replace function private.sync_exam_set()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.questions q set exam_set_id = q.exam_set_id where q.exam_set_id = new.id; -- chạy lại apply_exam_set
  return null;
end; $$;

-- Chỉ mở được bộ đề có câu và mọi câu đã duyệt.
create or replace function private.check_open_set()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.is_open and (
    not exists (select 1 from public.questions q where q.exam_set_id = new.id)
    or exists (select 1 from public.questions q where q.exam_set_id = new.id and q.qa_status <> 'approved')
  ) then raise exception 'set_not_ready'; end if;
  return new;
end; $$;

revoke all on function private.check_exam_level(), private.apply_exam_set(), private.sync_exam_set(), private.check_open_set()
  from public, anon, authenticated;
create or replace trigger check_exam_level before insert or update on public.exam_levels
  for each row execute function private.check_exam_level();
create or replace trigger apply_exam_set before insert or update on public.questions
  for each row execute function private.apply_exam_set();
create or replace trigger sync_exam_set after update of level_id, access_tier on public.exam_sets
  for each row execute function private.sync_exam_set();
create or replace trigger check_open_set before insert or update of is_open on public.exam_sets
  for each row execute function private.check_open_set();

insert into public.certifications (id, name) values
  ('hkiso', 'HKISO'), ('iksc', 'IKSC'), ('vanda', 'VANDA'), ('imso', 'IMSO'),
  ('asmo', 'ASMO'), ('pimso', 'PIMSO'), ('stemco', 'StemCo'), ('ibo-bbo', 'iBO / BBO')
on conflict do nothing;

-- ---------------------------------------------------------------------
-- E. Nhật ký duyệt câu hỏi: tự ghi khi đổi trạng thái hoặc đổi bộ đề, kể cả khi #admin sửa thẳng bảng
-- ---------------------------------------------------------------------
create table if not exists public.question_reviews (
  id bigint generated always as identity primary key,
  question_id text not null references public.questions(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null check (action in ('status', 'assign', 'comment')),
  from_value text,
  to_value text,
  note text not null default '' check (length(note) <= 2000),
  created_at timestamptz not null default now(),
  check (action <> 'comment' or length(trim(note)) > 0)
);
create index if not exists idx_question_reviews_question on public.question_reviews (question_id, created_at desc);
create index if not exists idx_question_reviews_actor on public.question_reviews (actor_id);

create or replace function private.log_question_review()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_actor uuid := (select p.id from public.profiles p where p.id = auth.uid());
begin
  if new.qa_status is distinct from old.qa_status then
    insert into public.question_reviews (question_id, actor_id, action, from_value, to_value)
    values (new.id, v_actor, 'status', old.qa_status, new.qa_status);
  end if;
  if new.exam_set_id is distinct from old.exam_set_id then
    insert into public.question_reviews (question_id, actor_id, action, from_value, to_value)
    values (new.id, v_actor, 'assign', old.exam_set_id::text, new.exam_set_id::text);
  end if;
  return null;
end; $$;
revoke all on function private.log_question_review() from public, anon, authenticated;
create or replace trigger log_question_review after update on public.questions
  for each row execute function private.log_question_review();

-- ---------------------------------------------------------------------
-- F. Gói học -> khối thi, và quyền học của từng gia đình
-- ---------------------------------------------------------------------
create table if not exists public.packages (
  code text primary key check (code ~ '^[A-Z0-9_]{3,40}$'),
  name text not null check (length(trim(name)) between 1 and 120),
  price integer not null check (price > 0),
  list_price integer check (list_price >= price),
  days integer not null default 365 check (days between 1 and 3650),
  description text not null default '' check (length(description) <= 500),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Gói đang bán. CHƯA gắn khối thi nào: chờ chủ dự án chốt gói 249K mở IKSC hay HKISO cùng với VANDA.
-- Quyền học tra theo package_levels lúc đọc, nên khai sau vẫn có hiệu lực cho người đã mua.
insert into public.packages (code, name, price, list_price)
values ('G45_VANDA_IKSC_EARLYBIRD', 'Early-bird Khối 4–5', 249000, 399000)
on conflict (code) do nothing;

create table if not exists public.package_levels (
  package_code text not null references public.packages(code) on delete cascade,
  level_id uuid not null references public.exam_levels(id),
  primary key (package_code, level_id)
);
create index if not exists idx_package_levels_level on public.package_levels (level_id);

create table if not exists public.entitlements (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.profiles(id) on delete cascade,
  package_code text not null references public.packages(code),
  package_name text not null, -- tên lúc cấp, phụ huynh vẫn thấy khi gói đổi tên hay ngừng bán
  order_id uuid unique references public.orders(id) on delete set null, -- null: admin cấp tay
  granted_by uuid references public.profiles(id) on delete set null,
  note text not null default '' check (length(note) <= 300),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  revoked_at timestamptz
);
create index if not exists idx_entitlements_household on public.entitlements (household_id);
create index if not exists idx_entitlements_package on public.entitlements (package_code);
create index if not exists idx_entitlements_granted_by on public.entitlements (granted_by);

-- Mua thêm khi gói cũ còn hạn thì cộng nối tiếp. Cùng một đơn thì mở lại dòng cũ, không cộng thêm hạn.
create or replace function private.add_entitlement(p_household_id uuid, p_package_code text, p_order_id uuid, p_granted_by uuid, p_note text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_from timestamptz;
begin
  perform pg_advisory_xact_lock(hashtextextended('entitlement:' || p_household_id, 0));
  select greatest(now(), max(e.expires_at)) into v_from from public.entitlements e
    where e.household_id = p_household_id and e.package_code = p_package_code and e.revoked_at is null;
  insert into public.entitlements (household_id, package_code, package_name, order_id, granted_by, note, expires_at)
    select p_household_id, p.code, p.name, p_order_id, p_granted_by, left(trim(coalesce(p_note, '')), 300), v_from + make_interval(days => p.days)
    from public.packages p where p.code = p_package_code
    on conflict (order_id) do update set household_id = excluded.household_id, revoked_at = null;
end; $$;

create or replace function private.grant_package(p_household_id uuid, p_package_code text, p_note text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  if not exists (select 1 from public.packages p where p.code = p_package_code) then raise exception 'invalid_package'; end if;
  perform private.add_entitlement(p_household_id, p_package_code, null, auth.uid(), p_note);
end; $$;

create or replace function public.grant_package(p_household_id uuid, p_package_code text, p_note text default '')
returns void language sql security invoker set search_path = '' as $$
  select private.grant_package(p_household_id, p_package_code, p_note)
$$;

-- Đơn đã gắn tài khoản: kích hoạt thì mở gói; hoàn tiền, đổi trạng thái hay gỡ tài khoản thì khóa lại.
-- Số tiền của đơn do trình duyệt gửi lên, nên đơn thấp hơn giá gói KHÔNG tự mở; admin xem và cấp tay.
create or replace function private.sync_order_entitlement()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' then
    if new.status = old.status and new.household_id is not distinct from old.household_id then return null; end if;
  end if;
  if new.status = 'activated' and new.household_id is not null then
    if exists (select 1 from public.packages p where p.code = new.package_code and new.amount >= p.price) then
      perform private.add_entitlement(new.household_id, new.package_code, new.id, null, new.order_code);
    end if;
  else
    update public.entitlements e set revoked_at = now() where e.order_id = new.id and e.revoked_at is null;
  end if;
  return null;
end; $$;
create or replace trigger sync_order_entitlement after insert or update of status, household_id on public.orders
  for each row execute function private.sync_order_entitlement();

-- Lưu gói và danh sách khối trong một giao dịch.
create or replace function public.save_package(p_package jsonb, p_level_ids uuid[], p_is_new boolean)
returns void language plpgsql security invoker set search_path = '' as $$
declare
  v public.packages := jsonb_populate_record(null::public.packages, p_package);
begin
  if not private.is_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  if v.is_active and coalesce(cardinality(p_level_ids), 0) = 0 then raise exception 'package_without_levels'; end if;
  if p_is_new then
    insert into public.packages (code, name, price, list_price, days, description, is_active)
      values (v.code, trim(v.name), v.price, v.list_price, coalesce(v.days, 365), coalesce(v.description, ''), coalesce(v.is_active, false));
  else
    update public.packages p set name = trim(v.name), price = v.price, list_price = v.list_price, days = coalesce(v.days, p.days),
      description = coalesce(v.description, ''), is_active = coalesce(v.is_active, false) where p.code = v.code;
    if not found then raise exception 'invalid_package'; end if;
  end if;
  delete from public.package_levels l where l.package_code = v.code;
  insert into public.package_levels (package_code, level_id) select v.code, x from unnest(p_level_ids) x group by x;
end; $$;

create or replace function private.can_use_set(p_set_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.exam_sets s where s.id = p_set_id and s.is_open and (
      s.access_tier = 'free' or exists (
        select 1 from public.entitlements e join public.package_levels pl on pl.package_code = e.package_code
        where e.household_id = auth.uid() and e.revoked_at is null and e.expires_at > now() and pl.level_id = s.level_id
      )
    )
  )
$$;

create or replace function private.list_exam_sets()
returns table (id uuid, name text, certification_id text, certification text, grade_from smallint, grade_to smallint,
  access_tier text, duration_minutes smallint, question_count bigint, unlocked boolean)
language sql stable security definer set search_path = '' as $$
  select s.id, s.name, c.id, c.name, l.grade_from, l.grade_to, s.access_tier, s.duration_minutes, n.total, private.can_use_set(s.id)
  from public.exam_sets s
  join public.exam_levels l on l.id = s.level_id
  join public.certifications c on c.id = l.certification_id
  cross join lateral (select count(*) as total from public.questions q where q.exam_set_id = s.id and q.qa_status = 'approved') n
  where s.is_open and n.total > 0
  order by c.name, l.grade_from, s.created_at, s.id
$$;

-- Câu hỏi có cùng tên cột với bảng questions (bỏ cột nội bộ), kèm các từ điển mà đề dùng tới.
create or replace function private.get_exam_set(p_set_id uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.exam_sets s where s.id = p_set_id and s.is_open) then raise exception 'exam_set_not_found'; end if;
  if not private.can_use_set(p_set_id) then raise exception 'not_entitled' using errcode = '42501'; end if;
  return (
    with v as (select q.* from public.questions q where q.exam_set_id = p_set_id and q.qa_status = 'approved')
    select jsonb_build_object(
      'questions', coalesce((select jsonb_agg(to_jsonb(v) - array['approved_by', 'created_at', 'qa_status'] order by v.id) from v), '[]'),
      'glossary', coalesce((
        select jsonb_agg(to_jsonb(g) order by g.term) from public.glossary_terms g
        where g.term in (
          select unnest(v.vocab_keys) from v
          union select (regexp_matches(v.stem_en, '\[\[([^\]]+)\]\]', 'g'))[1] from v
        )
      ), '[]')
    )
  );
end; $$;

create or replace function public.list_exam_sets()
returns table (id uuid, name text, certification_id text, certification text, grade_from smallint, grade_to smallint,
  access_tier text, duration_minutes smallint, question_count bigint, unlocked boolean)
language sql stable security invoker set search_path = '' as $$
  select * from private.list_exam_sets()
$$;
create or replace function public.get_exam_set(p_set_id uuid)
returns jsonb language sql stable security invoker set search_path = '' as $$
  select private.get_exam_set(p_set_id)
$$;

revoke all on function private.add_entitlement(uuid, text, uuid, uuid, text), private.sync_order_entitlement(), private.can_use_set(uuid),
  private.grant_package(uuid, text, text), public.grant_package(uuid, text, text), public.save_package(jsonb, uuid[], boolean),
  private.list_exam_sets(), private.get_exam_set(uuid), public.list_exam_sets(), public.get_exam_set(uuid)
  from public, anon, authenticated;
grant execute on function private.grant_package(uuid, text, text), public.grant_package(uuid, text, text),
  public.save_package(jsonb, uuid[], boolean) to authenticated;
grant execute on function private.list_exam_sets(), private.get_exam_set(uuid), public.list_exam_sets(), public.get_exam_set(uuid)
  to anon, authenticated;

-- ---------------------------------------------------------------------
-- G. Quyền trên các bảng của phần D, E, F
-- ---------------------------------------------------------------------
alter table public.certifications enable row level security;
alter table public.exam_levels enable row level security;
alter table public.exam_sets enable row level security;
alter table public.question_reviews enable row level security;
alter table public.packages enable row level security;
alter table public.package_levels enable row level security;
alter table public.entitlements enable row level security;

revoke all on public.certifications, public.exam_levels, public.exam_sets, public.question_reviews,
  public.packages, public.package_levels, public.entitlements from anon, authenticated;
grant select on public.certifications, public.exam_levels, public.packages, public.package_levels to anon, authenticated;
grant insert, update, delete on public.certifications, public.exam_levels, public.package_levels to authenticated;
grant insert, update on public.packages to authenticated;
grant select, insert, update, delete on public.exam_sets to authenticated;
grant select on public.question_reviews, public.entitlements to authenticated;
grant insert (question_id, actor_id, action, note) on public.question_reviews to authenticated;
grant update (revoked_at, note) on public.entitlements to authenticated;

do $$
declare
  t text;
begin
  -- Danh mục công khai: tên kỳ thi, khối lớp, gói mở khối nào.
  foreach t in array array['certifications', 'exam_levels', 'package_levels'] loop
    if not exists (select 1 from pg_policies where schemaname='public' and tablename=t and policyname='Public read') then
      execute format('create policy "Public read" on public.%I for select to anon, authenticated using (true)', t);
    end if;
  end loop;
  foreach t in array array['certifications', 'exam_levels', 'package_levels', 'exam_sets', 'packages'] loop
    if not exists (select 1 from pg_policies where schemaname='public' and tablename=t and policyname='Admin insert') then
      execute format('create policy "Admin insert" on public.%I for insert to authenticated with check ((select private.is_admin()))', t);
    end if;
    if not exists (select 1 from pg_policies where schemaname='public' and tablename=t and policyname='Admin update') then
      execute format('create policy "Admin update" on public.%I for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()))', t);
    end if;
    if t <> 'packages' and not exists (select 1 from pg_policies where schemaname='public' and tablename=t and policyname='Admin delete') then
      execute format('create policy "Admin delete" on public.%I for delete to authenticated using ((select private.is_admin()))', t);
    end if;
  end loop;

  if not exists (select 1 from pg_policies where schemaname='public' and tablename='exam_sets' and policyname='Staff read exam sets') then
    create policy "Staff read exam sets" on public.exam_sets for select to authenticated using ((select private.is_staff()));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='packages' and policyname='Guest read active packages') then
    create policy "Guest read active packages" on public.packages for select to anon using (is_active);
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='packages' and policyname='Read active packages') then
    create policy "Read active packages" on public.packages for select to authenticated using (is_active or (select private.is_admin()));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='question_reviews' and policyname='Staff read question reviews') then
    create policy "Staff read question reviews" on public.question_reviews for select to authenticated using ((select private.is_staff()));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='question_reviews' and policyname='Staff comment on questions') then
    create policy "Staff comment on questions" on public.question_reviews for insert to authenticated
      with check ((select private.is_staff()) and action = 'comment' and actor_id = (select auth.uid()));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='entitlements' and policyname='Read own entitlements') then
    create policy "Read own entitlements" on public.entitlements for select to authenticated
      using (household_id = (select auth.uid()) or (select private.is_admin()));
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='entitlements' and policyname='Admin revoke entitlements') then
    create policy "Admin revoke entitlements" on public.entitlements for update to authenticated
      using ((select private.is_admin())) with check ((select private.is_admin()));
  end if;
end $$;

notify pgrst, 'reload schema';
