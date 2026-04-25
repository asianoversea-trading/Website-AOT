-- Grant the permissions required by the current app code when using the anon key.
-- Run this in the Supabase SQL Editor for the current project.

GRANT USAGE ON SCHEMA public TO anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE
ON TABLE public.page_content
TO anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE
ON TABLE public.products
TO anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE
ON TABLE public.contact_inquiries
TO anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE
ON TABLE public.admin_config
TO anon, authenticated;
