-- Những vai trò Supabase có sẵn mà Postgres thường không có. CHỈ dùng ở local và test.
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
create role authenticator login password 'local' noinherit;
grant anon, authenticated, service_role to authenticator;
create role supabase_auth_admin login password 'local' noinherit createrole;
create schema auth authorization supabase_auth_admin;
alter role supabase_auth_admin set search_path = auth;
grant usage on schema auth to anon, authenticated, service_role;
-- Supabase mặc định cấp rộng quyền trên bảng/hàm mới; giữ giống vậy để không bỏ sót lỗ hổng.
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
-- Supabase để extension ở schema riêng, không nằm trong public.
create schema extensions;
create extension pgcrypto schema extensions;
