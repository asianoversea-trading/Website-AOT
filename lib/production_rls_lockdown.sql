-- Production RLS lockdown for Asian Overseas Trading.
-- Prerequisite: server code must use SUPABASE_SERVICE_ROLE_KEY for admin writes and contact form inserts.
-- Run this in Supabase SQL Editor after setting server env vars.

begin;

grant usage on schema public to anon, authenticated;
grant usage on schema public to service_role;

revoke insert, update, delete on public.page_content from anon, authenticated;
revoke insert, update, delete on public.products from anon, authenticated;
revoke insert, update, delete on public.contact_inquiries from anon, authenticated;
revoke all on public.admin_config from anon, authenticated;

grant select on public.page_content to anon, authenticated;
grant select on public.products to anon, authenticated;

grant select, insert, update, delete on public.page_content to service_role;
grant select, insert, update, delete on public.products to service_role;
grant select, insert, update, delete on public.contact_inquiries to service_role;
grant select, insert, update, delete on public.admin_config to service_role;

alter table public.page_content enable row level security;
alter table public.products enable row level security;
alter table public.contact_inquiries enable row level security;
alter table public.admin_config enable row level security;

drop policy if exists "Enable all access for now" on public.page_content;
drop policy if exists "Enable all access for now" on public.products;
drop policy if exists "Enable all access for now" on public.contact_inquiries;
drop policy if exists "Enable all access for now" on public.admin_config;

drop policy if exists "Public read page content" on public.page_content;
create policy "Public read page content"
on public.page_content
for select
to anon, authenticated
using (true);

drop policy if exists "Public read products" on public.products;
create policy "Public read products"
on public.products
for select
to anon, authenticated
using (true);

-- contact_inquiries and admin_config intentionally have no public policies.
-- The server service role bypasses RLS for contact insert, admin_config read, and CMS writes.

drop policy if exists "Public read website assets" on storage.objects;
create policy "Public read website assets"
on storage.objects
for select
to public
using (bucket_id = 'website-assets');

-- Storage upload/delete policies are intentionally not changed here because the
-- current CMS media UI uploads directly from the browser. Move media management
-- behind an authenticated server route before locking down storage writes.

commit;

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
