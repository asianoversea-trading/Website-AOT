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
