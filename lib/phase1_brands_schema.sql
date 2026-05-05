-- Phase 1: professionalize Brands Showcase storage.
-- Safe migration: creates new tables and copies existing Brands Showcase data
-- from page_content without deleting or changing the original page_content row.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS public.brands (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  image_url TEXT NOT NULL,
  image_bg TEXT NOT NULL DEFAULT '#ffffff',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.brand_translations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_id UUID NOT NULL REFERENCES public.brands(id) ON DELETE CASCADE,
  locale TEXT NOT NULL CHECK (locale IN ('th', 'en', 'zh')),
  title TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  UNIQUE (brand_id, locale)
);

CREATE INDEX IF NOT EXISTS brands_sort_order_idx
  ON public.brands (sort_order, created_at);

CREATE INDEX IF NOT EXISTS brand_translations_locale_idx
  ON public.brand_translations (locale);

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON TABLE public.brands TO anon, authenticated;
GRANT SELECT ON TABLE public.brand_translations TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.brands TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.brand_translations TO service_role;

ALTER TABLE public.brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brand_translations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read active brands" ON public.brands;
CREATE POLICY "Public read active brands"
ON public.brands
FOR SELECT
USING (is_active = true);

DROP POLICY IF EXISTS "Public read brand translations" ON public.brand_translations;
CREATE POLICY "Public read brand translations"
ON public.brand_translations
FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM public.brands
    WHERE brands.id = brand_translations.brand_id
      AND brands.is_active = true
  )
);

WITH existing_items AS (
  SELECT
    item.ordinality::INTEGER - 1 AS sort_order,
    COALESCE(item.value->>'image', '/images/products-program-one.jpg') AS image_url,
    COALESCE(item.value->>'imageBg', '#ffffff') AS image_bg
  FROM public.page_content pc
  CROSS JOIN LATERAL jsonb_array_elements(pc.content->'th'->'showcaseItems') WITH ORDINALITY AS item(value, ordinality)
  WHERE pc.page_name = 'products_page'
),
inserted_brands AS (
  INSERT INTO public.brands (image_url, image_bg, sort_order, is_active)
  SELECT image_url, image_bg, sort_order, true
  FROM existing_items
  WHERE NOT EXISTS (SELECT 1 FROM public.brands)
  ORDER BY sort_order
  RETURNING id, sort_order
),
source_translations AS (
  SELECT
    item.ordinality::INTEGER - 1 AS sort_order,
    lang.locale,
    COALESCE(item.value->>'title', '') AS title,
    COALESCE(item.value->>'body', '') AS body
  FROM public.page_content pc
  CROSS JOIN LATERAL (VALUES ('th'), ('en'), ('zh')) AS lang(locale)
  CROSS JOIN LATERAL jsonb_array_elements(pc.content->lang.locale->'showcaseItems') WITH ORDINALITY AS item(value, ordinality)
  WHERE pc.page_name = 'products_page'
)
INSERT INTO public.brand_translations (brand_id, locale, title, body)
SELECT b.id, st.locale, st.title, st.body
FROM inserted_brands b
JOIN source_translations st ON st.sort_order = b.sort_order
ON CONFLICT (brand_id, locale) DO NOTHING;

SELECT 'brands' AS table_name, count(*) AS row_count FROM public.brands
UNION ALL
SELECT 'brand_translations' AS table_name, count(*) AS row_count FROM public.brand_translations;
