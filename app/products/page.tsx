import { Suspense } from "react";
import { cacheLife, cacheTag } from "next/cache";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ProductCategoriesClient } from "@/components/product-categories-client";
import { JsonLd } from "@/components/json-ld";
import {
  brandByLocale,
  type Locale,
  navigationByLocale,
  resolveLocale,
  withLang,
} from "@/lib/locale";
import { resolveProductKey } from "@/lib/product-keys";
import { type PageProps } from "@/lib/types";

interface ProductDB {
  id: string;
  image_url: string;
  is_in_season: boolean;
  th?: { name?: string };
  en?: { name?: string };
  zh?: { name?: string };
}

async function getProductsData(lang: Locale) {
  'use cache'
  cacheLife('hours');
  cacheTag('products', 'page-content');
  void lang;

  const [{ data: pageData, error: pageError }, { data: dbProducts, error: productsError }] = await Promise.all([
    supabase.from("page_content").select("content").eq("page_name", "products_page").single(),
    supabase.from("products").select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: true }),
  ]);

  if (pageError || productsError || !pageData) {
    console.error("Products Data Fetch Error:", { pageError, productsError });
    notFound();
  }

  return { pageData, dbProducts };
}

export async function generateMetadata(
  props: PageProps,
): Promise<Metadata> {
  const resolvedSearchParams = await props.searchParams;
  const lang = resolveLocale(resolvedSearchParams.lang as string);
  const { pageData } = await getProductsData(lang);
  
  const content = pageData.content[lang];
  if (!content) return { title: "Asian Overseas Trading" };

  return {
    title: `${Array.isArray(content.heroTitle) ? content.heroTitle.join(" ") : (content.heroTitle || "Products")} | Asian Overseas Trading`,
    description: content.heroBody || "",
  };
}

export default async function ProductsPage(props: PageProps) {
  const resolvedSearchParams = await props.searchParams;
  const lang = resolveLocale(resolvedSearchParams.lang as string);
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://aotfruit.com";
  const { dbProducts } = await getProductsData(lang);

  const productSchema = ((dbProducts || []) as ProductDB[]).map((p) => ({
    "@context": "https://schema.org",
    "@type": "Product",
    "name": p[lang]?.name || p.en?.name || "Fruit",
    "image": p.image_url,
    "description": `Premium ${p.en?.name || 'fruit'} exported by Asian Overseas Trading.`,
    "brand": {
      "@type": "Brand",
      "name": "Asian Overseas Trading"
    },
    "offers": {
      "@type": "Offer",
      "url": `${baseUrl}/${lang}/products`,
      "availability": p.is_in_season ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      "priceCurrency": "THB"
    }
  }));
  
  return (
    <>
      <JsonLd 
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          "itemListElement": [
            {
              "@type": "ListItem",
              "position": 1,
              "name": lang === "th" ? "หน้าแรก" : lang === "zh" ? "首页" : "Home",
              "item": `${baseUrl}/${lang}`
            },
            {
              "@type": "ListItem",
              "position": 2,
              "name": lang === "th" ? "สินค้า" : lang === "zh" ? "产品" : "Products",
              "item": `${baseUrl}/${lang}/products`
            }
          ]
        }} 
      />
      <JsonLd data={productSchema} />
      <Suspense fallback={<div className="min-h-screen bg-[var(--brand-bg)]" />}>
        <ProductsPageContent lang={lang} />
      </Suspense>
    </>
  );
}

async function ProductsPageContent({ lang }: { lang: Locale }) {
  const navigation = navigationByLocale[lang];
  const brand = brandByLocale[lang];

  const { pageData, dbProducts } = await getProductsData(lang);

  const dbContent = pageData.content || {};
  const copy = dbContent[lang];

  if (!copy) {
    notFound();
  }

  const images = pageData.content.images || {};

  const categories = (dbProducts || []).map((p: ProductDB) => ({
    id: resolveProductKey(p[lang]?.name, p.image_url) ?? p.id,
    title: p[lang]?.name || 'Fruit',
    image: p.image_url,
    is_in_season: p.is_in_season
  }));

  return (
    <>
      <main className="bg-[var(--brand-bg)] font-[family-name:var(--font-open-sans)] text-[var(--brand-text)] transition-colors duration-500">
        <SiteHeader activeHref="/products" brand={brand} currentLocale={lang} navigation={navigation} />

        <section className="relative h-screen min-h-[600px] overflow-hidden bg-[var(--brand-primary)]">
          <div className="absolute inset-0">
            {images.hero && (
              <Image 
                src={images.hero} 
                alt={Array.isArray(copy.heroTitle) ? copy.heroTitle.join(" ") : "Hero"}
                fill 
                priority 
                sizes="(max-width: 1440px) 100vw, 1440px" 
                className="object-cover" 
              />
            )}
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(5,18,30,0.72)_0%,rgba(5,18,30,0.48)_38%,rgba(5,18,30,0.16)_100%)]" />
          </div>
          <div
            className="relative z-10 flex h-full w-full items-center py-12"
            style={{ paddingInline: "clamp(2rem, 4.2vw, 4.5rem)" }}
          >
            <div className="reveal mt-20 w-full max-w-none lg:max-w-[46rem] xl:max-w-[52rem]">
              <h1 className="font-[family-name:var(--font-montserrat)] text-[clamp(3.2rem,6vw,5.5rem)] font-bold leading-[0.96] tracking-[-0.035em] text-white">
                {(copy.heroTitle || []).map((line: string) => (
                  <span key={line} className="block">{line}</span>
                ))}
              </h1>
              <p className="reveal-delayed-1 mt-8 max-w-[46rem] text-xl leading-[1.6] text-white/84 md:text-2xl">
                {copy.heroBody}
              </p>
              <div className="mt-12 flex flex-col gap-4 sm:flex-row reveal-delayed-2">
                <Link href={withLang("/contact", lang)} className="inline-flex min-w-[11rem] items-center justify-center rounded-md border-2 border-white bg-white px-9 py-4.5 text-center font-[family-name:var(--font-montserrat)] text-lg font-semibold text-[var(--brand-primary)] transition duration-300 hover:-translate-y-0.5 hover:bg-transparent hover:text-white hover:shadow-md">
                  {copy.primaryCta}
                </Link>
                <Link href="#catalog" className="inline-flex min-w-[11rem] items-center justify-center rounded-md border-2 border-white bg-transparent px-9 py-4.5 text-center font-[family-name:var(--font-montserrat)] text-lg font-semibold text-white transition duration-300 hover:-translate-y-0.5 hover:bg-white hover:text-[var(--brand-primary)] hover:shadow-md">
                  {copy.secondaryCta}
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white px-4 py-12 md:py-24 sm:px-6 md:px-8 lg:px-10 lg:py-24 xl:px-12">
          <div className="mx-auto max-w-screen-2xl">
            <div className="max-w-3xl">
              <h2 className="font-[family-name:var(--font-montserrat)] text-3xl font-semibold leading-[1.04] tracking-[-0.02em] text-[var(--brand-primary)] md:text-5xl">
                {copy.showcaseTitle}
              </h2>
              <p className="mt-5 text-base leading-[1.7] text-slate-600 md:text-lg">{copy.showcaseBody}</p>
            </div>
            <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-2">
              {(copy.showcaseItems || []).map((item: { title: string; body: string; image: string; imageBg: string }) => (
                <article key={item.title} className="overflow-hidden rounded-[2rem] border border-[#d9dfce] bg-[#f7f8f2] shadow-[0_18px_48px_rgba(0,37,72,0.08)]">
                  <div className="relative min-h-[20rem] overflow-hidden sm:min-h-[23rem] lg:min-h-[26rem]" style={{ backgroundColor: item.imageBg }}>
                    {item.image && (
                      <Image 
                        src={item.image} 
                        alt={item.title} 
                        fill 
                        sizes="(max-width: 1024px) 94vw, (max-width: 1536px) 45vw, 700px" 
                        className="object-contain transition duration-700 hover:scale-[1.05]" 
                      />
                    )}
                  </div>
                  <div className="p-8">
                    <h3 className="font-[family-name:var(--font-montserrat)] text-2xl font-semibold text-[var(--brand-primary)] sm:text-[2rem]">{item.title}</h3>
                    <p className="mt-4 text-base leading-[1.7] text-slate-600">{item.body}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="catalog" className="bg-white px-4 py-12 md:py-24 sm:px-6 md:px-8 lg:px-10 lg:py-24 xl:px-12">
          <div className="mx-auto max-w-screen-2xl text-center">
            <h2 className="font-[family-name:var(--font-montserrat)] text-3xl font-semibold tracking-[-0.02em] text-[var(--brand-primary)] md:text-5xl">
              {copy.categoriesTitle}
            </h2>
            <ProductCategoriesClient categories={categories} locale={lang} />
          </div>
        </section>

        <section className="bg-[var(--brand-bg)] px-4 py-12 md:py-24 sm:px-6 md:px-8 lg:px-10 lg:py-24 xl:px-12">
          <div className="mx-auto grid max-w-screen-2xl grid-cols-1 gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14">
            <div className="overflow-hidden rounded-[2rem] border border-[#d9dfce] bg-white shadow-[0_18px_48px_rgba(0,37,72,0.08)]">
              <div className="relative aspect-[4/3]">
                {images.flagship && (
                  <Image 
                    src={images.flagship} 
                    alt={copy.flagshipTitle} 
                    fill 
                    sizes="(max-width: 1024px) 94vw, (max-width: 1536px) 51vw, 780px" 
                    className="object-cover" 
                  />
                )}
              </div>
            </div>
            <div>
              <h2 className="font-[family-name:var(--font-montserrat)] text-3xl font-semibold leading-tight tracking-[-0.02em] text-[var(--brand-primary)] md:text-5xl">
                {copy.flagshipTitle}
              </h2>
              <p className="mt-6 text-base leading-[1.7] text-slate-600 md:text-lg">{copy.flagshipBody}</p>
              <ul className="mt-8 space-y-4">
                {(copy.flagshipPoints || []).map((point: string) => (
                  <li key={point} className="flex items-start gap-4 text-base leading-[1.7] text-slate-600">
                    <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-[#95bb72]" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <SiteFooter locale={lang} />
      </main>
    </>
  );
}
