# เว็บผลไม้

อัปเดตล่าสุด: 2026-04-24

เอกสารนี้เป็นบันทึกการแก้ไขหลักของโปรเจกต์เว็บผลไม้ โดยสรุปงานกู้ระบบ ย้ายฐานข้อมูล ย้ายสื่อขึ้น Supabase Storage แก้ปัญหา CDN/asset delivery และคืนฟอนต์ให้ใกล้เคียงเวอร์ชันเดิม

## ภาพรวมล่าสุด

รอบล่าสุดเป็นการกู้ระบบให้กลับมาใช้งานได้บน Supabase project ใหม่ `asianoverseatrading` และทำให้สถานะโค้ดกลับมาผ่าน `lint`, `tsc`, และ `build` อีกครั้ง พร้อมยืนยันว่าหน้าเว็บหลักและ CMS ใช้งานได้ตาม flow สำคัญ

## 1. Supabase และฐานข้อมูลใหม่

ไฟล์ที่เพิ่ม:
- `lib/create_admin_config.sql`
- `lib/insert_admin_pin.sql`
- `lib/grant_public_table_permissions.sql`
- `lib/supabase-new-project-bootstrap-complete.sql`
- `lib/restore_missing_product_categories.sql`

สิ่งที่ทำ:
- สร้างและตรวจสอบตารางหลักครบ:
  - `page_content`
  - `products`
  - `contact_inquiries`
  - `admin_config`
- สร้าง bucket `website-assets`
- เพิ่ม grants/policies ที่ CMS และ superadmin ต้องใช้
- ใส่ `pin_hash` สำหรับ PIN `260369`
- แก้ปัญหา `Invalid Code` จาก hash เดิมผิดและสิทธิ์อ่าน `admin_config` ไม่พอ

สถานะยืนยัน:
- superadmin login ใช้งานได้กับฐานข้อมูลใหม่
- bucket `website-assets` ใช้งานได้
- ตารางที่โค้ดใช้งานมีครบ

## 2. กู้ content และสินค้า

ไฟล์ที่เพิ่ม:
- `lib/restore_page_content_from_project_defaults.mjs`
- `lib/restore_missing_product_categories.sql`

สิ่งที่ทำ:
- กู้ `page_content` จากค่าตั้งต้นในโปรเจกต์
- กู้หน้า:
  - `home`
  - `about`
  - `contact`
  - `logistics`
  - `products_page`
- กู้สินค้าที่หาย:
  - `Jackfruit`
  - `Pineapple`
- จัดลำดับสินค้าให้กลับมาเป็นลำดับเดิม

สถานะยืนยัน:
- `page_content` มีครบ 5 หน้า
- `products` มีครบ 6 รายการ

## 3. ย้ายรูปจาก public/images ขึ้น Supabase Storage

ไฟล์ที่เพิ่มหรือแก้:
- `lib/migrate_public_images_to_storage.mjs`
- `lib/rewrite_database_asset_urls_to_storage.mjs`
- `lib/image-loader.ts`

สิ่งที่ทำ:
- อัปโหลดรูปจาก `public/images` ขึ้น `website-assets/images/*`
- rewrite `products.image_url` ให้ชี้ไป Storage URL
- rewrite asset URLs ใน `page_content` ให้ชี้ไป Storage URL
- แก้ปัญหารูปหายทั้งเว็บจากการใช้ `storage/v1/render/image/public/...`
- เปลี่ยนกลับมาใช้ `storage/v1/object/public/...` ซึ่งทำงานได้จริงในโปรเจกต์นี้

สถานะยืนยัน:
- อัปโหลดรูปขึ้น Storage สำเร็จ 37 ไฟล์
- `products` ทั้ง 6 รายการใช้ Storage URL
- `page_content` ไม่เหลือ local image path ค้างใน database

## 4. ย้ายวิดีโอจาก public/videos ขึ้น Supabase Storage

ไฟล์ที่เพิ่มหรือแก้:
- `lib/storage-asset-url.ts`
- `lib/migrate_public_videos_to_storage.mjs`
- `components/hero-background-video.tsx`

สิ่งที่ทำ:
- อัปโหลด `public/videos/logistics-hero-ship.mp4` ขึ้น Storage
- เพิ่ม helper `resolveStorageAssetUrl()` สำหรับ `/images/...` และ `/videos/...`
- ปรับ `HeroBackgroundVideo` ให้ใช้ helper นี้โดยตรง

สถานะยืนยัน:
- hero video หน้า logistics ใช้งานผ่าน Supabase Storage ได้แล้ว

## 5. ตรวจ asset coverage ทั้งโปรเจกต์

ไฟล์ที่เพิ่ม:
- `lib/audit_supabase_asset_coverage.mjs`

ขอบเขตการตรวจ:
- public routes:
  - `/`
  - `/about`
  - `/products`
  - `/logistics`
  - `/contact`
- superadmin routes:
  - `/superadmin/home`
  - `/superadmin/about`
  - `/superadmin/products`
  - `/superadmin/logistics`
  - `/superadmin/contact`
- ตรวจทั้งฝั่ง code refs และ live database

ผลยืนยัน:
- public pages ที่ใช้ `next/image` วิ่งผ่าน custom Supabase loader
- logistics video วิ่งผ่าน storage helper
- `page_content` ไม่เหลือ local asset refs
- `products` 6/6 รายการใช้ Storage URL

## 6. คืนฟอนต์ให้ใกล้เคียงเวอร์ชันเดิม

ไฟล์ที่แก้:
- `app/layout.tsx`
- `app/globals.css`
- `components/superadmin-layout-client.tsx`
- `app/superadmin/login/page.tsx`

สิ่งที่ทำ:
- คืน `next/font/google` สำหรับ:
  - `Montserrat`
  - `Open Sans`
  - `Prompt`
  - `Maitree`
- คืน CSS variable mapping ของฟอนต์ให้ใกล้เวอร์ชันเดิม
- คืนหน้าตาฟอนต์ของฝั่งเว็บและ superadmin ให้ใกล้ของเดิมมากที่สุด

## 7. แก้ lint, type, และ build blocker

ไฟล์สำคัญที่แก้ในช่วงกู้ระบบ:
- `components/theme-switcher.tsx`
- `lib/locale.ts`
- `app/[lang]/page.tsx`
- `app/[lang]/about/page.tsx`
- `app/[lang]/contact/page.tsx`
- `app/[lang]/logistics/page.tsx`
- `app/[lang]/products/page.tsx`
- `app/layout.tsx`
- `app/globals.css`
- `components/superadmin-layout-client.tsx`
- `app/superadmin/login/page.tsx`
- `lib/image-loader.ts`
- `components/hero-background-video.tsx`

ผลตรวจล่าสุด:
- `npm.cmd run lint` ผ่าน
- `node node_modules\\typescript\\bin\\tsc --noEmit` ผ่าน
- `npm.cmd run build` ผ่าน

## 8. สถานะล่าสุดที่ยืนยันแล้ว

ใช้งานได้:
- CMS save flow
- superadmin login
- content หลักของเว็บ
- product categories ครบ 6 รายการ
- รูปและวิดีโอที่ย้ายจาก `public` ขึ้น Supabase Storage แล้ว
- asset ที่ย้ายแล้ววิ่งผ่าน Supabase Storage/CDN
- ฟอนต์กลับมาใกล้ของเดิม
- repo กลับมาผ่าน lint/type/build

## 9. พัฒนาที่เพิ่มขึ้นจากการตรวจล่าสุด

สิ่งที่พบเพิ่มใน working tree ล่าสุด และยังไม่ได้ถูกรวมไว้ครบในสรุปด้านบน มีดังนี้:

### SEO และการค้นหา
- เพิ่ม `app/robots.ts` เพื่อประกาศ crawl rules และชี้ไป `sitemap.xml`
- เพิ่ม `app/sitemap.ts` สำหรับ route หลักทั้ง 3 ภาษา `th / en / zh`
- เพิ่ม `components/json-ld.tsx` และผูก `Organization`, `WholesaleStore`, `BreadcrumbList` schema กับหน้า public
- ปรับ `app/layout.tsx` ให้มี `canonical` และ `alternates` รองรับโครงสร้างหลายภาษา

### Error Handling และความครบของ route
- เพิ่ม `app/error.tsx` สำหรับ global runtime error fallback
- เพิ่ม `app/not-found.tsx` สำหรับ 404 page
- หน้า public หลัก (`home/about/products/logistics/contact`) ถูก refactor ให้เรียก `notFound()` เมื่อข้อมูลจาก Supabase ไม่ครบ แทนการพยายาม fallback แบบเงียบๆ

### Next.js cache และการอัปเดตข้อมูลหลังบ้าน
- หน้า public หลักย้ายไปใช้ `'use cache'`, `cacheLife()`, และ `cacheTag()` ตามรายหน้า
- `lib/actions.ts` ถูกปรับให้ revalidate ผ่าน `revalidateTag()` และ `revalidatePath()` แบบสอดคล้องกับโครงสร้าง cache ใหม่
- route ย่อรูป `app/api/cdn/image/route.ts` ถูกตั้ง cache ระดับสัปดาห์เพื่อลดภาระการประมวลผล

### การปรับโครงสร้างหน้า public
- หน้า `app/page.tsx`, `app/about/page.tsx`, `app/products/page.tsx`, `app/logistics/page.tsx`, `app/contact/page.tsx` ถูก refactor ครั้งใหญ่
- แนวทางใหม่คือดึง content จาก Supabase โดยตรง, สร้าง metadata จากข้อมูลจริงของแต่ละภาษา, และห่อ content ด้วย `Suspense`
- มีการลด hardcoded fallback จำนวนมาก ทำให้หน้าเว็บขึ้นกับข้อมูลจริงในฐานข้อมูลมากขึ้น

### CMS และ superadmin
- เพิ่ม `components/cms-language-tabs.tsx` เพื่อแยกการแก้ไขภาษา `TH / EN / CH` ให้ชัดใน CMS
- หน้า `app/superadmin/home/page.tsx`, `about`, `products`, `logistics`, `contact` ถูกปรับให้ใช้ language tabs และ flow แก้ไขรายภาษาที่ชัดขึ้น
- `app/superadmin/layout.tsx` ถูกห่อด้วย `Suspense` และ `components/superadmin-layout-client.tsx` ถูกปรับต่อเนื่องเพื่อให้ UX ฝั่งหลังบ้านนิ่งขึ้น

### UI/UX เพิ่มเติม
- เพิ่ม `components/scroll-reveal.tsx` และผูกกับ layout เพื่อใช้ reveal-on-scroll animation แบบกลางระบบ
- ปรับ `app/globals.css` และ component หลายตัว เช่น `overview-section`, `product-categories-*`, `site-header`, `contact-form` เพื่อยกระดับ interaction และความสม่ำเสมอของหน้าเว็บ

## 10. ข้อสรุปปัจจุบัน

จากหลักฐานใน repo ตอนนี้ เว็บผลไม้ไม่ได้มีแค่งานกู้ระบบกับย้าย asset ขึ้น Supabase แล้ว แต่กำลังถูกยกระดับต่อใน 4 แกนหลัก:
- โครงสร้างหน้า public ให้เป็น data-driven มากขึ้น
- SEO/AEO สำหรับหลายภาษา
- cache invalidation ให้สอดคล้องกับ Next.js รุ่นใหม่
- CMS/superadmin ให้แก้คอนเทนต์หลายภาษาได้เป็นระบบขึ้น

## 11. อัปเดต production readiness และ security lockdown

อัปเดตล่าสุด: 2026-04-25

### Checkpoint และ commit ล่าสุด
- สร้าง checkpoint หลัก:
  - `274cd73 Prepare fruit website for production`
  - `c288bbf Fix Supabase security audit query`
  - `e05a409 Harden Supabase production access`
  - `e667a33 Keep CMS storage uploads working during RLS lockdown`
  - `29564e5 Grant Supabase service role for admin APIs`
- สถานะ repo หลังงานล่าสุด: เหลือเฉพาะไฟล์รูปจากแชตที่ untracked (`image.png`, `image889.png`) ไม่เกี่ยวกับโค้ด

### Admin session และ CMS security
- เพิ่ม signed HTTP-only admin session cookie ใน `lib/admin-auth.ts`
- เพิ่ม API ตรวจ session/logout ที่ `app/api/admin/session/route.ts`
- `app/api/admin/verify-pin/route.ts` เปลี่ยนไปอ่าน `admin_config.pin_hash` ผ่าน server-side service role
- เพิ่ม rate limit สำหรับ PIN verification: 5 ครั้งต่อ 1 นาทีต่อ client key
- แก้ `app/superadmin/login/page.tsx` ไม่ให้ redirect จาก `localStorage` เก่าโดยไม่ตรวจ session cookie จริง
- `lib/actions.ts` บังคับ `assertAdminSession()` ก่อนเขียน:
  - `savePageContent`
  - `saveProduct`
  - `reorderProducts`
  - `refreshCache`
- ปรับ cache invalidation ใน Server Actions จาก `revalidateTag(tag)` เป็น `updateTag(tag)` ให้ตรง Next.js 16

### Supabase production RLS
- เพิ่ม `lib/production_rls_lockdown.sql`
- ผลหลังรัน production lockdown:
  - `page_content` เหลือ public policy เฉพาะ `SELECT`
  - `products` เหลือ public policy เฉพาะ `SELECT`
  - `admin_config` ไม่มี public policy แล้ว
  - `contact_inquiries` ไม่มี public policy แล้ว
- เพิ่ม grant ให้ `service_role` ใช้งาน table ที่ server-side API ต้องใช้:
  - `page_content`
  - `products`
  - `contact_inquiries`
  - `admin_config`
- ตรวจ service role แล้วอ่าน `admin_config.pin_hash` ได้:
  - `OK key=pin_hash hashLength=60 hashPrefix=$2b$***`
- `lib/audit_supabase_security.sql` ถูกแก้ให้ใช้ `pg_class.relforcerowsecurity` แทน `pg_tables.forcerowsecurity`

### Environment variables
- ตั้ง `ADMIN_SESSION_SECRET` ใน `.env.local` แล้ว ความยาว 64 ตัวอักษร
- ตรวจพบ `SUPABASE_SERVICE_ROLE_KEY` ใน `.env.local` แล้ว และ decode payload ยืนยัน:
  - `role=service_role`
  - `ref=catraqzmtnuirjmkljxo`
- production server ต้องตั้ง env ครบ:
  - `ADMIN_SESSION_SECRET`
  - `SUPABASE_SERVICE_ROLE_KEY`
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET`

### Contact form และ public write
- `components/contact-form.tsx` เปลี่ยนจาก insert `contact_inquiries` ตรงจาก browser ไปยิง `/api/contact`
- เพิ่ม `app/api/contact/route.ts`
- `/api/contact` ใช้ `SUPABASE_SERVICE_ROLE_KEY` ฝั่ง server เพื่อ insert inquiry
- เพิ่ม rate limit contact form: 3 ครั้งต่อ 1 นาทีต่อ client key
- ตรวจ input ขั้นพื้นฐาน:
  - name ต้องมี
  - email ต้องมีและมี `@`
  - message ต้องมี
  - จำกัดความยาว field ก่อน insert

### SEO เชิงธุรกิจ
- เพิ่มหน้า product detail ที่ crawl ได้จริง:
  - `app/products/[slug]/page.tsx`
  - `app/[lang]/products/[slug]/page.tsx`
- เพิ่มข้อมูล SEO รายสินค้าใน `lib/product-seo.ts`
- เพิ่ม route รายสินค้าใน sitemap ครบ 3 ภาษาและ 6 product keys:
  - `durian`
  - `coconut`
  - `mango`
  - `mangosteen`
  - `jackfruit`
  - `pineapple`
- หน้า product detail มี:
  - Product schema
  - FAQ schema
  - Breadcrumb schema
  - canonical/alternate metadata
  - internal links ไป contact/logistics
- `components/product-categories-client.tsx` เปลี่ยน card สินค้าให้ลิงก์ไปหน้า product detail แทน modal-only flow

### Asset optimization และ Supabase Storage
- เพิ่ม `lib/optimize_public_assets.mjs`
- เพิ่มรายงาน `docs/optimized-asset-report.md`
- สร้างไฟล์ WebP ใน `public/optimized-assets/images`
- ผลลดขนาดสำคัญ:
  - `team-logistics.jpg`: 3459.2 KB -> 159.6 KB
  - `pc.png`: 2221.7 KB -> 201.4 KB
  - `category-coconut-modal-new.png`: 1367.6 KB -> 72.3 KB
  - `home-hero-durian-v2.jpg`: 700.1 KB -> 127.2 KB
  - `marketing-world-map.png`: 842.2 KB -> 39.3 KB
- `ffmpeg` ยังไม่มีในเครื่องนี้ จึงยังไม่ได้ re-encode `public/videos/logistics-hero-ship.mp4`
- ก่อน rewrite database ได้ export snapshot:
  - `backups/supabase/content-snapshot-2026-04-25T06-40-51-071Z.json`
- รัน `lib/rewrite_database_asset_urls_to_storage.mjs` แล้ว:
  - `updatedPageContentCount`: 5
  - `updatedProductsCount`: 0
- audit หลัง rewrite:
  - `page_content` ไม่เหลือ local asset refs
  - `products` ใช้ Storage URL ครบ 6/6

### Production audit tooling
- เพิ่ม npm scripts:
  - `npm run audit:assets`
  - `npm run audit:public`
  - `npm run backup:content`
  - `npm run optimize:assets`
- เพิ่ม `lib/audit_public_seo_and_performance.mjs`
- เพิ่ม `lib/export_supabase_content_snapshot.mjs`
- เพิ่ม `docs/production-readiness-audit.md`
- อัปเดต `docs/production-deploy-checklist.md` ให้รวม env และ audit commands ล่าสุด

### Validation ล่าสุด
- ผ่าน:
  - `npm.cmd run lint`
  - `node node_modules\\typescript\\bin\\tsc --noEmit`
  - `npm.cmd run build`
- local production audit บน `http://localhost:3100` ผ่าน `200 OK`:
  - `/th`
  - `/en`
  - `/zh`
  - `/th/about`
  - `/en/products`
  - `/zh/products`
  - `/zh/logistics`
  - `/th/contact`
  - `/sitemap.xml`
  - `/robots.txt`

### งานที่ควรทำต่อ
- Deploy commit ล่าสุดขึ้น production server
- restart Next.js/PM2 process หลังตั้ง env
- ถ้า browser ยังติด session เก่า ให้ล้าง:
  - `localStorage.removeItem("aot_admin_session")`
  - `localStorage.removeItem("aot_admin_session_expires_at")`
- ทดสอบ `/superadmin/login` ด้วย PIN เดิมอีกครั้ง
- ย้าย CMS media upload/delete ไปผ่าน server API ในรอบถัดไป แล้วจึง lockdown Supabase Storage write/delete policies
- ติดตั้ง `ffmpeg` และ re-encode `public/videos/logistics-hero-ship.mp4`
