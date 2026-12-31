-- =====================================================================
-- 008_exam_sets_inventory_and_reconstructed.sql
-- Exam Set Inventory, Structured Reconstruction Tracking (`reconstructed`,
-- `exam_slot`, `missing_reason`, `replaces_ref`), and Backfill of the
-- 221 existing `past_paper` questions into 16 honest, structured exam sets.
-- Zero-DROP, idempotent, RLS + search_path hardened.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Extend public.questions for set slots & reconstruction provenance
-- ---------------------------------------------------------------------
alter table public.questions
  drop constraint if exists questions_question_origin_check;

alter table public.questions
  add constraint questions_question_origin_check
  check (question_origin = any (array['past_paper'::text, 'reconstructed'::text, 'practice_variant'::text, 'original'::text]));

alter table public.questions
  add column if not exists exam_slot smallint check (exam_slot between 1 and 100),
  add column if not exists missing_reason text check (
    missing_reason = any (array[
      'missing_text_or_watermark'::text,
      'missing_diagram_or_table'::text,
      'broken_official_key'::text,
      'duplicate_or_unusable'::text,
      'other'::text
    ])
  ),
  add column if not exists replaces_ref text not null default '' check (length(replaces_ref) <= 240);

create unique index if not exists idx_questions_exam_set_slot
  on public.questions (exam_set_id, exam_slot)
  where exam_set_id is not null and exam_slot is not null;

-- ---------------------------------------------------------------------
-- 2. Extend public.exam_sets for honest completeness inventory
-- ---------------------------------------------------------------------
alter table public.exam_sets
  add column if not exists expected_question_count smallint check (expected_question_count between 1 and 100),
  add column if not exists exam_year smallint check (exam_year between 2000 and 2100),
  add column if not exists round_label text not null default '' check (length(round_label) <= 80),
  add column if not exists editorial_note text not null default '' check (length(editorial_note) <= 400);

-- ---------------------------------------------------------------------
-- 3. Order exam set questions deterministically by exam_slot, then id
-- ---------------------------------------------------------------------
create or replace function private.get_exam_set(p_set_id uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.exam_sets s where s.id = p_set_id and s.is_open) then
    raise exception 'exam_set_not_found';
  end if;
  if not private.can_use_set(p_set_id) then
    raise exception 'not_entitled' using errcode = '42501';
  end if;
  return (
    with v as (
      select q.* from public.questions q
      where q.exam_set_id = p_set_id and q.qa_status = 'approved'
    )
    select jsonb_build_object(
      'questions', coalesce((
        select jsonb_agg(to_jsonb(v) - array['approved_by', 'created_at', 'qa_status'] order by v.exam_slot nulls last, v.id)
        from v
      ), '[]'),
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

-- ---------------------------------------------------------------------
-- 4. Staff-only Inventory RPC (shows % past_paper vs % reconstructed + reasons)
-- ---------------------------------------------------------------------
create or replace function private.list_exam_set_inventory()
returns table (
  id uuid,
  name text,
  certification_id text,
  certification text,
  grade_from smallint,
  grade_to smallint,
  exam_year smallint,
  round_label text,
  expected_question_count smallint,
  access_tier text,
  is_open boolean,
  editorial_note text,
  total_questions bigint,
  past_paper_count bigint,
  reconstructed_count bigint,
  other_origin_count bigint,
  approved_count bigint,
  draft_count bigint,
  missing_slots_count integer,
  reason_breakdown jsonb
)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.is_staff() then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  return query
  with reasons as (
    select
      q.exam_set_id,
      jsonb_object_agg(reason_key, reason_cnt) as breakdown
    from (
      select
        q2.exam_set_id,
        coalesce(q2.missing_reason, 'other') as reason_key,
        count(*)::integer as reason_cnt
      from public.questions q2
      where q2.exam_set_id is not null and q2.question_origin = 'reconstructed'
      group by q2.exam_set_id, coalesce(q2.missing_reason, 'other')
    ) q
    group by q.exam_set_id
  )
  select
    s.id,
    s.name,
    c.id as certification_id,
    c.name as certification,
    l.grade_from,
    l.grade_to,
    s.exam_year,
    s.round_label,
    s.expected_question_count,
    s.access_tier,
    s.is_open,
    s.editorial_note,
    count(q.id) as total_questions,
    count(q.id) filter (where q.question_origin = 'past_paper') as past_paper_count,
    count(q.id) filter (where q.question_origin = 'reconstructed') as reconstructed_count,
    count(q.id) filter (where q.question_origin not in ('past_paper', 'reconstructed')) as other_origin_count,
    count(q.id) filter (where q.qa_status = 'approved') as approved_count,
    count(q.id) filter (where q.qa_status <> 'approved') as draft_count,
    greatest(coalesce(s.expected_question_count, 0) - count(q.id), 0)::integer as missing_slots_count,
    coalesce(r.breakdown, '{}'::jsonb) as reason_breakdown
  from public.exam_sets s
  join public.exam_levels l on l.id = s.level_id
  join public.certifications c on c.id = l.certification_id
  left join public.questions q on q.exam_set_id = s.id
  left join reasons r on r.exam_set_id = s.id
  group by s.id, c.id, c.name, l.grade_from, l.grade_to, r.breakdown
  order by c.name, l.grade_from, s.exam_year nulls last, s.name;
end; $$;

create or replace function public.list_exam_set_inventory()
returns table (
  id uuid,
  name text,
  certification_id text,
  certification text,
  grade_from smallint,
  grade_to smallint,
  exam_year smallint,
  round_label text,
  expected_question_count smallint,
  access_tier text,
  is_open boolean,
  editorial_note text,
  total_questions bigint,
  past_paper_count bigint,
  reconstructed_count bigint,
  other_origin_count bigint,
  approved_count bigint,
  draft_count bigint,
  missing_slots_count integer,
  reason_breakdown jsonb
)
language sql stable security invoker set search_path = '' as $$
  select * from private.list_exam_set_inventory()
$$;

revoke all on function private.list_exam_set_inventory(), public.list_exam_set_inventory()
  from public, anon, authenticated;
grant execute on function private.list_exam_set_inventory(), public.list_exam_set_inventory()
  to authenticated;

-- ---------------------------------------------------------------------
-- 5. Seed public.exam_levels (idempotent, non-overlapping per certification)
-- ---------------------------------------------------------------------
insert into public.exam_levels (certification_id, grade_from, grade_to)
select v.cert_id, v.g_from, v.g_to
from (values
  ('hkiso', 2::smallint, 3::smallint),
  ('hkiso', 4::smallint, 5::smallint),
  ('hkiso', 6::smallint, 7::smallint),
  ('iksc',  1::smallint, 2::smallint),
  ('iksc',  3::smallint, 4::smallint),
  ('iksc',  5::smallint, 6::smallint),
  ('iksc',  7::smallint, 8::smallint),
  ('vanda', 2::smallint, 3::smallint),
  ('vanda', 4::smallint, 5::smallint),
  ('vanda', 6::smallint, 7::smallint),
  ('imso',  2::smallint, 3::smallint),
  ('imso',  4::smallint, 5::smallint),
  ('imso',  6::smallint, 7::smallint),
  ('asmo',  2::smallint, 3::smallint),
  ('asmo',  4::smallint, 5::smallint),
  ('asmo',  6::smallint, 7::smallint),
  ('pimso', 2::smallint, 3::smallint),
  ('pimso', 4::smallint, 5::smallint),
  ('pimso', 6::smallint, 7::smallint),
  ('simso', 2::smallint, 3::smallint),
  ('simso', 4::smallint, 5::smallint),
  ('simso', 6::smallint, 7::smallint)
) as v(cert_id, g_from, g_to)
where exists (select 1 from public.certifications c where c.id = v.cert_id)
  and not exists (
    select 1 from public.exam_levels l
    where l.certification_id = v.cert_id
      and l.grade_from = v.g_from
      and l.grade_to = v.g_to
  );

-- ---------------------------------------------------------------------
-- 6. Seed 16 exam_sets & backfill all 221 existing past_paper questions
--    (Honest framing: "Dựa trên đề thi thật", never claiming 100% raw copy)
-- ---------------------------------------------------------------------
with set_defs(paper_group, cert_id, g_from, g_to, set_name, expected_cnt, exam_year, round_label, duration_min) as (
  values
    ('HKISO 2020-2021 Preliminary Round G2', 'hkiso', 2::smallint, 3::smallint, 'HKISO Khối 2 · Dựa trên Vòng loại QG 2020–2021', 16::smallint, 2020::smallint, 'Preliminary Round', 45::smallint),
    ('HKISO 2020-2021 Preliminary Round G3', 'hkiso', 2::smallint, 3::smallint, 'HKISO Khối 3 · Dựa trên Vòng loại QG 2020–2021', 16::smallint, 2020::smallint, 'Preliminary Round', 45::smallint),
    ('HKISO 2020-2021 Preliminary Round G4', 'hkiso', 4::smallint, 5::smallint, 'HKISO Khối 4 · Dựa trên Vòng loại QG 2020–2021', 16::smallint, 2020::smallint, 'Preliminary Round', 45::smallint),
    ('HKISO 2020-2021 Preliminary Round G5', 'hkiso', 4::smallint, 5::smallint, 'HKISO Khối 5 · Dựa trên Vòng loại QG 2020–2021', 16::smallint, 2020::smallint, 'Preliminary Round', 45::smallint),
    ('HKISO 2021-2022 Preliminary Round G2', 'hkiso', 2::smallint, 3::smallint, 'HKISO Khối 2 · Dựa trên Vòng loại QG 2021–2022', 16::smallint, 2021::smallint, 'Preliminary Round', 45::smallint),
    ('HKISO 2021-2022 Preliminary Round G3', 'hkiso', 2::smallint, 3::smallint, 'HKISO Khối 3 · Dựa trên Vòng loại QG 2021–2022', 16::smallint, 2021::smallint, 'Preliminary Round', 45::smallint),
    ('HKISO 2021-2022 Preliminary Round G4', 'hkiso', 4::smallint, 5::smallint, 'HKISO Khối 4 · Dựa trên Vòng loại QG 2021–2022', 16::smallint, 2021::smallint, 'Preliminary Round', 45::smallint),
    ('HKISO 2021-2022 Preliminary Round G5', 'hkiso', 4::smallint, 5::smallint, 'HKISO Khối 5 · Dựa trên Vòng loại QG 2021–2022', 16::smallint, 2021::smallint, 'Preliminary Round', 45::smallint),
    ('HKISO 2021-2022 Heat Round G2',        'hkiso', 2::smallint, 3::smallint, 'HKISO Khối 2 · Dựa trên Chung kết QG 2021–2022', 20::smallint, 2021::smallint, 'Heat Round',        60::smallint),
    ('HKISO 2021-2022 Heat Round G3',        'hkiso', 2::smallint, 3::smallint, 'HKISO Khối 3 · Dựa trên Chung kết QG 2021–2022', 20::smallint, 2021::smallint, 'Heat Round',        60::smallint),
    ('HKISO 2021-2022 Heat Round G4',        'hkiso', 4::smallint, 5::smallint, 'HKISO Khối 4 · Dựa trên Chung kết QG 2021–2022', 20::smallint, 2021::smallint, 'Heat Round',        60::smallint),
    ('HKISO 2021-2022 Heat Round G5',        'hkiso', 4::smallint, 5::smallint, 'HKISO Khối 5 · Dựa trên Chung kết QG 2021–2022', 20::smallint, 2021::smallint, 'Heat Round',        60::smallint),
    ('IKSC 2019 PreEcolier Round',           'iksc',  1::smallint, 2::smallint, 'IKSC PreEcolier (Lớp 1–2) · Dựa trên đề 2019',   24::smallint, 2019::smallint, 'PreEcolier',        60::smallint),
    ('IKSC 2019 Ecolier Round',              'iksc',  3::smallint, 4::smallint, 'IKSC Ecolier (Lớp 3–4) · Dựa trên đề 2019',      24::smallint, 2019::smallint, 'Ecolier',           60::smallint),
    ('IKSC 2019 Benjamin Round',             'iksc',  5::smallint, 6::smallint, 'IKSC Benjamin (Lớp 5–6) · Dựa trên đề 2019',     30::smallint, 2019::smallint, 'Benjamin',          90::smallint),
    ('IKSC Benjamin Sample Questions',       'iksc',  5::smallint, 6::smallint, 'IKSC Benjamin (Lớp 5–6) · Dựa trên Bộ đề mẫu',   10::smallint, 2019::smallint, 'Sample',            30::smallint)
)
insert into public.exam_sets (level_id, name, access_tier, duration_minutes, is_open, expected_question_count, exam_year, round_label, editorial_note)
select
  l.id,
  d.set_name,
  'free',
  d.duration_min,
  false,
  d.expected_cnt,
  d.exam_year,
  d.round_label,
  'Bộ đề biên soạn dựa trên đề thi thật; các câu khuyết/thiếu hình/mờ chữ được chuyên gia phục dựng & thẩm định chuẩn khung.'
from set_defs d
join public.exam_levels l
  on l.certification_id = d.cert_id
 and l.grade_from = d.g_from
 and l.grade_to = d.g_to
on conflict (level_id, name) do update
  set expected_question_count = excluded.expected_question_count,
      exam_year = excluded.exam_year,
      round_label = excluded.round_label,
      editorial_note = excluded.editorial_note;

with set_defs(paper_group, cert_id, g_from, g_to, set_name) as (
  values
    ('HKISO 2020-2021 Preliminary Round G2', 'hkiso', 2::smallint, 3::smallint, 'HKISO Khối 2 · Dựa trên Vòng loại QG 2020–2021'),
    ('HKISO 2020-2021 Preliminary Round G3', 'hkiso', 2::smallint, 3::smallint, 'HKISO Khối 3 · Dựa trên Vòng loại QG 2020–2021'),
    ('HKISO 2020-2021 Preliminary Round G4', 'hkiso', 4::smallint, 5::smallint, 'HKISO Khối 4 · Dựa trên Vòng loại QG 2020–2021'),
    ('HKISO 2020-2021 Preliminary Round G5', 'hkiso', 4::smallint, 5::smallint, 'HKISO Khối 5 · Dựa trên Vòng loại QG 2020–2021'),
    ('HKISO 2021-2022 Preliminary Round G2', 'hkiso', 2::smallint, 3::smallint, 'HKISO Khối 2 · Dựa trên Vòng loại QG 2021–2022'),
    ('HKISO 2021-2022 Preliminary Round G3', 'hkiso', 2::smallint, 3::smallint, 'HKISO Khối 3 · Dựa trên Vòng loại QG 2021–2022'),
    ('HKISO 2021-2022 Preliminary Round G4', 'hkiso', 4::smallint, 5::smallint, 'HKISO Khối 4 · Dựa trên Vòng loại QG 2021–2022'),
    ('HKISO 2021-2022 Preliminary Round G5', 'hkiso', 4::smallint, 5::smallint, 'HKISO Khối 5 · Dựa trên Vòng loại QG 2021–2022'),
    ('HKISO 2021-2022 Heat Round G2',        'hkiso', 2::smallint, 3::smallint, 'HKISO Khối 2 · Dựa trên Chung kết QG 2021–2022'),
    ('HKISO 2021-2022 Heat Round G3',        'hkiso', 2::smallint, 3::smallint, 'HKISO Khối 3 · Dựa trên Chung kết QG 2021–2022'),
    ('HKISO 2021-2022 Heat Round G4',        'hkiso', 4::smallint, 5::smallint, 'HKISO Khối 4 · Dựa trên Chung kết QG 2021–2022'),
    ('HKISO 2021-2022 Heat Round G5',        'hkiso', 4::smallint, 5::smallint, 'HKISO Khối 5 · Dựa trên Chung kết QG 2021–2022'),
    ('IKSC 2019 PreEcolier Round',           'iksc',  1::smallint, 2::smallint, 'IKSC PreEcolier (Lớp 1–2) · Dựa trên đề 2019'),
    ('IKSC 2019 Ecolier Round',              'iksc',  3::smallint, 4::smallint, 'IKSC Ecolier (Lớp 3–4) · Dựa trên đề 2019'),
    ('IKSC 2019 Benjamin Round',             'iksc',  5::smallint, 6::smallint, 'IKSC Benjamin (Lớp 5–6) · Dựa trên đề 2019'),
    ('IKSC Benjamin Sample Questions',       'iksc',  5::smallint, 6::smallint, 'IKSC Benjamin (Lớp 5–6) · Dựa trên Bộ đề mẫu')
)
update public.questions q
set
  exam_set_id = s.id,
  exam_slot = (regexp_match(q.source_file, '\(Q([0-9]+)\)'))[1]::smallint
from set_defs d
join public.exam_levels l
  on l.certification_id = d.cert_id
 and l.grade_from = d.g_from
 and l.grade_to = d.g_to
join public.exam_sets s
  on s.level_id = l.id
 and s.name = d.set_name
where q.question_origin = 'past_paper'
  and split_part(q.source_file, ' (', 1) = d.paper_group
  and q.exam_set_id is null;
