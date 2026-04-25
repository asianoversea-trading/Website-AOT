import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { cacheLife, cacheTag } from "next/cache";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";

import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ProductCategoriesHome } from "@/components/product-categories-home";
import { OverviewSection } from "@/components/overview-section";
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

async function getHomeData(lang: Locale) {
  'use cache'
  cacheLife('hours');
  cacheTag('home', 'products', 'page-content');
  void lang;

  const [{ data: pageData, error: pageError }, { data: dbProducts, error: productsError }] = await Promise.all([
    supabase.from("page_content").select("content").eq("page_name", "home").single(),
    supabase.from("products").select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: true }),
  ]);

  if (pageError || productsError || !pageData) {
    console.error("Home Data Fetch Error:", { pageError, productsError });
    notFound();
  }

  return { pageData, dbProducts };
}

export async function generateMetadata(
  props: PageProps,
): Promise<Metadata> {
  const resolvedSearchParams = await props.searchParams;
  const lang = resolveLocale(resolvedSearchParams.lang as string);
  const { pageData } = await getHomeData(lang);
  
  const content = pageData.content[lang];
  if (!content) return { title: "Asian Overseas Trading" };

  return {
    title: `${Array.isArray(content.heroTitle) ? content.heroTitle.join(" ") : (content.heroTitle || "Home")} | Asian Overseas Trading`,
    description: content.heroBody || "",
  };
}

export default async function HomePage(props: PageProps) {
  const resolvedSearchParams = await props.searchParams;
  const lang = resolveLocale(resolvedSearchParams.lang as string);
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://aotfruit.com";
  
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
            }
          ]
        }} 
      />
      <Suspense fallback={<div className="min-h-screen bg-[var(--brand-bg)]" />}>
        <HomePageContent lang={lang} />
      </Suspense>
    </>
  );
}

async function HomePageContent({ lang }: { lang: Locale }) {
  const navigation = navigationByLocale[lang];
  const brand = brandByLocale[lang];

  const { pageData, dbProducts } = await getHomeData(lang);

  const dbContent = pageData.content || {};
  const copy = dbContent[lang];

  if (!copy) {
    notFound();
  }

  // Ensure overviewTitle is always an array for proper line breaking
  const rawOverviewTitle = copy.overviewTitle || "";
  const overviewTitle = Array.isArray(rawOverviewTitle) 
    ? rawOverviewTitle 
    : [rawOverviewTitle];
  
  const homeCopy = {
    ...copy,
    overviewKicker: "", 
    overviewTitle,
  };
  
  const images = pageData.content.images || { 
    hero: "/images/home-hero-durian-v2.jpg", 
    overview: "/images/home-story-origin.jpg" 
  };

  interface ProductDB {
    id: string;
    image_url: string;
    is_in_season: boolean;
    th: { name: string };
    en: { name: string };
    zh: { name: string };
  }

  const categories = (dbProducts || []).map((p: ProductDB) => ({
    id: resolveProductKey(p[lang]?.name, p.image_url) ?? p.id,
    title: p[lang]?.name || 'Fruit',
    image: p.image_url,
    is_in_season: p.is_in_season
  }));

  return (
    <>
      <main className="bg-[var(--brand-bg)] font-[family-name:var(--font-open-sans)] text-[var(--brand-text)] transition-colors duration-500">
        <SiteHeader activeHref="/" brand={brand} currentLocale={lang} navigation={navigation} />

        <section className="relative h-screen min-h-[600px] overflow-hidden bg-[var(--brand-primary)]">
          <div className="absolute inset-0">
            <Image 
              src={images.hero} 
              alt={Array.isArray(homeCopy.heroTitle) ? homeCopy.heroTitle.join(" ") : "Hero"}
              fill 
              priority 
              sizes="(max-width: 1440px) 100vw, 1440px" 
              className="object-cover" 
              quality={90}
            />
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(5,18,30,0.8)_0%,rgba(5,18,30,0.4)_45%,rgba(5,18,30,0.1)_100%)]" />
          </div>

          <div
            className="relative z-10 flex h-full w-full items-center py-16"
            style={{ paddingInline: "clamp(2rem, 4.2vw, 4.5rem)" }}
          >
            <div className="reveal mt-20 w-full max-w-none lg:max-w-[46rem] xl:max-w-[52rem]">
              <h1 className="font-[family-name:var(--font-montserrat)] text-[clamp(3.2rem,6vw,5.5rem)] font-bold leading-[0.96] tracking-[-0.035em] text-white">
                {(homeCopy.heroTitle || []).map((line: string, i: number) => (
                  <span key={line} className={`block ${i === 0 ? "mb-1.5" : ""}`}>
                    {line}
                  </span>
                ))}
              </h1>
              <p className="reveal-delayed-1 mt-8 max-w-[46rem] text-xl leading-[1.6] text-white/84 md:text-2xl">
                {homeCopy.heroBody}
              </p>
              <div className="mt-12 flex flex-col gap-4 sm:flex-row reveal-delayed-2">
                <Link
                  href={withLang("/products", lang)}
                  className="inline-flex min-w-[11rem] items-center justify-center rounded-xl border-2 border-white bg-white px-9 py-4.5 text-center font-[family-name:var(--font-montserrat)] text-lg font-bold text-[var(--brand-primary)] transition duration-300 hover:bg-transparent hover:text-white sm:rounded-md"
                >
                  {homeCopy.primaryCta}
                </Link>
                <Link
                  href={withLang("/about", lang)}
                  className="inline-flex min-w-[11rem] items-center justify-center rounded-xl border-2 border-white bg-transparent px-9 py-4.5 text-center font-[family-name:var(--font-montserrat)] text-lg font-bold text-white transition duration-300 hover:bg-white hover:text-[var(--brand-primary)] sm:rounded-md"
                >
                  {homeCopy.secondaryCta}
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white px-4 py-12 md:py-24 sm:px-6 md:px-8 lg:px-10 lg:py-24 xl:px-12 reveal-on-scroll">
          <div className="mx-auto max-w-screen-2xl text-center">
            <h2 className="font-[family-name:var(--font-montserrat)] text-3xl font-semibold tracking-[-0.02em] text-[var(--brand-primary)] md:text-5xl mb-12 reveal-delayed-1">
              {homeCopy.categoriesTitle}
            </h2>

            <ProductCategoriesHome categories={categories} locale={lang} />
          </div>
        </section>

        <OverviewSection locale={lang} copy={homeCopy} introImage={images.overview} />

        <SiteFooter locale={lang} />
      </main>
    </>
  );
}
