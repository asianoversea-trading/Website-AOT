-- Phase 3: professionalize page content and hero media storage.
-- Safe migration: creates pages, page_sections, and hero_media, then copies
-- existing page_content JSONB into the new structure without deleting old data.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS public.pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.page_sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page_id UUID NOT NULL REFERENCES public.pages(id) ON DELETE CASCADE,
  section_key TEXT NOT NULL,
  locale TEXT NOT NULL CHECK (locale IN ('th', 'en', 'zh')),
  content JSONB NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  UNIQUE (page_id, section_key, locale)
);

CREATE TABLE IF NOT EXISTS public.hero_media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page_id UUID NOT NULL REFERENCES public.pages(id) ON DELETE CASCADE,
  media_type TEXT NOT NULL DEFAULT 'image' CHECK (media_type IN ('image', 'video')),
  image_url TEXT,
  video_url TEXT,
  poster_url TEXT,
  alt_text TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  UNIQUE (page_id)
);

CREATE INDEX IF NOT EXISTS page_sections_page_locale_idx
  ON public.page_sections (page_id, locale, sort_order);

CREATE INDEX IF NOT EXISTS hero_media_page_active_idx
  ON public.hero_media (page_id, is_active);

GRANT SELECT ON TABLE public.pages TO anon, authenticated;
GRANT SELECT ON TABLE public.page_sections TO anon, authenticated;
GRANT SELECT ON TABLE public.hero_media TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.pages TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.page_sections TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.hero_media TO service_role;

ALTER TABLE public.pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.page_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hero_media ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read published pages" ON public.pages;
CREATE POLICY "Public read published pages"
ON public.pages
FOR SELECT
USING (is_published = true);

DROP POLICY IF EXISTS "Public read page sections" ON public.page_sections;
CREATE POLICY "Public read page sections"
ON public.page_sections
FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM public.pages
    WHERE pages.id = page_sections.page_id
      AND pages.is_published = true
  )
);

DROP POLICY IF EXISTS "Public read active hero media" ON public.hero_media;
CREATE POLICY "Public read active hero media"
ON public.hero_media
FOR SELECT
USING (
  is_active = true
  AND EXISTS (
    SELECT 1
    FROM public.pages
    WHERE pages.id = hero_media.page_id
      AND pages.is_published = true
  )
);

INSERT INTO public.pages (slug, title, is_published)
SELECT
  pc.page_name,
  CASE pc.page_name
    WHEN 'products_page' THEN 'products'
    ELSE pc.page_name
  END AS title,
  true
FROM public.page_content pc
ON CONFLICT (slug) DO UPDATE
SET
  title = EXCLUDED.title,
  is_published = EXCLUDED.is_published,
  updated_at = timezone('utc'::text, now());

WITH section_source AS (
  SELECT
    p.id AS page_id,
    lang.locale,
    pc.content->lang.locale AS content
  FROM public.page_content pc
  JOIN public.pages p ON p.slug = pc.page_name
  CROSS JOIN LATERAL (VALUES ('th'), ('en'), ('zh')) AS lang(locale)
  WHERE pc.content ? lang.locale
)
INSERT INTO public.page_sections (page_id, section_key, locale, content, sort_order)
SELECT page_id, 'main', locale, content, 0
FROM section_source
ON CONFLICT (page_id, section_key, locale) DO UPDATE
SET
  content = EXCLUDED.content,
  updated_at = timezone('utc'::text, now());

WITH images_source AS (
  SELECT
    p.id AS page_id,
    pc.content->'images' AS content
  FROM public.page_content pc
  JOIN public.pages p ON p.slug = pc.page_name
  WHERE pc.content ? 'images'
)
INSERT INTO public.page_sections (page_id, section_key, locale, content, sort_order)
SELECT page_id, 'images', 'th', content, 999
FROM images_source
ON CONFLICT (page_id, section_key, locale) DO UPDATE
SET
  content = EXCLUDED.content,
  updated_at = timezone('utc'::text, now());

WITH media_source AS (
  SELECT
    p.id AS page_id,
    pc.content->'images' AS images
  FROM public.page_content pc
  JOIN public.pages p ON p.slug = pc.page_name
  WHERE pc.content ? 'images'
)
INSERT INTO public.hero_media (page_id, media_type, image_url, video_url, poster_url, alt_text, is_active)
SELECT
  page_id,
  COALESCE(NULLIF(images->>'heroMediaType', ''), 'image'),
  COALESCE(images->>'hero', images->>'heroPoster'),
  NULLIF(images->>'heroVideo', ''),
  COALESCE(images->>'heroPoster', images->>'hero'),
  NULL,
  true
FROM media_source
ON CONFLICT (page_id) DO UPDATE
SET
  media_type = EXCLUDED.media_type,
  image_url = EXCLUDED.image_url,
  video_url = EXCLUDED.video_url,
  poster_url = EXCLUDED.poster_url,
  is_active = EXCLUDED.is_active,
  updated_at = timezone('utc'::text, now());

SELECT 'pages' AS table_name, count(*) AS row_count FROM public.pages
UNION ALL
SELECT 'page_sections' AS table_name, count(*) AS row_count FROM public.page_sections
UNION ALL
SELECT 'hero_media' AS table_name, count(*) AS row_count FROM public.hero_media;
