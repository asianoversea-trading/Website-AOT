-- Rewrite Storage public URLs after files are uploaded to the NEW Supabase project.
-- IMPORTANT:
-- 1. Replace __NEW_PROJECT_REF__ before running.
-- 2. Run this only after you have uploaded the files into the NEW bucket.
-- 3. This updates:
--    - public.products.image_url
--    - every matching old storage URL inside public.page_content.content JSONB

DO $$
DECLARE
  old_base TEXT := 'https://oibolyorrbonthjxxizz.supabase.co/storage/v1/object/public/website-assets/';
  new_base TEXT := 'https://__NEW_PROJECT_REF__.supabase.co/storage/v1/object/public/website-assets/';
BEGIN
  IF new_base LIKE '%__NEW_PROJECT_REF__%' THEN
    RAISE EXCEPTION 'Replace __NEW_PROJECT_REF__ in lib/supabase-storage-url-rewrite.sql before running it.';
  END IF;

  UPDATE public.products
  SET image_url = replace(image_url, old_base, new_base)
  WHERE image_url LIKE old_base || '%';

  UPDATE public.page_content
  SET content = replace(content::TEXT, old_base, new_base)::jsonb
  WHERE content::TEXT LIKE '%' || old_base || '%';
END $$;

-- Quick verification
SELECT count(*) AS remaining_old_product_urls
FROM public.products
WHERE image_url LIKE 'https://oibolyorrbonthjxxizz.supabase.co/%';

SELECT count(*) AS remaining_old_page_content_urls
FROM public.page_content
WHERE content::TEXT LIKE '%https://oibolyorrbonthjxxizz.supabase.co/%';
