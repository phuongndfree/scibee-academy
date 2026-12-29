-- APPLIED TO SUPABASE PROJECT gnknstycuylfxrxvuowj via init_atomic_skill_graph
-- DO NOT MODIFY THIS FILE. Add incremental migrations as 002_*.sql, 003_*.sql, etc.

-- =====================================================================
-- SciBee Academy — Hardened Atomic Skill Graph Schema (Supabase Postgres)
-- Scales from Wave 1 (550 Qs, G4–5) to Full K–12 (17,000+ Qs)
-- =====================================================================

create extension if not exists "pgcrypto";

-- 1. Profiles (1 household account, optional child profiles & PIN)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  zalo_phone text,
  parent_pin_hash text,
  role text not null default 'household' check (role in ('household', 'teacher_qa', 'admin')),
  ref_code_used text,
  created_at timestamptz not null default now()
);

-- 2. Children profiles for Family Plan
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.profiles(id) on delete cascade,
  display_name text not null,
  grade smallint not null check (grade between 1 and 12),
  total_stars integer not null default 0,
  streak_days integer not null default 0,
  streak_freezes integer not null default 2,
  created_at timestamptz not null default now()
);

-- 3. Atomic Skill Nodes (K–12 x 5 Strands)
create table if not exists public.skill_nodes (
  id text primary key,
  grade smallint not null check (grade between 1 and 12),
  strand text not null check (strand in ('physics', 'biology', 'chemistry', 'earth', 'space')),
  title_en text not null,
  title_vi text not null,
  curriculum_tags text[] not null default '{}',
  method_card_md text,
  created_at timestamptz not null default now()
);

-- 4. Controlled Glossary (Prevents inconsistent translations)
create table if not exists public.glossary_terms (
  term text primary key,
  ipa text not null default '',
  vi text not null,
  strand text not null,
  explain_vi text not null,
  example_vi text not null default '',
  audio_url text,
  updated_at timestamptz not null default now()
);

-- 5. Question Bank (1 Question -> Many Curricula / Exams)
create table if not exists public.questions (
  id text primary key,
  skill_node_id text not null references public.skill_nodes(id),
  grade smallint not null check (grade between 1 and 12),
  strand text not null check (strand in ('physics', 'biology', 'chemistry', 'earth', 'space')),
  level text not null check (level in ('L1', 'L2', 'L3')),
  curriculum_tags text[] not null default '{}',
  lane text not null default 'human_ai' check (lane in ('code_param', 'human_ai')),
  stem_en text not null,
  stem_vi text not null,
  options_json jsonb not null,
  correct_key char(1) not null check (correct_key in ('A', 'B', 'C', 'D')),
  distractors_json jsonb not null,
  vocab_keys text[] not null default '{}',
  socratic_json jsonb not null default '[]'::jsonb,
  svg_markup text,
  lab_id text,
  audit_source text not null default '',
  qa_status text not null default 'draft' check (qa_status in ('draft', 'teacher_reviewed', 'approved')),
  approved_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

-- 6. Exam Attempts & Analytics
create table if not exists public.exam_attempts (
  id uuid primary key default gen_random_uuid(),
  household_id uuid references public.profiles(id) on delete set null,
  student_id uuid references public.students(id) on delete set null,
  exam_mode text not null,
  scoring_mode text not null,
  answers_json jsonb not null,
  score numeric(6,2) not null,
  max_score numeric(6,2) not null,
  duration_sec integer not null,
  created_at timestamptz not null default now()
);

-- 7. Wrong Items (Spaced Repetition / "Phòng thí nghiệm lỗi sai")
create table if not exists public.wrong_items (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  question_id text not null references public.questions(id),
  wrong_count integer not null default 1,
  consecutive_correct integer not null default 0,
  status text not null default 'active' check (status in ('active', 'mastered')),
  next_review_at timestamptz not null default (now() + interval '2 days'),
  updated_at timestamptz not null default now(),
  unique(student_id, question_id)
);

-- 8. "Thám tử Khoa học" Bug Bounty Reports
create table if not exists public.bug_reports (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references public.students(id) on delete set null,
  question_id text not null references public.questions(id),
  category text not null check (category in ('answer', 'typo', 'diagram', 'other')),
  note text not null,
  stars_awarded integer not null default 0,
  status text not null default 'open' check (status in ('open', 'verified', 'rejected')),
  created_at timestamptz not null default now()
);

-- 9. Leads (Zalo / Landing Capture)
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  parent_name text not null,
  zalo_phone text not null,
  child_grade text not null,
  source text not null default 'web_home',
  ref_code text,
  created_at timestamptz not null default now()
);

-- 10. Orders (VietQR Auto-Activation via SePay / Casso Webhook)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text unique not null,
  household_id uuid references public.profiles(id) on delete set null,
  parent_name text not null,
  zalo_phone text not null,
  child_grade text not null,
  package_code text not null default 'G45_VANDA_IKSC_EARLYBIRD',
  amount integer not null,
  ref_code text,
  status text not null default 'pending_transfer' check (status in ('pending_transfer', 'paid', 'activated', 'refunded')),
  webhook_tx_id text unique,
  activated_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

-- Indexes on hot query paths
create index if not exists idx_questions_filter on public.questions (strand, grade, qa_status);
create index if not exists idx_questions_skill on public.questions (skill_node_id);
create index if not exists idx_orders_code on public.orders (order_code);
create index if not exists idx_orders_status_created on public.orders (status, created_at desc);
create index if not exists idx_exam_attempts_created on public.exam_attempts (created_at desc);
create index if not exists idx_students_household on public.students (household_id);
create index if not exists idx_wrong_items_student on public.wrong_items (student_id, status, next_review_at);
create index if not exists idx_bug_reports_question on public.bug_reports (question_id);

-- Explicit schema & table grants for Data API (paired with RLS below)
grant usage on schema public to anon, authenticated;
grant select on public.skill_nodes, public.glossary_terms, public.questions to anon, authenticated;
grant insert on public.leads, public.orders, public.exam_attempts, public.bug_reports to anon, authenticated;
grant select, insert, update on public.profiles, public.students, public.wrong_items to authenticated;
grant delete on public.wrong_items to authenticated;

-- Enable Row Level Security on EVERY table in public
alter table public.profiles enable row level security;
alter table public.students enable row level security;
alter table public.skill_nodes enable row level security;
alter table public.glossary_terms enable row level security;
alter table public.questions enable row level security;
alter table public.exam_attempts enable row level security;
alter table public.wrong_items enable row level security;
alter table public.bug_reports enable row level security;
alter table public.leads enable row level security;
alter table public.orders enable row level security;

-- Public read-only catalog policies
drop policy if exists "Public read skill nodes" on public.skill_nodes;
create policy "Public read skill nodes"
  on public.skill_nodes for select
  to anon, authenticated
  using (true);

drop policy if exists "Public read glossary terms" on public.glossary_terms;
create policy "Public read glossary terms"
  on public.glossary_terms for select
  to anon, authenticated
  using (true);

drop policy if exists "Public read approved questions" on public.questions;
create policy "Public read approved questions"
  on public.questions for select
  to anon, authenticated
  using (qa_status = 'approved');

-- Anonymous-friendly write-only submission policies (NO public SELECT on PII!)
drop policy if exists "Submit lead" on public.leads;
create policy "Submit lead"
  on public.leads for insert
  to anon, authenticated
  with check (length(trim(zalo_phone)) >= 8);

drop policy if exists "Submit presale order" on public.orders;
create policy "Submit presale order"
  on public.orders for insert
  to anon, authenticated
  with check (length(trim(order_code)) >= 4 and amount > 0);

drop policy if exists "Submit exam attempt" on public.exam_attempts;
create policy "Submit exam attempt"
  on public.exam_attempts for insert
  to anon, authenticated
  with check (max_score > 0);

drop policy if exists "Submit bug report" on public.bug_reports;
create policy "Submit bug report"
  on public.bug_reports for insert
  to anon, authenticated
  with check (length(trim(note)) >= 3);

-- Authenticated household ownership policies
drop policy if exists "Read own profile" on public.profiles;
create policy "Read own profile"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "Insert own profile" on public.profiles;
create policy "Insert own profile"
  on public.profiles for insert
  to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "Update own profile" on public.profiles;
create policy "Update own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

drop policy if exists "Read own students" on public.students;
create policy "Read own students"
  on public.students for select
  to authenticated
  using ((select auth.uid()) = household_id);

drop policy if exists "Insert own students" on public.students;
create policy "Insert own students"
  on public.students for insert
  to authenticated
  with check ((select auth.uid()) = household_id);

drop policy if exists "Update own students" on public.students;
create policy "Update own students"
  on public.students for update
  to authenticated
  using ((select auth.uid()) = household_id)
  with check ((select auth.uid()) = household_id);

drop policy if exists "Read own wrong items" on public.wrong_items;
create policy "Read own wrong items"
  on public.wrong_items for select
  to authenticated
  using (
    exists (
      select 1 from public.students s
      where s.id = wrong_items.student_id
        and s.household_id = (select auth.uid())
    )
  );

drop policy if exists "Insert own wrong items" on public.wrong_items;
create policy "Insert own wrong items"
  on public.wrong_items for insert
  to authenticated
  with check (
    exists (
      select 1 from public.students s
      where s.id = wrong_items.student_id
        and s.household_id = (select auth.uid())
    )
  );

drop policy if exists "Update own wrong items" on public.wrong_items;
create policy "Update own wrong items"
  on public.wrong_items for update
  to authenticated
  using (
    exists (
      select 1 from public.students s
      where s.id = wrong_items.student_id
        and s.household_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.students s
      where s.id = wrong_items.student_id
        and s.household_id = (select auth.uid())
    )
  );

drop policy if exists "Delete own wrong items" on public.wrong_items;
create policy "Delete own wrong items"
  on public.wrong_items for delete
  to authenticated
  using (
    exists (
      select 1 from public.students s
      where s.id = wrong_items.student_id
        and s.household_id = (select auth.uid())
    )
  );
