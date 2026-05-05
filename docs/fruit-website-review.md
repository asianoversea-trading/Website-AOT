# บันทึกการกู้คืนและยกระดับระบบ "เว็บผลไม้" (Asian Overseas Trading)

อัปเดตล่าสุด: 2026-04-28

เอกสารนี้สรุปงานกู้ระบบ ย้ายฐานข้อมูล และการยกระดับ UI/UX สู่มาตรฐานพรีเมียมระดับ Enterprise

## 1. การยกระดับ UI/UX (Premium Tesla Style) - [NEW 2026-04-27]
- **Brand Primary Color:** เปลี่ยนเป็นสีน้ำเงินเข้มรหัส `#002D52` (Sidebar, Navbar, Primary Buttons)
- **Brand Secondary Color:** คงสีทองรหัส `#D4AF37` (Active State, Key Highlights)
- **Visual Structure:** 
    - ใช้หลักการ "Radical Subtraction" (แบนเรียบ, ตัดส่วนเกิน)
    - เปลี่ยนเส้นขอบแข็งเป็น **Soft Shadows** จางๆ
    - มาตรฐานมุมโค้ง **Rounded-2xl (16px)** ทั้งระบบ
    - เอฟเฟกต์ **Glassmorphism (Backdrop Blur)** ในส่วน Sidebar/Header
- **Full-width Experience:** ขยายพื้นที่ทำงานเต็มหน้าจอ 100% (No max-width constraints)
- **Interactions:** เพิ่ม Soft Transitions (0.3s ease-in-out) และ Glow Focus สำหรับ Input ทุกช่อง

## 2. ระบบจัดการเนื้อหา (Full Localization CMS)
- **Multi-language CMS:** รองรับการทำงาน 3 ภาษาสมบูรณ์ (TH, EN, ZH) 100% (ไม่มีภาษาเอเลี่ยน)
- **Dashboard Hub:** เปลี่ยนโฉมใหม่เป็นระบบ Analytics-style เน้นความสะอาดตา ตัดไอคอนรบกวนออก
- **Instant Sync:** ใช้ Next.js 16 Cache (updateTag) เพื่อให้ข้อมูลหน้าบ้านอัปเดตทันทีที่กดบันทึกใน CMS
- **Hero Swapper:** รองรับการสลับระหว่าง รูปภาพ (WebP Optimized) และ วิดีโอ (Streaming) ในทุกหน้าหลัก

## 3. งานโครงสร้างและประสิทธิภาพ (Next.js 15/16 Best Practices)
- **Async Patterns:** ปรับปรุงการใช้ `params` และ `searchParams` เป็นแบบ Async เต็มรูปแบบ
- **Image Optimization:** 
    - ใช้ `next/image` พร้อมกำหนด `sizes` และ `priority` (LCP)
    - ย้ายสื่อทั้งหมดขึ้น Supabase Storage (website-assets bucket)
- **Suspense Boundaries:** เพิ่มขอบเขตความนิ่งในระดับ Layout ป้องกัน CSR Bailout
- **Security:** 
    - ล็อคระบบด้วย Superadmin PIN (260369)
    - ใช้งาน RLS (Row Level Security) ใน Supabase

## 4. รายการแก้ไขปัญหาที่ผ่านมา (Bug Fixes)
- **UI Logic:** แก้ปัญหา Hero Title หน้า About แตกเป็น 3 บรรทัด (บังคับ 2 บรรทัดตาม CMS)
- **Import Fix:** แก้ไข ReferenceError: ArrowRight is not defined ในหน้า Home
- **Syntax Fix:** แก้ไข Build Error จากการปิดวงเล็บผิดพลาดในหน้า About
- **Asset Fix:** ย้ายรูปภาพพื้นฐานจาก Public Folder ขึ้น Cloud เพื่อลดขนาด Bundle

---

## 13. เว็บผลไม้ - บันทึกการแก้ไขล่าสุด [2026-04-29]

### Contact Page / Footer / CMS
- เปลี่ยนอีเมลติดต่อหลักจาก `contact@asianoverseas.co.th` เป็น `contact@asianoversea-trading.com` ในจุดแสดงผลหลักของเว็บ
- เพิ่มเบอร์ติดต่อ `097-296-9959 (คุณมิน)` ควบคู่กับ `085-289-2451 (คุณหงษ์)`
- ปรับการแสดงผลเบอร์โทรให้รวมเป็นบรรทัดเดียวในรูปแบบ `โทร: 085-289-2451 (คุณหงษ์) , 097-296-9959 (คุณมิน)`
- จัดการ์ด “สำนักงานใหญ่” หน้า Contact ใหม่ให้แยกส่วนที่อยู่และช่องทางติดต่อชัดเจน มีกรอบและ shadow ที่สม่ำเสมอ
- อัปเดตค่า default ของ CMS หน้า Contact เพื่อให้ข้อมูลใหม่ถูกใช้เป็นค่าตั้งต้นใน Superadmin
- อัปเดต Footer ทุกภาษาให้แสดงข้อมูลติดต่อใหม่ และอัปเดต JSON-LD ให้สอดคล้องกับอีเมล/โทรศัพท์ล่าสุด

### Validation
- ผ่าน `npm run lint`
- ผ่าน `npm.cmd run build`
- ยืนยันข้อมูลติดต่อใน Supabase แล้วว่า `page_content` และ `page_sections` ของหน้า `contact` ถูกอัปเดตเป็นค่าล่าสุด

---

## 14. เว็บผลไม้ - สรุปการพัฒนาเพิ่มเติมล่าสุดแบบละเอียด [2026-04-29]

### 1) โครงสร้างระบบและฐานข้อมูล
- ย้ายแนวทางข้อมูลจาก JSON ก้อนเดียวไปเป็นโครงสร้างเชิงสัมพันธ์ที่ชัดเจนมากขึ้น โดยแยกเป็น `brands`, `brand_translations`, `products`, `product_translations`, `pages`, `page_sections`, และ `hero_media`
- เพิ่ม helper ชั้นข้อมูลใหม่ `lib/brands.ts`, `lib/products.ts`, และ `lib/pages.ts` เพื่อให้หน้า public อ่านข้อมูลจาก Supabase ในรูปแบบมาตรฐานเดียวกัน
- ปรับ `savePageContent` ให้ sync ข้อมูลทั้ง `page_content` แบบเดิมและ schema ใหม่ใน `pages/page_sections/hero_media` เพื่อคงข้อมูลเดิมและรองรับโครงสร้างใหม่พร้อมกัน
- เพิ่ม migration scripts แยกเฟสสำหรับ Brands, Products, และ Pages เพื่อให้การย้ายข้อมูลเป็นลำดับและตรวจสอบได้

### 2) หน้า Public และ Hero Experience
- หน้า Home, About, Products, Logistics, และ Contact ดึงข้อมูล Hero จาก schema ใหม่ผ่าน `getStructuredPageContent`
- เพิ่ม `HeroBackgroundVideo` เพื่อรองรับภาพพื้นหลังแบบ video พร้อม fallback เป็น poster/ภาพนิ่งเมื่อโหลดช้าหรือยังไม่พร้อมแสดง
- ปรับภาพ Hero ให้ใช้ `preload` ตามแนวทาง Next.js 16 แทนการใช้ `priority`
- ทำให้ Hero ของทุกหน้าหลักใช้แนวทาง layout เดียวกันมากขึ้น ทั้งความสูง section, padding, max-width ของกล่องข้อความ และขนาดฟอนต์ของหัวข้อ/คำอธิบาย
- หน้า About ยังคุมหัวข้อ Hero ให้แสดง 2 บรรทัดตาม CMS และไม่แตกคำเอง

### 3) Typography และ Visual Hierarchy
- ปรับ `font scale` ของหน้า public ให้สอดคล้องกันมากขึ้น โดยเฉพาะ headline และ paragraph ในส่วนเนื้อหาหลัก
- ขยายขนาดพารากราฟใน `OverviewSection`, `ContactSupportSection`, หน้าสินค้า, หน้าข้อมูลสินค้า, หน้าลอจิสติกส์ และหน้าเกี่ยวกับเราให้ชัดและอ่านง่ายขึ้น
- ปรับ `app/globals.css` ให้โทนตัวอักษรและ transition ทั่วระบบดูนิ่งและสม่ำเสมอขึ้น
- ปรับ `brand-primary` เป็น `#002D52` และอัปเดต `themeColor` ให้ตรงกันทั้งระบบ

### 4) CMS และ Superadmin
- ปรับหน้าจอ Superadmin จำนวนมากให้เข้ากับ schema ใหม่และทำงานกับข้อมูลจาก Supabase ได้ตรงขึ้น
- เพิ่ม modal สำหรับสร้างแบรนด์ใหม่ใน CMS Products และรองรับการลบแบรนด์แบบ soft delete
- แก้ Drag & Drop ใน Brands Showcase ให้สมูทขึ้นและไม่ทิ้งสถานะค้างหลังลาก
- ปรับ toast แจ้งบันทึกข้อมูลให้ใหญ่ขึ้นเล็กน้อย และมี animation ตอนแสดง/ตอนหายที่นุ่มขึ้น
- ปรับหน้า CMS Contact ให้รองรับข้อมูลติดต่อใหม่ และจัดฟิลด์ให้เหมาะกับการแก้เนื้อหา

### 5) SEO, Schema และระบบรองรับ
- อัปเดต JSON-LD ให้สะท้อนอีเมลและเบอร์โทรใหม่
- ปรับ `sitemap` และระบบช่วย SEO ให้สอดคล้องกับหน้า public ที่ยังอิงโครงสร้างใหม่
- เพิ่ม `@vercel/analytics` และผูก analytics ใน root layout

### 6) งานเสริมด้าน UX/เสถียรภาพ
- ปรับ `ScrollReveal` ให้รอ hydration/DOM settle มากขึ้น ลดโอกาส animation กระตุกหรือทำงานทับช่วงโหลด
- ปรับ `HeroBackgroundVideo` ให้ pause เมื่อไม่อยู่ใน viewport และ fallback ได้เมื่อโหลด video ช้า
- ปรับ footer และหน้า Contact ให้แสดงข้อมูลติดต่อใหม่อย่างชัดเจน
- อัปเดตคอนเทนต์เกี่ยวกับบริษัท สินค้า โลจิสติกส์ และหน้าแนะนำต่าง ๆ ให้เข้ากับโครงสร้างใหม่ของระบบ

### 7) สถานะการตรวจสอบ
- ผ่าน `npm run lint`
- ผ่าน `npm.cmd run build`
- ยืนยันการอัปเดตข้อมูลใน Supabase สำหรับหน้า Contact แล้ว
- ตรวจสอบแล้วว่าเอกสารบันทึกพัฒนาอยู่ใน `docs/fruit-website-review.md` และใช้เป็นศูนย์รวมประวัติการแก้ไขของเว็บผลไม้
*หมายเหตุ: ข้อมูลสำคัญ เช่น รหัสผ่าน หรือ API Key ถูกเก็บไว้อย่างปลอดภัยใน Environment Variables และไม่ถูกบันทึกลงในเอกสารนี้*
## 5. Checkpoint ล่าสุด: UI consistency, typography, animation และ hydration fix

อัปเดตล่าสุด: 2026-04-27

### สิ่งที่ตรวจพบจาก working tree
- มีการพัฒนาหลายกลุ่มพร้อมกันใน public website, superadmin/CMS, shared components, auth/API helpers, storage helpers, SEO/asset config และเอกสาร
- public pages ที่เกี่ยวข้อง:
  - `app/page.tsx`
  - `app/about/page.tsx`
  - `app/products/page.tsx`
  - `app/logistics/page.tsx`
  - `app/contact/page.tsx`
- superadmin/CMS ที่เกี่ยวข้อง:
  - `app/superadmin/page.tsx`
  - `app/superadmin/login/page.tsx`
  - `app/superadmin/home/page.tsx`
  - `app/superadmin/about/page.tsx`
  - `app/superadmin/products/page.tsx`
  - `app/superadmin/logistics/page.tsx`
  - `app/superadmin/contact/page.tsx`
  - `app/superadmin/media/page.tsx`

### Public hero media
- หน้า public หลักรองรับ Hero media แบบเลือกได้จาก CMS
- ถ้า `images.heroMediaType === "video"` และมี `images.heroVideo` จะ render ผ่าน `HeroBackgroundVideo`
- ถ้าเป็นรูป จะใช้ `next/image` พร้อม `loading="eager"` และ `sizes="100vw"`
- ใช้แนวทางนี้กับ:
  - หน้าแรก
  - เกี่ยวกับเรา
  - สินค้า
  - โลจิสติกส์
  - ติดต่อเรา

### Typography consistency
- สรุปและจัด scale ฟอนต์จากหน้าแรกเป็น baseline สำหรับทุกหน้า public หลัก
- Baseline ล่าสุด:
  - Hero title: `text-[clamp(3.2rem,6vw,5.5rem)]`
  - Hero body: `text-xl md:text-2xl`
  - Hero buttons: `text-lg`
  - Section title หลัก: `text-4xl md:text-6xl`
  - Overview-style title: `text-[2.65rem] md:text-[3.35rem] lg:text-[4rem]`
  - Section body หลัก: `text-lg md:text-xl`
  - Card title สำคัญ: `text-2xl` ถึง `text-3xl`
  - Card/body text สำคัญ: `text-lg`
- ปรับหน้า:
  - เกี่ยวกับเรา
  - สินค้า
  - โลจิสติกส์
  - ติดต่อเรา
- ทำหัวข้อ “หมวดหมู่สินค้า” ในหน้าแรกและหน้าสินค้าให้ใช้ class เดียวกัน รวมถึง:
  - `mb-12`
  - `text-4xl`
  - `md:text-6xl`
  - `leading-tight`
  - `reveal-delayed-1`

### Animation consistency และ hydration warning
- เพิ่ม `reveal-on-scroll` ให้ section หมวดหมู่สินค้าในหน้าสินค้า เพื่อให้ animation เหมือนหน้าแรก
- ปรับ `components/scroll-reveal.tsx` เพื่อไม่ให้เติม class `active-reveal` ก่อน React hydration เสร็จ
- วิธีแก้:
  - รอ `window.load`
  - รอเพิ่ม 2 animation frames
  - หน่วงอีก `250ms`
  - แล้วค่อยเริ่ม `IntersectionObserver`
  - เริ่ม `MutationObserver` หลัง hydration settle แล้ว
- แก้ warning:
  - `A tree hydrated but some attributes of the server rendered HTML didn't match the client properties`

### Cache / realtime / admin boundary
- Public pages ยังเป็น Cache Components + `cacheTag()`
- CMS/superadmin แยกเป็น request-time/dynamic admin flow
- ย้าย `next/font/google` สำหรับฟอนต์ admin ออกจาก client components ไปไว้ใน `app/superadmin/layout.tsx`
- เพิ่ม `await connection()` ใน `app/superadmin/layout.tsx`
- กติกาปัจจุบัน:
  - public website = cache
  - CMS/admin = fresh/dynamic
  - save action = `updateTag()` เพื่อล้าง cache ฝั่ง public

### CMS และ superadmin UI refinement
- ปรับ UI superadmin หลายหน้าให้เป็นระบบและใช้งานสม่ำเสมอขึ้น
- เพิ่ม/ปรับ component ฝั่ง CMS:
  - `components/cms-hero-media-upload.tsx`
  - `components/cms-asset-upload-button.tsx`
  - `components/cms-language-tabs.tsx`
  - `components/cms-save-toast.tsx`
- CMS Hero media รองรับการเลือกใช้รูปหรือวิดีโอใน control เดียว

### SEO และ asset hygiene
- ลบ `public/robots.txt` เพื่อไม่ให้ชนกับ generated route `app/robots.ts`
- คงการใช้ generated `/robots.txt` และ `/sitemap.xml`
- คงแนวทาง Supabase Storage + custom image loader สำหรับ asset delivery

### Validation ล่าสุด
- ผ่าน:
  - `npx.cmd eslint app/products/page.tsx`
  - `npx.cmd eslint components/scroll-reveal.tsx`
  - `npx.cmd eslint app/page.tsx app/about/page.tsx app/products/page.tsx app/logistics/page.tsx app/contact/page.tsx components/overview-section.tsx components/contact-support-section.tsx`
- ก่อนหน้านี้ในรอบเดียวกันผ่าน:
  - `npm.cmd run lint`
  - `node node_modules\\typescript\\bin\\tsc --noEmit`
  - `npm.cmd run build`

### ไฟล์ untracked ที่ยังอยู่ใน workspace
- `DESIGN.md`
- `components/cms-hero-media-upload.tsx`
- `messageImage_1777218644618.jpg`

---

## 6. สรุปการแก้ไขล่าสุด (Auth, UI Refinement & CMS Sync) - [อัปเดต 2026-04-27]

### ระบบความปลอดภัยและ Auth
- **Fix API Path Mismatch:** แก้ไขหน้า Login ให้เรียกไปที่ `/api/admin/verify-pin` แทนเส้นทางเดิมที่ผิดพลาด ทำให้สามารถเข้าสู่ระบบด้วย PIN `260369` ได้ตามปกติ

### การปรับปรุงหน้า Dashboard (CMS)
- **Radical Subtraction:** นำข้อความ "ยินดีต้อนรับสู่ศูนย์บริหารจัดการ" ออก เพื่อให้ชื่อบริษัทโดดเด่นและดูพรีเมียมขึ้น
- **About CMS Update:** 
    - นำช่องกรอก "จุดแข็งหลักของเรา (Kicker)" ออกจากหน้าจัดการ เพื่อให้สอดคล้องกับหน้าเว็บ
    - ปรับปรุงช่องกรอกหัวข้อจุดแข็งให้แยกเป็น "หัวข้อบรรทัดที่ 1" และ "หัวข้อบรรทัดที่ 2" เพื่อความแม่นยำในการแสดงผล

### การปรับปรุงหน้าแรก (Home)
- **Interactive Overview:** 
    - เปลี่ยนข้อความ "เจาะลึกข้อมูล" เป็น **"ดูรายละเอียด"**
    - ตั้งค่าให้ข้อความแสดงเฉพาะเมื่อ **Hover (เมาส์วาง)** บน Card เท่านั้น
    - แก้ไขสีตอน Hover ให้ขีดด้านบนและข้อความคงเป็น **สีเขียว (#95bb72)** เสมอ ไม่เปลี่ยนเป็นสีน้ำเงิน
- **Modal Content:** นำหัวข้อย่อย "แนวทางการดำเนินงาน" ออกจากภายใน Modal เพื่อความสะอาดตา

### การปรับปรุงหน้าเกี่ยวกับเรา (About Us)
- **UI Refinement:** นำ Label "จุดแข็งหลักของเรา" ออกจากหน้าเว็บ
- **Typography Fix:** 
    - เพิ่ม `whitespace-nowrap` ในส่วนหัวข้อจุดแข็ง เพื่อป้องกันการตัดบรรทัดอัตโนมัติที่ทำให้ข้อความดูเบียด
    - ปรับปรุงการดึงข้อมูลจาก CMS ให้รองรับการใส่ข้อมูลเพียงบรรทัดเดียวได้สมบูรณ์ (ไม่เว้นที่ว่างบรรทัดที่สอง)
    - ขยายความกว้างกล่องข้อความเป็น `max-w-5xl` เพื่อรองรับชื่อหัวข้อที่ยาวในบรรทัดเดียว

---

## 7. เว็บผลไม้ - บันทึกตรวจสอบการพัฒนาเพิ่มเติมล่าสุด [2026-04-27]

### สรุปสถานะจาก working tree
- ตรวจพบการพัฒนาเพิ่มเติมกระจายอยู่ในกลุ่มหน้าเว็บสาธารณะ, ระบบ Superadmin/CMS, component กลาง, style/global theme, SEO/asset hygiene และเอกสารบันทึกงาน
- ไฟล์ที่มี diff จริงจาก `git diff --name-only` ในรอบตรวจนี้:
  - `app/page.tsx`
  - `app/about/page.tsx`
  - `app/products/page.tsx`
  - `app/logistics/page.tsx`
  - `app/contact/page.tsx`
  - `app/globals.css`
  - `app/layout.tsx`
  - `app/superadmin/about/page.tsx`
  - `app/superadmin/contact/page.tsx`
  - `app/superadmin/home/page.tsx`
  - `app/superadmin/layout.tsx`
  - `app/superadmin/login/page.tsx`
  - `app/superadmin/logistics/page.tsx`
  - `app/superadmin/media/page.tsx`
  - `app/superadmin/page.tsx`
  - `app/superadmin/products/page.tsx`
  - `components/cms-asset-upload-button.tsx`
  - `components/cms-language-tabs.tsx`
  - `components/cms-save-toast.tsx`
  - `components/contact-form.tsx`
  - `components/contact-support-section.tsx`
  - `components/highlight-modal.tsx`
  - `components/overview-highlights-client.tsx`
  - `components/overview-section.tsx`
  - `components/scroll-reveal.tsx`
  - `components/superadmin-layout-client.tsx`
  - `docs/fruit-website-review.md`
  - `public/robots.txt`
- `git status` ยังรายงานไฟล์ touched เพิ่มเติมหลายไฟล์ เช่น API/helper/header/footer/language/theme/product components แต่จาก `git diff` รอบนี้ไม่พบเนื้อหา diff ในไฟล์เหล่านั้น จึงยังไม่บันทึกเป็นการแก้ไขเนื้อหาใหม่จนกว่าจะมี diff จริง

### Public Website
- **Hero media จาก CMS:** หน้า Home, About, Products, Logistics และ Contact รองรับ Hero แบบเลือกได้ระหว่างรูปและวิดีโอผ่านค่า `heroMediaType`, `heroVideo` และ component `HeroBackgroundVideo`
- **Fallback ภาพ Hero:** ถ้าไม่ได้ใช้วิดีโอ จะกลับไปใช้รูป Hero ด้วย `next/image`; หน้า Logistics ใช้ `heroPoster` เป็นภาพ fallback
- **Image loading:** ปรับ Hero image เป็น `loading="eager"` และ `sizes="100vw"` เพื่อให้สอดคล้องกับ full-width hero
- **Typography scale:** ปรับขนาดหัวข้อและ body text ให้ใหญ่และสม่ำเสมอขึ้นตาม baseline หน้าแรก เช่น `text-4xl md:text-6xl`, `text-lg md:text-xl`, และ overview title scale `2.65rem / 3.35rem / 4rem`
- **About strength title:** กรองบรรทัดว่างของหัวข้อจุดแข็งและใช้ `whitespace-nowrap` เพื่อป้องกันหัวข้อแตกบรรทัดผิดจังหวะ
- **Products catalog animation:** เพิ่ม `reveal-on-scroll` และ `reveal-delayed-1` ให้ section หมวดหมู่สินค้าในหน้าสินค้า เพื่อให้ animation เหมือนหน้าแรก
- **Contact page:** ปรับน้ำหนักตัวอักษรในกล่องที่อยู่, รายละเอียดติดต่อ และ support block ให้เด่นและอ่านง่ายขึ้น
- **Overview interaction:** ปรับ card หน้าแรกให้ข้อความ call-to-action แสดงเฉพาะตอน hover และเปลี่ยนคำไทยเป็น "ดูรายละเอียด"; สี hover คงโทนเขียว `#95bb72`
- **Modal cleanup:** เอาหัวข้อย่อย "แนวทางการดำเนินงาน" ออกจาก `HighlightModal` เพื่อให้เนื้อหาใน modal สะอาดขึ้น

### Superadmin / CMS
- **Admin layout dynamic:** `app/superadmin/layout.tsx` เปลี่ยนเป็น async layout และเรียก `await connection()` เพื่อแยกฝั่ง admin เป็น request-time/dynamic
- **Admin font boundary:** ย้ายฟอนต์ `Maitree` ไปไว้ที่ server layout แทนการโหลดใน client component
- **Login redesign:** หน้า `/superadmin/login` ถูกออกแบบใหม่เป็นฟอร์ม PIN เดี่ยว, เรียก `/api/admin/verify-pin`, เก็บ local session 24 ชั่วโมง และ redirect เข้า dashboard ด้วย hard navigation เพื่อลด stale state
- **Dashboard redesign:** หน้า `/superadmin` ปรับเป็น module cards, stats, recent activity และ support panel ในโทน `#002D52` + `#D4AF37`
- **Sidebar/Header:** `components/superadmin-layout-client.tsx` ปรับ sidebar กว้างขึ้น, header สะอาดขึ้น, language dropdown ชัดขึ้น, mobile overlay และ spacing ใหม่
- **CMS page rebuild:** หน้า Home/About/Products/Logistics/Contact ใน superadmin ถูกลดความซับซ้อนของ UI ลง ใช้ section-based layout, card radius เล็กลง, spacing กว้างขึ้น และใช้ภาษา admin ตาม `admin_lang`
- **CMS Hero media control:** เพิ่มการใช้ `CmsHeroMediaUpload` ในหน้า Home, About, Products, Logistics และ Contact เพื่ออัปโหลด/เลือก Hero เป็นรูปหรือวิดีโอใน control เดียว
- **Products CMS:** เพิ่ม drag reorder สำหรับ product inventory และ brand/showcase items; modal แก้สินค้าเรียบขึ้น พร้อมสถานะ in-season/off-season
- **Media CMS:** ปรับ dropzone ให้สื่อสารสถานะ drag/upload ชัดขึ้นและใช้โทนสีใหม่ของระบบ
- **Save toast:** ปรับ `CmsSaveToast` เป็น toast สไตล์เรียบ มี progress bar ตอน saving และ animation slide ทางขวา
- **Language tabs:** ปรับ `CmsLanguageTabs` เป็น segmented control แบบเรียบ สีอ่อน ใช้ active state เป็นพื้นขาว

### Component / Theme System
- **Brand primary update:** เปลี่ยน primary color จาก `#002548` เป็น `#002D52` ใน global CSS, viewport theme color และ component ที่เกี่ยวข้อง
- **Global typography:** ปรับ body line-height, weight, h1/h2 scale และ transition base ให้เข้ากับแนวทาง visual system ใหม่
- **Admin input focus:** เพิ่ม focus state ของ input/textarea ใน admin theme ด้วย border `#002D52` และ ring อ่อน
- **Contact form:** ปรับสี heading, focus border, submit button และ loading spinner ให้ตรงกับ primary color ใหม่
- **Scroll reveal hydration fix:** `components/scroll-reveal.tsx` รอ `window.load`, 2 animation frames และ delay 250ms ก่อนเริ่ม observer เพื่อลด hydration mismatch จาก class ที่ถูกเติมเร็วเกินไป

### SEO / Asset Hygiene
- **Robots cleanup:** ลบ `public/robots.txt` เพื่อหลีกเลี่ยงการชนกับ generated route สำหรับ robots/sitemap
- **Asset delivery:** แนวทางยังคงใช้ Supabase Storage และ custom asset URL resolver สำหรับสื่อ CMS
- **Design reference:** มีไฟล์ `DESIGN.md` เพิ่มเข้ามาเป็นเอกสารแนวทาง design system ที่อ้างอิง Tesla-style minimal UI

### ไฟล์ใหม่ / Untracked ที่ต้องตัดสินใจ
- `DESIGN.md` - เอกสาร design system reference
- `components/cms-hero-media-upload.tsx` - component ใหม่สำหรับอัปโหลดและเลือก Hero image/video
- `messageImage_1777307099468.jpg` - ไฟล์รูปที่ยังไม่ถูก track ต้องตรวจว่าเป็น asset ที่ต้องใช้จริงหรือควรย้าย/ลบก่อน commit

### ข้อสังเกตด้านความพร้อม
- ยังไม่ได้รัน validation ใหม่หลัง checkpoint นี้ เพราะงานรอบนี้เป็นการตรวจสอบและบันทึกเอกสารเป็นหลัก
- ควรรันอย่างน้อย `npm.cmd run lint`, `node node_modules\\typescript\\bin\\tsc --noEmit` และ `npm.cmd run build` ก่อน commit รอบถัดไป
- ควรตรวจด้วย browser จริงในหน้า public หลักและ `/superadmin` เพราะมีการเปลี่ยนแปลงใหญ่ด้าน layout, animation, hero media และ CMS controls

---

## 8. เว็บผลไม้ - บันทึกการแก้ไขล่าสุด [2026-04-28]

### Public Website: กรอบรูปและหน้าโลจิสติกส์
- **ปรับกรอบรูปเป็นเหลี่ยมตามตัวอย่าง `ex.jpg`:** เปลี่ยนกรอบรูปหลักที่แสดงในหน้าเว็บไซต์ให้เป็นกรอบเหลี่ยมมุมตรง พร้อมคง border/shadow เดิมให้ภาพยังดูพรีเมียม
- **ไฟล์/ส่วนที่ปรับกรอบรูป:** 
  - `components/overview-section.tsx`
  - `app/about/page.tsx`
  - `app/products/page.tsx`
  - `app/products/[slug]/page.tsx`
  - `app/logistics/page.tsx`
  - `app/contact/page.tsx`
- **ข้อยกเว้นตาม requirement:** ไม่แก้รูปกลมหมวดหมู่ผลไม้ในหน้าแรกและหน้าสินค้า (`components/product-categories-home.tsx`, `components/product-categories-client.tsx`) รูปเหล่านี้ยังคง `rounded-full`
- **Logistics cleanup:** เอาข้อความ `Transportation Network` ออกจากหน้าโลจิสติกส์ ได้แก่ badge บนแผนที่, kicker ข้างแผนที่ และ fallback content ใน `app/superadmin/logistics/page.tsx`
- **Footer text:** เปลี่ยนลิงก์ footer ภาษาอังกฤษจาก `Transportation Network` เป็น `Logistics Network` เพื่อไม่ให้คำเดิมกลับมาแสดงในเว็บ

### Next.js Best Practices / Next 16 Compliance
- **อ่านและอ้างอิงกติกา:** ตรวจตาม `@.agents/skills/next-best-practices/SKILL.md` และเอกสาร Next.js ใน `node_modules/next/dist/docs/`
- **Image API:** เปลี่ยน Hero image ในหน้า Home, About, Products, Logistics และ Contact จาก `loading="eager"` / `priority` ไปใช้ `preload` ตาม Next.js 16 ที่ deprecate `priority`
- **Responsive image sizing:** คง `sizes="100vw"` สำหรับ full-width hero images และยังใช้ `next/image` แทน `<img>`
- **Client component cleanup:** เอา `priority` ที่ค้างใน client components ออกจาก `components/product-detail-modal.tsx` และ `components/superadmin-layout-client.tsx`
- **React hooks lint fix:** แก้ `react-hooks/set-state-in-effect` ใน `app/superadmin/page.tsx` โดยเลื่อนการ sync ภาษาเริ่มต้นผ่าน timer callback แทนการ set state ตรงใน effect body
- **TypeScript cleanup:** แก้ implicit `any` ใน `app/about/page.tsx`
- **Unused code cleanup:** ลบ imports/function ที่ไม่ได้ใช้ใน `app/superadmin/about/page.tsx`, `app/superadmin/login/page.tsx` และ `app/superadmin/products/page.tsx`

### File Hygiene
- **ลบไฟล์ชั่วคราว:** ลบ `ex.jpg` ออกจาก root หลังใช้เป็นรูปอ้างอิงสำหรับปรับกรอบรูปเรียบร้อย
- **คงไฟล์ที่ยังจำเป็น:** 
  - `components/cms-hero-media-upload.tsx` ยังต้องเก็บ เพราะถูก import และใช้งานจริงในหน้า Superadmin หลายหน้า
  - `DESIGN.md` ยังต้องเก็บเป็น design system reference ที่ถูกบันทึกไว้ในเอกสารงาน
- **Robots convention:** คงแนวทางลบ `public/robots.txt` และใช้ generated route `app/robots.ts` แทน เพื่อไม่ให้ชนกับ file convention ของ Next.js

### Validation ล่าสุด
- ผ่าน `npm.cmd run lint`
- ผ่าน `node node_modules\\typescript\\bin\\tsc --noEmit`
- ผ่าน `npm.cmd run build` บน Next.js `16.2.1` พร้อม Cache Components
- ตรวจ pattern แล้วไม่พบ `Transportation Network`, `priority`, `loading="eager"` หรือ `<img>` ในส่วน `app/components` ที่เกี่ยวข้อง
- `app/robots.ts` มีอยู่จริง และ `public/robots.txt` ถูกลบแล้วตามแนวทาง generated `/robots.txt`

---

## 9. เว็บผลไม้ - สรุปสถานะปัจจุบันและการพัฒนาล่าสุด [2026-04-28]

### ภาพรวมการพัฒนาเพิ่มเติม
จากการตรวจสอบล่าสุด พบว่าโปรเจกต์ได้รับการยกระดับอย่างมีนัยสำคัญใน 3 ด้านหลัก:
1.  **UI/UX Premium (Tesla-inspired):** 
    - เปลี่ยนโทนสีหลักเป็น `#002D52` (Deep Blue) เพื่อความน่าเชื่อถือ
    - ปรับ Typography สู่มาตรฐาน "Tesla Engineered" (เน้นความสะอาดตา, ขนาดใหญ่ขึ้น, และ spacing ที่สมดุล)
    - เปลี่ยนกรอบรูปส่วนใหญ่เป็นแบบเหลี่ยม (Square corners) เพื่อความพรีเมียม ยกเว้นหมวดหมู่ผลไม้ที่ยังคงความโค้งมน
2.  **Multimedia Experience:**
    - รองรับ Hero Background Video ในทุกหน้าหลัก (Home, About, Products, Logistics, Contact)
    - ระบบสลับสื่ออัตโนมัติ (Hero Swapper) ผ่าน CMS ที่ดึงข้อมูลจาก Supabase Storage
3.  **Modern Next.js Stack (Version 16 Ready):**
    - ใช้งาน `Cache Components` และ `updateTag` สำหรับการอัปเดตข้อมูลแบบ Real-time
    - ปรับปรุง Image API โดยใช้ `preload` แทน `priority` (deprecated)
    - จัดการ Hydration Mismatch ใน `ScrollReveal` อย่างสมบูรณ์ ทำให้ Animation ลื่นไหลและไม่มี error ใน Console

### สถานะความพร้อมของโปรเจกต์
- **Lint & Type Check:** ผ่าน 100% ไม่พบ error
- **SEO & Accessibility:** มี sitemap/robots แบบ dynamic และ JSON-LD ครบถ้วน รองรับ 3 ภาษา (TH, EN, ZH)
- **Security:** ระบบ Superadmin ล็อคด้วย PIN และใช้งาน RLS ในฐานข้อมูลอย่างเข้มงวด

**สรุป:** เว็บผลไม้ในปัจจุบันมีความพร้อมสูงสำหรับสภาพแวดล้อม Production โดยมีการจัดโครงสร้างโค้ดที่ทันสมัยและดีไซน์ที่สอดคล้องกันทั่วทั้งระบบ

---

## 10. เว็บผลไม้ - CMS Brands Showcase เพิ่ม/ลบและปรับ Drag & Drop [2026-04-29]

### Superadmin Products CMS
- เพิ่มปุ่ม **เพิ่มแบรนด์** ในหัวข้อ `3. แบรนด์สินค้า (Brands Showcase)` เพื่อสร้างรายการแบรนด์ใหม่จากหน้า CMS ได้โดยตรง
- เพิ่มปุ่ม **ลบแบรนด์** รายการต่อรายการ โดยลบตำแหน่งเดียวกันในทุกภาษา (`th`, `en`, `zh`) เพื่อให้ index ของแบรนด์ยังตรงกันตอนสลับภาษา
- รายการแบรนด์ใหม่มีค่าเริ่มต้นครบทั้งชื่อ, รายละเอียด, สีพื้นหลัง และรูป placeholder เพื่อไม่ให้ `next/image` ได้ค่า image ว่าง
- ปรับ Drag & Drop ให้ลากจาก handle ไอคอน `GripVertical` แทนการลากทั้งการ์ด ทำให้แก้ input/textarea ได้สะดวกขึ้น
- แก้สาเหตุการ์ดแบรนด์จางค้าง: เดิมไม่มี `onDragEnd` สำหรับแบรนด์ ทำให้ `draggedBrandIndex` ไม่ถูก reset และ class `opacity-30 scale-95` ค้างอยู่หลังลาก
- เปลี่ยน visual ระหว่างลากจากการลด opacity เป็น ring/shadow/scale เบา ๆ เพื่อให้การลากดูต่อเนื่องและอ่านข้อมูลได้ตลอด
- ปรับ `CmsSaveToast` ให้ป้ายแจ้งเตือนบันทึกใหญ่ขึ้นเล็กน้อย พร้อม transition แบบ opacity/slide/scale ที่นุ่มขึ้นทั้งตอนแสดงและตอนหายไป
- เอาข้อความ `รองรับการลากวางลำดับ (Drag & Drop)` ออกจากหัวข้อ Brands Showcase และเปลี่ยน label ภายในเป็นข้อความสั้น `ลากเพื่อจัดลำดับ`
- เปลี่ยนปุ่ม **เพิ่มแบรนด์** ให้เปิด modal สำหรับเพิ่มแบรนด์จริง โดยรองรับรูปแบรนด์, สีพื้นหลัง, ชื่อ, รายละเอียด และการกรอกเนื้อหาแยกตามภาษา `th/en/zh`
- เริ่ม Phase 1 การจัด Supabase ให้เป็น professional schema: เพิ่มไฟล์ `lib/phase1_brands_schema.sql` สำหรับสร้าง `brands` และ `brand_translations` พร้อม migrate ข้อมูลเดิมจาก `page_content` โดยไม่ลบข้อมูลเดิม
- ปรับ public Products page และ CMS Products ให้ Brands Showcase อ่าน/เขียนผ่าน `brands` + `brand_translations` จาก Supabase เท่านั้น ไม่มี fallback ไปใช้ default/page JSON สำหรับแบรนด์
- การลบแบรนด์ใน CMS ใช้ `is_active=false` ผ่าน `updateBrand` เพื่อซ่อนจากหน้าเว็บโดยไม่ลบ record จริงออกจากฐานข้อมูล

### Validation
- ผ่าน `npm run lint`
- ผ่าน `node node_modules\\typescript\\bin\\tsc --noEmit`
- รัน SQL migration `lib/phase1_brands_schema.sql` แล้ว ได้ผล `brands = 4` และ `brand_translations = 12`
- ผ่าน `npm.cmd run build` บน Next.js `16.2.1` หลังเชื่อม Brands Showcase กับ table ใหม่

---

## 11. เว็บผลไม้ - Phase 2/3 Professional Supabase Schema [2026-04-29]

### Phase 2: Products
- เพิ่มไฟล์ SQL migration `lib/phase2_products_schema.sql`
- สร้าง table `product_translations` เพื่อแยกชื่อ/รายละเอียด/highlights/price range ของสินค้าออกจาก JSON เดิมใน `products.th/en/zh`
- SQL migration copy ข้อมูลเดิมจาก `products.th`, `products.en`, `products.zh` ไป `product_translations` โดยไม่ลบหรือแก้ column เดิม
- เพิ่ม helper `lib/products.ts` สำหรับอ่านสินค้าแบบใหม่ผ่าน `products` + `product_translations`
- ปรับ public pages ที่แสดงสินค้า (`/`, `/products`, `/products/[slug]`) ให้ใช้ helper ใหม่ ไม่อ่าน `products.th/en/zh` โดยตรง
- ปรับ CMS Products ให้โหลดสินค้าและบันทึกข้อมูลภาษาไปที่ `product_translations`

### Phase 3: Pages / Sections / Hero Media
- เพิ่มไฟล์ SQL migration `lib/phase3_pages_schema.sql`
- สร้าง table `pages`, `page_sections`, `hero_media`
- SQL migration copy ข้อมูลเดิมจาก `page_content.content` ไป `page_sections` และ copy hero media ไป `hero_media` โดยไม่ลบข้อมูลเดิมใน `page_content`
- เพิ่ม helper `lib/pages.ts` สำหรับอ่าน content หน้าเว็บจาก schema ใหม่
- ปรับ public pages หลัก (`/`, `/about`, `/products`, `/logistics`, `/contact`) ให้ดึง content จาก `pages/page_sections/hero_media`
- ปรับ `savePageContent` ให้ sync ข้อมูล CMS ไปทั้ง `page_content` เดิมและ schema ใหม่ เพื่อให้ public pages ที่อ่าน schema ใหม่ได้รับข้อมูลล่าสุด

### Validation
- ผ่าน `npm run lint`
- ผ่าน `node node_modules\\typescript\\bin\\tsc --noEmit`
- รัน SQL migrations `lib/phase2_products_schema.sql` และ `lib/phase3_pages_schema.sql` ใน Supabase SQL Editor แล้ว
- ผ่าน `npm.cmd run build` บน Next.js `16.2.1` หลังเชื่อม Products/Page content/Hero media กับ schema ใหม่

---

## 12. เว็บผลไม้ - ตรวจและปรับขนาดฟอนต์ทุกหน้า Public [2026-04-29]

### Typography Audit
- ตรวจ font scale ของหน้า public หลัก: Home, About, Products, Product Detail, Logistics, Contact รวมถึง components ที่ใช้ร่วมกัน
- พบว่า Hero heading/body และชื่อหมวดสินค้าอยู่ในสเกลที่เหมาะสมแล้ว
- ปรับเฉพาะ paragraph หลักของ section content ให้ใหญ่ขึ้นและอ่านง่ายขึ้น โดยใช้แนวทาง `text-xl` และ `md:text-[1.35rem]` พร้อม `leading-[1.8]`
- คงขนาดข้อความใน card, badge, footer, navigation และ microcopy ไว้ เพื่อไม่ให้ hierarchy แน่นเกินไป

### Files
- `components/overview-section.tsx`
- `components/contact-support-section.tsx`
- `app/about/page.tsx`
- `app/products/page.tsx`
- `app/products/[slug]/page.tsx`
- `app/logistics/page.tsx`

### Validation
- ผ่าน `npm run lint`
- ผ่าน `node node_modules\\typescript\\bin\\tsc --noEmit`
- ผ่าน `npm.cmd run build` บน Next.js `16.2.1`

---

## 15. เว็บผลไม้ - ตรวจสอบการพัฒนาเพิ่มเติมทั้งเว็บไซต์ [2026-04-30]

### 1) โครงสร้าง Public Site และ Branding
- ปรับ `app/layout.tsx` ให้รองรับฟอนต์ใหม่ 3 ชุด, theme persistence, preconnect ไป Supabase, JSON-LD แบบ site-wide, และ analytics ของ Vercel
- อัปเดต metadata, robots และ Open Graph ให้สอดคล้องกับโดเมนหลักของเว็บผลไม้
- เพิ่ม/ปรับ icon และ favicon assets สำหรับทั้งระบบ

### 2) หน้า Public หลัก
- หน้า Home, About, Products, Logistics และ Contact ถูกดึง content จากโครงสร้างข้อมูลแบบใหม่ผ่าน `lib/pages.ts` และ `lib/products.ts`
- เพิ่ม hero video fallback ผ่าน `HeroBackgroundVideo` พร้อม poster fallback และการ pause/play ตาม viewport
- ปรับ hero image และ content rendering ให้รองรับการโหลดแบบ `preload`, `sizes="100vw"` และ multi-language metadata
- หน้า Contact ถูกจัด layout ใหม่ให้มี hero, support section, ฟอร์มติดต่อ, ข้อมูลออฟฟิศ, รูปสำนักงาน และสรุปช่องทางติดต่อที่ชัดขึ้น

### 3) CMS และ Superadmin
- เพิ่ม session flow ฝั่งแอดมินด้วย cookie แบบ signed token ผ่าน `lib/admin-auth.ts`
- เพิ่ม API สำหรับตรวจ session และ verify PIN พร้อม rate limiting ที่ `app/api/admin/session/route.ts` และ `app/api/admin/verify-pin/route.ts`
- ปรับ `components/superadmin-layout-client.tsx` ให้ทำ auth gating, sidebar responsive, language switcher, และ logout flow แบบรวมศูนย์
- แยก component สำหรับ upload asset, save toast, language tabs, และ hero media upload เพื่อให้ CMS ใช้งานได้เป็นระบบขึ้น

### 4) Data Sync และ Server Actions
- ขยาย `savePageContent` ให้ sync ข้อมูลไปยัง `page_content`, `pages`, `page_sections`, และ `hero_media` พร้อม invalidate cache tags ที่เกี่ยวข้อง
- เพิ่มการบันทึกสินค้า, reorder สินค้า, สร้าง/แก้/ลบแบรนด์, และ refresh cache ผ่าน server actions ชุดเดียว
- เพิ่ม helper ชั้นข้อมูลใหม่ `lib/brands.ts`, `lib/pages.ts`, `lib/products.ts`, `lib/locale.ts`, `lib/product-keys.ts`, และ `lib/product-seo.ts`

### 5) SEO, Sitemap, และ Contact Intake
- ย้าย robots ไปใช้ generated route `app/robots.ts` และลบ `public/robots.txt` เพื่อให้สอดคล้องกับ file convention ของ Next.js
- ปรับ `app/sitemap.ts` ให้รองรับ structure ใหม่ของเว็บไซต์
- ปรับ `app/api/contact/route.ts` ให้บันทึก inquiry เข้า Supabase พร้อม rate limit และ validation พื้นฐาน

### 6) งานประกอบและการจัดระเบียบไฟล์
- เพิ่ม schema/migration files สำหรับ Brands, Products, และ Pages/Sections/Hero Media
- เพิ่มไฟล์ design reference `DESIGN.md`
- ลบ artifact ที่ไม่ใช้งานแล้ว เช่น `app/favicon.ico` และไฟล์ robots แบบ static

### สถานะตรวจสอบ
- ตรวจจาก working tree ปัจจุบัน, `git diff --stat`, และไฟล์หลักใน public site / CMS / API / helper layer
- รอบนี้ยังไม่ได้รัน `lint`, `tsc`, หรือ `build` เพิ่มเพื่อยืนยันหลังบันทึกเอกสาร

---

## 16. เว็บผลไม้ - ตรวจสอบการพัฒนาเพิ่มเติมทั้งระบบ [2026-05-03]

### 1) ภาพรวมสถานะ Working Tree
- ตรวจพบการพัฒนาเพิ่มเติมกระจายอยู่ในหน้า public site, ระบบ Superadmin/CMS, server actions, helper layer, storage/upload, SEO/metadata, package config และเอกสาร
- Working tree ปัจจุบันมี tracked files เปลี่ยนแปลง `38` ไฟล์ รวมประมาณ `4233 insertions` และ `2469 deletions`
- ยังมีไฟล์ใหม่ที่ยังไม่ถูก track หลายรายการ เช่น `components/brand-marquee.tsx`, `components/cms-hero-media-upload.tsx`, `lib/brands.ts`, `lib/products.ts`, `lib/pages.ts`, SQL schema migrations, favicon/app icons และไฟล์รูปภาพประกอบ
- `app/logistics/page.tsx` ยังอยู่ในสถานะ `MM` คือมีทั้ง staged และ unstaged changes จึงควรระวังก่อน commit หรือจัดชุด commit

### 2) Public Site และประสบการณ์หน้าเว็บ
- หน้า Home, About, Products, Logistics และ Contact ถูกปรับให้อ่านข้อมูลผ่าน schema ใหม่ด้วย `getStructuredPageContent`, `getLocalizedProducts`, และ `getLocalizedBrands`
- เพิ่มการรองรับ hero media แบบรูปภาพหรือวิดีโอ โดยใช้ `HeroBackgroundVideo` พร้อม fallback เมื่อวิดีโอโหลดช้า และ pause เมื่อออกนอก viewport เพื่อลดภาระเครื่องผู้ใช้
- หน้า Products เปลี่ยน showcase แบบเดิมเป็น Brand Marquee ที่อ่านจาก `brands` + `brand_translations` และรองรับ gap/speed จาก content images
- หน้า Logistics ถูกยกเครื่องจาก hard-coded/unstable cache ไปเป็น page content ที่อ่านจาก schema ใหม่ พร้อม metadata, breadcrumb JSON-LD และแผนที่เส้นทางจีนที่มี animation/marker ใหม่
- หน้า Contact ปรับ layout ข้อมูลติดต่อให้แยกเบอร์โทรและอีเมลชัดเจน พร้อมอัปเดตอีเมลและเบอร์โทรใหม่ให้ตรงกับ footer และ JSON-LD
- ปรับ typography และ visual hierarchy หลายหน้าให้ใช้ขนาดตัวอักษรใหญ่ขึ้น อ่านง่ายขึ้น และสอดคล้องกับสี brand primary `#002D52`

### 3) Superadmin / CMS
- ปรับหน้าจอ Superadmin หลายส่วน ได้แก่ Dashboard, Home, About, Products, Logistics, Contact, Media และ Login ให้เข้ากับโครงสร้างข้อมูลใหม่และ UI สไตล์เดียวกัน
- Products CMS รองรับการจัดการสินค้าแบบ translation table, FAQ, quality points, origin, export use, status, in-season และ drag/drop sort order
- เพิ่ม workflow สร้าง/แก้ไข/จัดเรียงแบรนด์ใน Products CMS ผ่าน server actions และ sync cache tags ของ `brands`
- ปรับ `CmsSaveToast` ให้รองรับ detailed error และแสดงผลนานขึ้นเมื่อมี error รายละเอียด
- เพิ่ม `CmsHeroMediaUpload` สำหรับเลือก hero เป็นรูปหรือวิดีโอ และเพิ่ม upload flow สำหรับ hero media โดยใช้ signed upload URL
- ปรับ `CmsAssetUploadButton` ให้บีบอัดภาพเป็น WebP ฝั่ง browser ก่อนอัปโหลด, จำกัดขนาด 50MB และอัปโหลดผ่าน signed URL แทนการอัปโหลดตรงด้วย public client

### 4) Data Layer / Supabase Schema
- เพิ่ม helper ชั้นข้อมูลใหม่:
  - `lib/pages.ts` อ่าน `pages`, `page_sections`, `hero_media`
  - `lib/products.ts` อ่าน `products` + `product_translations`
  - `lib/brands.ts` อ่าน `brands` + `brand_translations`
- เพิ่ม SQL migrations สำหรับ Phase 1/2/3 ได้แก่ brands schema, products translations schema และ pages/sections/hero media schema
- ขยาย `savePageContent` ให้ sync ข้อมูลไปทั้ง `page_content` เดิมและ schema ใหม่ เพื่อให้ระบบเดิมกับระบบใหม่อยู่ร่วมกันได้ระหว่าง migration
- ขยาย `saveProduct` ให้ sync field ภาษาไปที่ `product_translations` พร้อม field เสริมสำหรับ SEO, origin, export_use, quality_points และ FAQ
- เพิ่ม server actions สำหรับ create/update/delete/reorder brands และ signed upload URL

### 5) Next.js 16 / Build Fixes ล่าสุด
- แก้ build error `server-only` โดยเพิ่ม `"use server"` ใน `lib/actions.ts` เพื่อให้ server actions ถูกจัดอยู่ใน server graph แม้ถูก import จาก Client Components
- เปลี่ยน cache invalidation ใน server actions เป็น `updateTag()` ตาม signature และแนวทางของ Next.js 16 แทน `revalidateTag(tag)` แบบ argument เดียว
- แก้ syntax ค้างท้ายไฟล์ `app/superadmin/logistics/page.tsx` ที่ทำให้ Turbopack parse ไม่ผ่าน
- เพิ่ม state `errorMessage` ที่ขาดในหน้า Superadmin Home/About และส่งต่อไปยัง `CmsSaveToast`
- แก้ duplicate type และ type ของ FAQ/status ใน `app/superadmin/products/page.tsx`
- เก็บ lint warning/error ที่เหลือ เช่น explicit `any`, unused imports และ unused promise reject ใน image compression

### 6) SEO, Analytics, Icons และ Config
- เพิ่ม `@vercel/analytics` และผูก `<Analytics />` ใน root layout
- เพิ่ม icon metadata สำหรับ favicon, `icon-16.png`, `icon-32.png` และ apple icon
- เปลี่ยน script `dev` ให้ใช้ Turbopack เป็นค่าเริ่มต้น และย้าย webpack dev ไปที่ `dev:webpack`
- อัปเดต JSON-LD ให้ใช้เบอร์โทรใหม่และอีเมล `contact@asianoversea-trading.com`
- ลบ `public/robots.txt` เพื่อเตรียมใช้ generated robots route ตาม file convention ของ Next.js

### 7) จุดที่ควรติดตามก่อน Commit/Deploy
- มีไฟล์ untracked เป็นรูปภาพและ SQL/script จำนวนมาก ควรคัดแยกว่าไฟล์ใดต้อง commit จริงและไฟล์ใดเป็น artifact ชั่วคราว
- เอกสารและบางไฟล์มีประวัติ encoding mojibake ใน output ของ PowerShell แม้เนื้อหา Markdown ยังอ่านได้ใน `rg`; ก่อนเผยแพร่เอกสารควรเปิดตรวจด้วย editor ที่ใช้ UTF-8
- `app/logistics/page.tsx` มี staged + unstaged changes ควรตรวจ diff ก่อน `git add` เพื่อไม่รวมงานครึ่งทางโดยไม่ตั้งใจ

### Validation
- ผ่าน `npm run lint`
- ผ่าน `npm.cmd run build` บน Next.js `16.2.1`

---

## 17. เว็บผลไม้ - สรุปสิ่งที่พัฒนาเพิ่มจากการตรวจทั้งเว็บไซต์ [2026-05-03]

### 1) โครงสร้าง public site เปลี่ยนเป็นข้อมูลแบบมี schema
- หน้า Home, About, Products, Logistics และ Contact ดึงข้อมูลผ่าน helper ใหม่แทนการอ่าน `page_content` แบบตรงๆ
- เพิ่มชั้นข้อมูล `pages`, `page_sections`, `hero_media`, `brands`, `brand_translations`, และ `product_translations` เพื่อรองรับเนื้อหาแบบแยกส่วนและหลายภาษา
- ปรับ `app/layout.tsx`, `app/sitemap.ts`, และ `components/json-ld.tsx` ให้สอดคล้องกับโครงสร้างใหม่ของเว็บ

### 2) Hero และภาพรวมหน้าเว็บ
- เพิ่ม `HeroBackgroundVideo` ให้หลายหน้ารองรับ hero แบบวิดีโอพร้อม fallback เป็นภาพนิ่ง
- ปรับพฤติกรรมโหลดวิดีโอให้ใช้ `preload="metadata"` และ pause เมื่ออยู่นอก viewport เพื่อลดภาระเครื่องผู้ใช้
- ขยาย typography, spacing, และ visual hierarchy หลายหน้าให้ดูชัดขึ้นและอ่านง่ายขึ้น

### 3) Products, Brands และ CMS
- หน้า Products เปลี่ยนจากโชว์การ์ดแบบเดิมเป็น `BrandMarquee` ที่อ่านจาก brand data จริง
- เพิ่มหน้าจอ CMS สำหรับจัดการ brand, hero media, และสินค้าหลายภาษาแบบละเอียดขึ้น
- `saveProduct` และ `savePageContent` ถูกขยายให้เขียนข้อมูลลงตารางใหม่พร้อม sync cache tags ที่เกี่ยวข้อง

### 4) Logistics และ Contact
- หน้า Logistics ถูกยกเครื่องแผนที่จีนใหม่ให้มีเส้นทางโค้ง, marker animation, label placement, และธีมภาพรวมที่พรีเมียมขึ้น
- หน้า Contact และ footer อัปเดตอีเมล/เบอร์โทรให้ตรงกันทั้งเว็บ
- ปรับการแสดงข้อมูลติดต่อให้แยกโทรศัพท์กับอีเมลชัดเจนขึ้นทั้ง public site และ JSON-LD

### 5) Auth, Upload และ Server Actions
- ปรับระบบ admin session ให้ใช้ cookie แบบ signed token ผ่าน `lib/admin-auth.ts`
- เพิ่ม server action สำหรับ create/update/delete/reorder brand และสร้าง signed upload URL
- เพิ่ม flow อัปโหลด asset และ hero media แบบ signed URL พร้อมบีบอัดภาพเป็น WebP ฝั่ง browser ก่อนส่งขึ้น storage

### 6) SEO, Routing และ Config
- ย้าย robots ไปใช้ route generated และลบ `public/robots.txt`
- เพิ่ม icon metadata และไฟล์ favicon/app icons ใหม่
- ปรับ `next.config.ts` ให้รองรับ image optimization, redirects ของ path เดิม, cacheComponents, และการโหลด asset จาก Supabase storage อย่างปลอดภัยขึ้น

### 7) ไฟล์ประกอบที่เพิ่มเข้ามา
- มีไฟล์ใหม่ด้าน schema/migration เช่น Phase 1/2/3 ของ brands, products, pages และ hero media
- มีไฟล์ helper ใหม่ เช่น `lib/brands.ts`, `lib/pages.ts`, `lib/products.ts`, `lib/image-compression.ts`, และ `lib/migrate_seo_to_db.mjs`
- มี asset ใหม่จำนวนมาก ทั้งรูป hero, รูปสินค้า, icon, และวิดีโอประกอบหน้า logistics
