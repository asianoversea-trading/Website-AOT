# Production Readiness Audit

Updated: 2026-04-25

## 1. Checkpoint strategy

The working tree currently contains a large recovery and enhancement batch. Do not make one blind production commit until these groups have been reviewed:

- Supabase recovery and bootstrap SQL/scripts
- Supabase Storage migration and asset URL rewrite scripts
- Next.js 16 cache, metadata, sitemap, robots, error and not-found pages
- CMS language tabs and admin UX updates
- Public page refactors and visual/interaction updates
- Production audit, backup, security, performance, and SEO additions from this pass

Recommended checkpoint commands after review:

```bash
git add lib/create_admin_config.sql lib/insert_admin_pin.sql lib/grant_public_table_permissions.sql lib/supabase-new-project-bootstrap*.sql lib/restore_*.mjs lib/restore_*.sql
git commit -m "Restore Supabase project baseline"

git add lib/migrate_public_*_to_storage.mjs lib/rewrite_database_asset_urls_to_storage.mjs lib/audit_supabase_asset_coverage.mjs lib/storage*.ts lib/image-loader.ts components/hero-background-video.tsx
git commit -m "Migrate website media to Supabase Storage"

git add app/robots.ts app/sitemap.ts app/error.tsx app/not-found.tsx components/json-ld.tsx app/layout.tsx app/**/page.tsx
git commit -m "Improve public routes, metadata, and SEO"

git add app/superadmin components/cms-* components/superadmin-layout-client.tsx lib/actions.ts app/api/admin
git commit -m "Harden and improve superadmin CMS"
```

## 2. Production audit checklist

Run locally before deploy:

```bash
npm run lint
node node_modules/typescript/bin/tsc --noEmit
npm run build
node lib/audit_supabase_asset_coverage.mjs
node lib/audit_public_seo_and_performance.mjs
```

Run in Supabase SQL Editor:

```sql
-- Paste lib/audit_supabase_security.sql
```

Critical security expectations:

- `admin_config` must not allow public write access.
- `page_content` and `products` should not allow anonymous writes in production.
- `contact_inquiries` should not allow anonymous writes directly; public form submissions should go through `/api/contact`.
- CMS write operations must require the signed admin session cookie.
- `ADMIN_SESSION_SECRET` must be configured in production.
- `SUPABASE_SERVICE_ROLE_KEY` must be configured only on the production server, never exposed with a `NEXT_PUBLIC_` prefix.

After server env vars are set and deployed, run:

```sql
-- Paste lib/production_rls_lockdown.sql
```

## 3. Backup and restore workflow

Before every CMS migration or large content edit:

```bash
node lib/export_supabase_content_snapshot.mjs
```

The script writes JSON snapshots under `backups/supabase/`. Keep production snapshots outside the public web root and do not commit sensitive exports.

## 4. Hong Kong and Mainland validation

This workstation cannot prove real Hong Kong or Mainland China network performance. Validate from the Alibaba Cloud Hong Kong ECS after deploy:

```bash
curl -o NUL -s -w "dns=%{time_namelookup} connect=%{time_connect} tls=%{time_appconnect} ttfb=%{time_starttransfer} total=%{time_total}\n" https://aotfruit.com/zh
curl -I https://aotfruit.com/zh
curl -I https://aotfruit.com/sitemap.xml
```

Record at least:

- DNS lookup time
- TLS handshake time
- TTFB
- LCP from a browser trace
- hero image and video response headers
- cold-cache and warm-cache timings
