-- Create the admin_config table used by /api/admin/verify-pin
-- Run this in the Supabase SQL Editor for a new project.

CREATE TABLE IF NOT EXISTS public.admin_config (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.admin_config ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Enable all access for now" ON public.admin_config;
CREATE POLICY "Enable all access for now"
ON public.admin_config
FOR ALL
USING (true)
WITH CHECK (true);

-- Optional verification
SELECT key, updated_at
FROM public.admin_config
ORDER BY key;
