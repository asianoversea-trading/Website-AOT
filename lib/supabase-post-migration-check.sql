-- Post-migration verification queries for the NEW Supabase project

SELECT 'page_content' AS table_name, count(*) AS row_count FROM public.page_content
UNION ALL
SELECT 'products' AS table_name, count(*) AS row_count FROM public.products
UNION ALL
SELECT 'contact_inquiries' AS table_name, count(*) AS row_count FROM public.contact_inquiries;

SELECT id, name, public
FROM storage.buckets
WHERE id = 'website-assets';

SELECT count(*) AS storage_objects_in_bucket
FROM storage.objects
WHERE bucket_id = 'website-assets';

SELECT count(*) AS old_product_urls
FROM public.products
WHERE image_url LIKE 'https://oibolyorrbonthjxxizz.supabase.co/%';

SELECT count(*) AS old_page_content_urls
FROM public.page_content
WHERE content::TEXT LIKE '%https://oibolyorrbonthjxxizz.supabase.co/%';

SELECT page_name, updated_at
FROM public.page_content
ORDER BY page_name;

SELECT id, sort_order, is_in_season, image_url
FROM public.products
ORDER BY sort_order, created_at
LIMIT 20;
