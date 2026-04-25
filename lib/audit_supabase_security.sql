-- Production security audit for the AOT Supabase project.
-- Run in Supabase SQL Editor before production deploy.

select
  n.nspname as schemaname,
  c.relname as tablename,
  c.relrowsecurity as rls_enabled,
  c.relforcerowsecurity as rls_forced
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relkind = 'r'
  and c.relname in ('page_content', 'products', 'contact_inquiries', 'admin_config')
order by c.relname;

select
  table_schema,
  table_name,
  grantee,
  privilege_type
from information_schema.role_table_grants
where table_schema = 'public'
  and table_name in ('page_content', 'products', 'contact_inquiries', 'admin_config')
  and grantee in ('anon', 'authenticated', 'service_role')
order by table_name, grantee, privilege_type;

select
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
from pg_policies
where schemaname = 'public'
  and tablename in ('page_content', 'products', 'contact_inquiries', 'admin_config')
order by tablename, policyname;
