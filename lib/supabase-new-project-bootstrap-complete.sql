-- Complete Supabase bootstrap for a brand-new Asian Overseas Trading project
-- This version includes admin_config in addition to the public website tables.
-- Run this once in the SQL Editor of the NEW Supabase project.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Core content tables
CREATE TABLE IF NOT EXISTS public.page_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page_name TEXT UNIQUE NOT NULL,
  content JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  image_url TEXT,
  status TEXT DEFAULT 'Active',
  sort_order INTEGER DEFAULT 0,
  is_in_season BOOLEAN DEFAULT true,
  th JSONB NOT NULL,
  en JSONB NOT NULL,
  zh JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.contact_inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT,
  message TEXT NOT NULL,
  status TEXT DEFAULT 'New',
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.admin_config (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

-- Safety for existing partial schemas
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS image_url TEXT,
  ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'Active',
  ADD COLUMN IF NOT EXISTS sort_order INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS is_in_season BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS th JSONB,
  ADD COLUMN IF NOT EXISTS en JSONB,
  ADD COLUMN IF NOT EXISTS zh JSONB,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()),
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now());

ALTER TABLE public.page_content
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now());

ALTER TABLE public.contact_inquiries
  ADD COLUMN IF NOT EXISTS subject TEXT,
  ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'New',
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now());

ALTER TABLE public.admin_config
  ADD COLUMN IF NOT EXISTS value TEXT,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now());

-- Helpful indexes
CREATE INDEX IF NOT EXISTS products_sort_order_created_at_idx
  ON public.products (sort_order, created_at);

CREATE INDEX IF NOT EXISTS contact_inquiries_created_at_idx
  ON public.contact_inquiries (created_at DESC);

-- The current app code reads and writes with the public anon key.
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.page_content TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.products TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.contact_inquiries TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.admin_config TO anon, authenticated;

-- RLS policies follow the current app behavior in this repo
ALTER TABLE public.page_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_config ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Enable all access for now" ON public.page_content;
CREATE POLICY "Enable all access for now"
ON public.page_content
FOR ALL
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "Enable all access for now" ON public.products;
CREATE POLICY "Enable all access for now"
ON public.products
FOR ALL
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "Enable all access for now" ON public.contact_inquiries;
CREATE POLICY "Enable all access for now"
ON public.contact_inquiries
FOR ALL
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "Enable all access for now" ON public.admin_config;
CREATE POLICY "Enable all access for now"
ON public.admin_config
FOR ALL
USING (true)
WITH CHECK (true);

-- Storage bucket used by the CMS/media library in this repo
INSERT INTO storage.buckets (id, name, public)
VALUES ('website-assets', 'website-assets', true)
ON CONFLICT (id) DO UPDATE
SET name = EXCLUDED.name,
    public = EXCLUDED.public;

DROP POLICY IF EXISTS "Public read website assets" ON storage.objects;
CREATE POLICY "Public read website assets"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'website-assets');

DROP POLICY IF EXISTS "Public upload website assets" ON storage.objects;
CREATE POLICY "Public upload website assets"
ON storage.objects
FOR INSERT
TO public
WITH CHECK (bucket_id = 'website-assets');

DROP POLICY IF EXISTS "Public delete website assets" ON storage.objects;
CREATE POLICY "Public delete website assets"
ON storage.objects
FOR DELETE
TO public
USING (bucket_id = 'website-assets');

-- Optional quick verification
SELECT 'page_content' AS object_name, count(*)::TEXT AS details FROM public.page_content
UNION ALL
SELECT 'products' AS object_name, count(*)::TEXT AS details FROM public.products
UNION ALL
SELECT 'contact_inquiries' AS object_name, count(*)::TEXT AS details FROM public.contact_inquiries
UNION ALL
SELECT 'admin_config' AS object_name, count(*)::TEXT AS details FROM public.admin_config
UNION ALL
SELECT 'bucket:website-assets' AS object_name, coalesce(max(name), 'missing') AS details
FROM storage.buckets
WHERE id = 'website-assets';
