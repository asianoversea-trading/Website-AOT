-- Insert or update the admin PIN hash for the superadmin login
-- Plain PIN used to generate this hash: 260369

INSERT INTO public.admin_config (key, value, updated_at)
VALUES (
  'pin_hash',
  '$2b$10$RNivRPFu8dWDF62GVc29qeDDUx5zsiRcs0BFee3oIUGfBzpp3egC2',
  timezone('utc'::text, now())
)
ON CONFLICT (key) DO UPDATE
SET value = EXCLUDED.value,
    updated_at = EXCLUDED.updated_at;

-- Optional verification
SELECT key, updated_at
FROM public.admin_config
WHERE key = 'pin_hash';
