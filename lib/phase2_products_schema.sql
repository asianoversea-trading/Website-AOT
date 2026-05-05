-- Phase 2: professionalize product translations.
-- Safe migration: creates product_translations and copies existing th/en/zh
-- JSONB data from products without deleting or changing the original columns.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS public.product_translations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  locale TEXT NOT NULL CHECK (locale IN ('th', 'en', 'zh')),
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
  price_range TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  UNIQUE (product_id, locale)
);

CREATE INDEX IF NOT EXISTS product_translations_locale_idx
  ON public.product_translations (locale);

GRANT SELECT ON TABLE public.product_translations TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.product_translations TO service_role;

ALTER TABLE public.product_translations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read product translations" ON public.product_translations;
CREATE POLICY "Public read product translations"
ON public.product_translations
FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM public.products
    WHERE products.id = product_translations.product_id
  )
);

INSERT INTO public.product_translations (product_id, locale, name, description, highlights, price_range)
SELECT
  p.id,
  lang.locale,
  COALESCE(src.data->>'name', ''),
  COALESCE(src.data->>'description', ''),
  COALESCE(src.data->'highlights', '[]'::jsonb),
  src.data->>'price_range'
FROM public.products p
CROSS JOIN LATERAL (
  VALUES
    ('th', p.th),
    ('en', p.en),
    ('zh', p.zh)
) AS lang(locale, data)
CROSS JOIN LATERAL (SELECT lang.data) AS src(data)
WHERE COALESCE(src.data->>'name', '') <> ''
ON CONFLICT (product_id, locale) DO UPDATE
SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  highlights = EXCLUDED.highlights,
  price_range = EXCLUDED.price_range,
  updated_at = timezone('utc'::text, now());

SELECT 'product_translations' AS table_name, count(*) AS row_count
FROM public.product_translations;
