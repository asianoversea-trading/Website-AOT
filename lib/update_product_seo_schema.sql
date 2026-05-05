-- Migration: Add SEO fields to product_translations
-- Enables full CMS control over product-specific SEO content

ALTER TABLE public.product_translations 
ADD COLUMN IF NOT EXISTS seo_title TEXT,
ADD COLUMN IF NOT EXISTS origin TEXT,
ADD COLUMN IF NOT EXISTS export_use TEXT,
ADD COLUMN IF NOT EXISTS quality_points JSONB NOT NULL DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS faq JSONB NOT NULL DEFAULT '[]'::jsonb;

-- Re-grant permissions just in case
GRANT SELECT ON TABLE public.product_translations TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.product_translations TO service_role;
