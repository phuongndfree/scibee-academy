-- =====================================================================
-- SciBee Academy — Migration 006: Two-Stream Question QA Metadata
-- (Past Papers Fast-Track vs Practice Variants + Source File Traceability)
-- Zero-DROP, idempotent. Leaves 001..004 untouched and reserves 005 for F-15.
-- =====================================================================

alter table public.questions
  add column if not exists question_origin text not null default 'original'
    check (question_origin in ('past_paper', 'practice_variant', 'original')),
  add column if not exists usage_type text not null default 'both'
    check (usage_type in ('exam', 'practice', 'both')),
  add column if not exists source_file text not null default '',
  add column if not exists qa_note text not null default '',
  add column if not exists ai_verifier_json jsonb;

create index if not exists idx_questions_origin_status
  on public.questions (question_origin, qa_status);

create index if not exists idx_questions_source_file
  on public.questions (source_file);

-- Backfill source_file for existing rows without overwriting explicit values
update public.questions
set source_file = case
  when id ~ '^(phy|bio|che|chem|ear|spa)-[0-9]+$' then 'src/data/questions_' || strand || '.ts'
  when id like '%-P23-%' then 'content-staging/questions/g2-3_hkiso_iksc.csv'
  when id like '%-P45-%' then 'content-staging/questions/g4-5_hkiso_iksc_pilot.csv'
  when id like '%-P67-%' then 'content-staging/questions/g6-7_hkiso_imso.csv'
  when id like '%-B1-%' then 'content-staging/questions/g4-5_phys_chem_b1.csv'
  when id like '%-B2-%' then 'content-staging/questions/g4-5_bio_gsa_b2.csv'
  when id like '%-B3-%' then 'content-staging/questions/g4-5_earth_space_b3.csv'
  when audit_source ilike '%pilot%' or id like 'PILOT-%' then 'content-staging/questions/g4-5_hkiso_iksc_pilot.csv'
  else coalesce(nullif(trim(audit_source), ''), 'manual_import')
end
where source_file = '';

notify pgrst, 'reload schema';
