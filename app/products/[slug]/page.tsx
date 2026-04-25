import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cacheLife, cacheTag } from "next/cache";
import { supabase } from "@/lib/supabase";
import { JsonLd } from "@/components/json-ld";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  brandByLocale,
  type Locale,
  navigationByLocale,
  resolveLocale,
  withLang,
} from "@/lib/locale";
import { getProductSeo } from "@/lib/product-seo";
import { productKeys, resolveProductKey, type ProductKey } from "@/lib/product-keys";

type ProductDetailPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

type ProductRow = {
  id: string;
  image_url: string;
  is_in_season: boolean;
  th?: { name?: string; description?: string; highlights?: string[]; price_range?: string };
  en?: { name?: string; description?: string; highlights?: string[]; price_range?: string };
  zh?: { name?: string; description?: string; highlights?: string[]; price_range?: string };
};

function isProductKey(value: string): value is ProductKey {
  return productKeys.includes(value as ProductKey);
}

async function getProductBySlug(slug: string, lang: Locale) {
  "use cache";
  cacheLife("hours");
  cacheTag("products");

  if (!isProductKey(slug)) {
    notFound();
  }

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error || !data) {
    console.error("Product detail fetch error:", error);
    notFound();
  }

  const product = (data as ProductRow[]).find((item) => (
    resolveProductKey(item[lang]?.name, item.image_url) === slug ||
    resolveProductKey(item.en?.name, item.image_url) === slug ||
    item.id === slug
  ));

  if (!product) {
    notFound();
  }

  return product;
}

export function generateStaticParams() {
  return productKeys.map((slug) => ({ slug }));
}

export async function generateMetadata(props: ProductDetailPageProps): Promise<Metadata> {
  const [{ slug }, searchParams] = await Promise.all([props.params, props.searchParams]);
  const lang = resolveLocale(searchParams.lang);

  if (!isProductKey(slug)) {
    return {};
  }

  const product = await getProductBySlug(slug, lang);
  const seo = getProductSeo(lang, slug);
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://aotfruit.com";
  const url = `${baseUrl}/${lang}/products/${slug}`;

  return {
    title: `${seo.seoTitle} | Asian Overseas Trading`,
    description: seo.description,
    alternates: {
      canonical: url,
      languages: {
        th: `${baseUrl}/th/products/${slug}`,
        en: `${baseUrl}/en/products/${slug}`,
        zh: `${baseUrl}/zh/products/${slug}`,
      },
    },
    openGraph: {
      title: seo.seoTitle,
      description: seo.description,
      url,
      images: product.image_url ? [{ url: product.image_url, alt: seo.title }] : undefined,
    },
  };
}

export default async function ProductDetailPage(props: ProductDetailPageProps) {
  const [{ slug }, searchParams] = await Promise.all([props.params, props.searchParams]);
  const lang = resolveLocale(searchParams.lang);

  if (!isProductKey(slug)) {
    notFound();
  }

  const product = await getProductBySlug(slug, lang);
  const seo = getProductSeo(lang, slug);
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://aotfruit.com";
  const productUrl = `${baseUrl}/${lang}/products/${slug}`;
  const localized = product[lang] || product.en;
  const highlights = localized?.highlights?.length ? localized.highlights : seo.qualityPoints;
  const priceRange = localized?.price_range || product.en?.price_range || "";

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: seo.title,
          image: product.image_url,
          description: seo.description,
          brand: {
            "@type": "Brand",
            name: "Asian Overseas Trading",
          },
          category: "Fresh Thai Fruit Export",
          countryOfOrigin: "TH",
          offers: {
            "@type": "Offer",
            url: productUrl,
            availability: product.is_in_season ? "https://schema.org/InStock" : "https://schema.org/PreOrder",
            priceCurrency: lang === "zh" ? "CNY" : lang === "en" ? "USD" : "THB",
          },
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: seo.faq.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: item.answer,
            },
          })),
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${baseUrl}/${lang}` },
            { "@type": "ListItem", position: 2, name: "Products", item: `${baseUrl}/${lang}/products` },
            { "@type": "ListItem", position: 3, name: seo.title, item: productUrl },
          ],
        }}
      />
      <Suspense fallback={<div className="min-h-screen bg-[var(--brand-bg)]" />}>
        <main className="bg-[var(--brand-bg)] font-[family-name:var(--font-open-sans)] text-[var(--brand-text)]">
          <SiteHeader activeHref="/products" brand={brandByLocale[lang]} currentLocale={lang} navigation={navigationByLocale[lang]} />

          <section className="bg-white px-4 pb-16 pt-32 sm:px-6 md:px-8 lg:px-10 xl:px-12">
            <div className="mx-auto grid max-w-screen-2xl gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] border border-[var(--brand-border)] bg-[#f7f8f2] shadow-[0_18px_48px_rgba(0,37,72,0.08)]">
                <Image
                  src={product.image_url}
                  alt={seo.title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 94vw, 48vw"
                  className="object-cover"
                />
              </div>
              <div>
                <Link href={withLang("/products", lang)} className="text-sm font-semibold uppercase tracking-[0.18em] text-[#6f9152]">
                  {lang === "th" ? "สินค้าส่งออก" : lang === "zh" ? "出口产品" : "Export Products"}
                </Link>
                <h1 className="mt-5 font-[family-name:var(--font-montserrat)] text-4xl font-semibold leading-tight tracking-[-0.02em] text-[var(--brand-primary)] md:text-6xl">
                  {seo.title}
                </h1>
                <p className="mt-6 max-w-3xl text-lg leading-[1.75] text-slate-600 md:text-xl">
                  {seo.description}
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  {highlights.map((point) => (
                    <span key={point} className="rounded-full border border-[#d9dfce] bg-[#f7f8f2] px-4 py-2 text-sm font-semibold text-[var(--brand-primary)]">
                      {point}
                    </span>
                  ))}
                </div>
                <div className="mt-10 grid gap-4 sm:grid-cols-2">
                  <div className="border-l-4 border-[#95bb72] bg-[#f7f8f2] p-6">
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#6f9152]">
                      {lang === "th" ? "แหล่งผลิต" : lang === "zh" ? "产地与筛选" : "Origin"}
                    </p>
                    <p className="mt-3 text-base leading-[1.7] text-slate-700">{seo.origin}</p>
                  </div>
                  <div className="border-l-4 border-[#d4af37] bg-[#f7f8f2] p-6">
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#7f6a22]">
                      {lang === "th" ? "การใช้งาน" : lang === "zh" ? "应用渠道" : "Export Use"}
                    </p>
                    <p className="mt-3 text-base leading-[1.7] text-slate-700">{seo.exportUse}</p>
                  </div>
                </div>
                {priceRange ? (
                  <p className="mt-6 text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">
                    {lang === "th" ? "ช่วงราคา" : lang === "zh" ? "价格区间" : "Price range"}: {priceRange}
                  </p>
                ) : null}
                <div className="mt-10 flex flex-col gap-4 sm:flex-row">
                  <Link href={withLang("/contact", lang)} className="inline-flex min-w-[12rem] items-center justify-center rounded-md bg-[var(--brand-primary)] px-8 py-4 text-center font-semibold text-white transition hover:-translate-y-0.5 hover:shadow-md">
                    {lang === "th" ? "ติดต่อสอบถาม" : lang === "zh" ? "联系询价" : "Request Quote"}
                  </Link>
                  <Link href={withLang("/logistics", lang)} className="inline-flex min-w-[12rem] items-center justify-center rounded-md border border-[var(--brand-primary)] px-8 py-4 text-center font-semibold text-[var(--brand-primary)] transition hover:-translate-y-0.5 hover:bg-[var(--brand-primary)] hover:text-white">
                    {lang === "th" ? "ดูโลจิสติกส์" : lang === "zh" ? "查看物流" : "View Logistics"}
                  </Link>
                </div>
              </div>
            </div>
          </section>

          <section className="bg-[var(--brand-bg)] px-4 py-16 sm:px-6 md:px-8 lg:px-10 xl:px-12">
            <div className="mx-auto max-w-screen-xl">
              <h2 className="font-[family-name:var(--font-montserrat)] text-3xl font-semibold text-[var(--brand-primary)] md:text-5xl">
                {lang === "th" ? "คำถามที่พบบ่อย" : lang === "zh" ? "常见问题" : "Frequently Asked Questions"}
              </h2>
              <div className="mt-8 grid gap-5 md:grid-cols-2">
                {seo.faq.map((item) => (
                  <article key={item.question} className="border border-[#d9dfce] bg-white p-6 shadow-[0_12px_28px_rgba(0,37,72,0.06)]">
                    <h3 className="text-lg font-semibold text-[var(--brand-primary)]">{item.question}</h3>
                    <p className="mt-3 leading-[1.7] text-slate-600">{item.answer}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <SiteFooter locale={lang} />
        </main>
      </Suspense>
    </>
  );
}
