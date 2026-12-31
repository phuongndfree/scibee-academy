-- =====================================================================
-- SciBee Academy — Migration 005: mở rộng lab hợp lệ cho khóa học (F-15)
-- Zero-DROP, chạy lại nhiều lần không lỗi (idempotent). Chạy sau 003 và 004.
-- =====================================================================

-- Mở rộng danh sách lab hợp lệ trong private.course_problem:
-- thêm 'lever', 'eclipse', 'separation', 'water_cycle' (đủ 6 khóa & 6 lab trên main).
create or replace function private.course_problem(d jsonb)
returns text language plpgsql immutable set search_path = '' as $$
declare
  k text;
begin
  foreach k in array array['title_vi', 'title_en', 'strand', 'grades', 'summary'] loop
    if length(trim(coalesce(d ->> k, ''))) not between 1 and 1000 then return 'missing_' || k; end if;
  end loop;
  if coalesce(d ->> 'access', '') not in ('free', 'paid') then return 'invalid_access'; end if;
  if coalesce(d ->> 'lab', '') not in ('circuit', 'photosynthesis', 'lever', 'eclipse', 'separation', 'water_cycle', 'none') then return 'invalid_lab'; end if;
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

-- Nạp 6 bản nháp tối giản (published = null) để thỏa khóa ngoại course_results.course_id
-- mà không tự phát hành khóa trước khi Admin duyệt. Chạy lại nhiều lần không lỗi.
insert into public.courses (id, draft) values
  ('mach-dien-co-ban', '{"title_vi":"Mạch điện cơ bản"}'::jsonb),
  ('quang-hop-thoat-hoi-nuoc', '{"title_vi":"Quang hợp & Thoát hơi nước"}'::jsonb),
  ('luc-don-bay-archimedes', '{"title_vi":"Lực & Đòn bẩy Archimedes"}'::jsonb),
  ('he-mat-troi-nhat-thuc-pha-trang', '{"title_vi":"Hệ Mặt Trời, Nhật thực & Pha Trăng"}'::jsonb),
  ('hon-hop-hoa-tan-tach-chat', '{"title_vi":"Hỗn hợp, Hòa tan & Tách chất"}'::jsonb),
  ('vong-tuan-hoan-nuoc-khi-hau', '{"title_vi":"Vòng tuần hoàn Nước & Khí hậu"}'::jsonb)
on conflict (id) do nothing;

notify pgrst, 'reload schema';
