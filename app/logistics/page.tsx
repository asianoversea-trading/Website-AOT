import { Suspense } from "react";
import { cacheLife, cacheTag } from "next/cache";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { HeroBackgroundVideo } from "@/components/hero-background-video";
import { LogisticsChinaMapClient as LogisticsChinaMap } from "@/components/logistics-china-map-client";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { JsonLd } from "@/components/json-ld";
import {
  brandByLocale,
  type Locale,
  navigationByLocale,
  resolveLocale,
  withLang,
} from "@/lib/locale";
import { supabase } from "@/lib/supabase";
import { type PageProps } from "@/lib/types";

// Geographic coordinates [lon, lat] for each destination in order
const DESTINATION_COORDS: [number, number][] = [
  [113.25, 23.13],  // Guangzhou
  [113.65, 34.76],  // Henan (Zhengzhou)
  [116.41, 39.90],  // Beijing
  [106.55, 29.56],  // Qingchong (Chongqing/Sichuan area)
  [118.35, 35.10],  // Linyi, Shandong
  [112.98, 28.23],  // Changsha, Hunan
];

async function getLogisticsData(lang: Locale) {
  'use cache'
  cacheLife('hours');
  cacheTag('logistics', 'page-content');
  void lang;

  const { data: pageData, error } = await supabase
    .from("page_content")
    .select("content")
    .eq("page_name", "logistics")
    .single();

  if (error || !pageData) {
    console.error("Logistics Data Fetch Error:", error);
    notFound();
  }

  return { pageData };
}

export async function generateMetadata(
  props: PageProps,
): Promise<Metadata> {
  const resolvedSearchParams = await props.searchParams;
  const lang = resolveLocale(resolvedSearchParams.lang as string);
  const { pageData } = await getLogisticsData(lang);
  
  const content = pageData.content[lang];
  if (!content) return { title: "Asian Overseas Trading" };

  return {
    title: `${Array.isArray(content.heroTitle) ? content.heroTitle.join(" ") : (content.heroTitle || "Logistics")} | Asian Overseas Trading`,
    description: content.heroBody || "",
  };
}

export default async function LogisticsPage(props: PageProps) {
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
            },
            {
              "@type": "ListItem",
              "position": 2,
              "name": lang === "th" ? "การขนส่ง" : lang === "zh" ? "物流" : "Logistics",
              "item": `${baseUrl}/${lang}/logistics`
            }
          ]
        }} 
      />
      <Suspense fallback={<div className="min-h-screen bg-[var(--brand-bg)]" />}>
        <LogisticsPageContent lang={lang} />
      </Suspense>
    </>
  );
}

async function LogisticsPageContent({ lang }: { lang: Locale }) {
  const navigation = navigationByLocale[lang];
  const brand = brandByLocale[lang];

  const { pageData } = await getLogisticsData(lang);

  const dbContent = pageData.content || {};
  const copy = dbContent[lang];

  if (!copy) {
    notFound();
  }

  const images = dbContent.images || {};
  const mapDestinations = (copy.destinations || []).map((dest: { city: string; market: string }, i: number) => ({
    city: dest.city,
    coords: DESTINATION_COORDS[i],
  }));

  return (
    <>
      <main className="bg-[var(--brand-bg)] font-[family-name:var(--font-open-sans)] text-[var(--brand-text)] transition-colors duration-500">
        <SiteHeader activeHref="/logistics" brand={brand} currentLocale={lang} navigation={navigation} />

        <section className="relative h-screen min-h-[600px] overflow-hidden bg-[var(--brand-primary)]">
            <div className="absolute inset-0">
              {images.heroVideo && (
                <HeroBackgroundVideo
                  className="h-full w-full scale-[1.22] translate-y-[-2%] object-cover object-center"
                  src={images.heroVideo}
                />
              )}
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,0.64)_0%,rgba(0,0,0,0.32)_38%,rgba(0,0,0,0.08)_100%)]" />
          </div>

          <div
            className="relative z-10 flex h-full w-full items-center py-12"
            style={{ paddingInline: "clamp(2rem, 4.2vw, 4.5rem)" }}
          >
            <div className="reveal mt-20 w-full max-w-none lg:max-w-[46rem] xl:max-w-[52rem]">
              <h1 className="font-[family-name:var(--font-montserrat)] text-[clamp(3.2rem,6vw,5.5rem)] font-bold leading-[0.96] tracking-[-0.035em] text-white">
                {(copy.heroTitle || []).map((line: string) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </h1>
              <p className="reveal-delayed-1 mt-8 max-w-[46rem] text-xl leading-[1.6] text-white/84 md:text-2xl">
                {copy.heroBody}
              </p>
              <div className="mt-12 flex flex-col gap-4 sm:flex-row reveal-delayed-2">
                <Link
                  href={`${withLang("/contact", lang)}#contact-form`}
                  className="inline-flex min-w-[11rem] items-center justify-center rounded-md border-2 border-white bg-white px-9 py-4.5 text-center font-[family-name:var(--font-montserrat)] text-lg font-semibold text-[var(--brand-primary)] transition duration-300 hover:-translate-y-0.5 hover:bg-transparent hover:text-white hover:shadow-md"
                >
                  {copy.primaryCta}
                </Link>
                <Link
                  href="#delivery-network"
                  className="inline-flex min-w-[11rem] items-center justify-center rounded-md border-2 border-white bg-transparent px-9 py-4.5 text-center font-[family-name:var(--font-montserrat)] text-lg font-semibold text-white transition duration-300 hover:-translate-y-0.5 hover:bg-white hover:text-[var(--brand-primary)] hover:shadow-md"
                >
                  {copy.secondaryCta}
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-[var(--brand-bg)] px-4 py-12 md:py-24 sm:px-6 md:px-8 lg:px-10 lg:py-24 xl:px-12 reveal-on-scroll">
          <div className="mx-auto grid max-w-screen-2xl grid-cols-1 gap-12 lg:grid-cols-[1fr_1fr] lg:items-center lg:gap-16">
            <div className="reveal-delayed-1">
              <h2 className="font-[family-name:var(--font-montserrat)] text-3xl font-semibold tracking-[-0.025em] text-[var(--brand-primary)] md:text-5xl">
                {copy.supportTitle}
              </h2>
              <p className="mt-6 text-base leading-[1.7] text-slate-600 md:text-lg">
                {copy.supportBody}
              </p>
              <ul className="mt-8 space-y-4">
                {(copy.supportPoints || []).map((point: string) => (
                  <li key={point} className="flex items-start gap-4 text-base leading-[1.7] text-slate-600">
                    <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-[#95bb72]" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="overflow-hidden rounded-[2rem] border border-[#d9dfce] bg-white shadow-[0_18px_48px_rgba(0,37,72,0.08)] reveal-delayed-2">
              <div className="relative min-h-[22rem] overflow-hidden bg-[#eef2e6] sm:min-h-[26rem] lg:min-h-[32rem]">
                {images.route && (
                  <Image
                    src={images.route}
                    alt={copy.supportTitle}
                    fill
                    sizes="(max-width: 1024px) 100vw, 48vw"
                    className="object-cover object-center transition duration-700 hover:scale-[1.03]"
                  />
                )}
              </div>
            </div>
          </div>
        </section>

        <section id="delivery-network" className="bg-white px-4 py-12 md:py-24 sm:px-6 md:px-8 lg:px-10 lg:py-28 xl:px-12 reveal-on-scroll">
          <div className="mx-auto grid max-w-screen-2xl grid-cols-1 gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16">
            <div className="reveal-delayed-1">
              <LogisticsChinaMap
                destinations={mapDestinations}
                originLabel={copy.mapOriginLabel}
                countryLabels={copy.countryLabels}
              />
            </div>

            <div className="reveal-delayed-2">
              <span className="inline-flex bg-[var(--brand-bg)] px-4 py-1 text-[0.68rem] font-medium uppercase tracking-[0.16em] text-[#6f9152]">
                {copy.mapKicker}
              </span>
              <h2 className="mt-6 font-[family-name:var(--font-montserrat)] text-3xl font-semibold leading-[1.02] tracking-[-0.025em] text-[var(--brand-primary)] md:text-5xl lg:text-[3.4rem]">
                {copy.mapTitle}
              </h2>
              <p className="mt-6 text-base leading-[1.7] text-slate-600 md:text-lg">
                {copy.mapBody}
              </p>
              <div className="mt-8 rounded-[1.5rem] border border-[#d8dfce] bg-[#f7f8f2] p-6">
                <h3 className="font-[family-name:var(--font-montserrat)] text-lg font-semibold text-[var(--brand-primary)]">
                  {copy.destinationHeading}
                </h3>
                <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {(copy.destinations || []).map((destination: { city: string; market: string }, index: number) => (
                    <li
                      key={`${destination.city}-${destination.market}`}
                      className="reveal-on-scroll rounded-2xl border border-[#dbe4cf] bg-white px-4 py-3 text-sm leading-6 text-slate-600 shadow-[0_10px_22px_rgba(0,37,72,0.04)]"
                      style={{ transitionDelay: `${index * 50}ms` }}
                    >
                      <span className="block font-[family-name:var(--font-montserrat)] font-semibold text-[var(--brand-primary)]">
                        {destination.city}
                      </span>
                      <span className="block text-slate-500">{destination.market}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white px-4 py-12 md:py-24 sm:px-6 md:px-8 lg:px-10 lg:py-24 xl:px-12 reveal-on-scroll">
          <div className="mx-auto grid max-w-screen-2xl grid-cols-1 gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14">
            <div className="overflow-hidden rounded-[2rem] border border-[#d9dfce] bg-white shadow-[0_18px_48px_rgba(0,37,72,0.08)] reveal-delayed-1">
              <div className="relative min-h-[22rem] overflow-hidden bg-[#eef2e6] sm:min-h-[26rem] lg:min-h-[32rem]">
                {images.packaging && (
                  <Image
                    src={images.packaging}
                    alt={copy.processTitle}
                    fill
                    sizes="(max-width: 1024px) 100vw, 48vw"
                    className="object-cover object-center"
                  />
                )}
              </div>
            </div>

            <div className="reveal-delayed-2">
              <h2 className="font-[family-name:var(--font-montserrat)] text-3xl font-semibold leading-[1.04] tracking-[-0.02em] text-[var(--brand-primary)] md:text-5xl">
                {copy.processTitle}
              </h2>
              <p className="mt-5 text-base leading-[1.7] text-slate-600 md:text-lg">{copy.processBody}</p>

              <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
                {(copy.processSteps || []).map((step: { title: string; body: string }, index: number) => (
                  <article 
                    key={step.title} 
                    className="reveal-on-scroll rounded-[1.25rem] bg-[#f7f8f2] p-6 shadow-[0_10px_26px_rgba(0,37,72,0.05)] transition-all duration-500 hover:-translate-y-2 hover:shadow-lg"
                    style={{ transitionDelay: `${index * 150}ms` }}
                  >
                    <span className="font-[family-name:var(--font-montserrat)] text-4xl font-semibold text-[#95bb72]">
                      0{index + 1}
                    </span>
                    <h3 className="mt-5 font-[family-name:var(--font-montserrat)] text-xl font-semibold text-[var(--brand-primary)]">
                      {step.title}
                    </h3>
                    <p className="mt-3 text-base leading-[1.7] text-slate-500">{step.body}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="bg-[var(--brand-primary)] px-4 py-12 md:py-24 text-white sm:px-6 md:px-8 lg:px-10 lg:py-24 xl:px-12 reveal-on-scroll">
          <div className="mx-auto max-w-screen-2xl">
            <div className="mb-12 max-w-3xl reveal-delayed-1">
              <h2 className="font-[family-name:var(--font-montserrat)] text-3xl font-semibold tracking-[-0.025em] md:text-5xl">
                {copy.featureTitle}
              </h2>
              <p className="mt-4 text-base leading-[1.7] text-white/72 md:text-lg">{copy.featureBody}</p>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {(copy.features || []).map((feature: { title: string; body: string }, index: number) => (
                <article 
                  key={feature.title} 
                  className="reveal-on-scroll rounded-[1.5rem] border border-white/10 bg-white/8 p-8 transition-all duration-500 hover:-translate-y-2 hover:bg-white/12"
                  style={{ transitionDelay: `${index * 100}ms` }}
                >
                  <div className="mb-5 h-1 w-14 bg-[#f6d9a4]" />
                  <span className="font-[family-name:var(--font-montserrat)] text-sm font-medium tracking-[0.18em] text-white/45">
                    0{index + 1}
                  </span>
                  <h3 className="mt-4 font-[family-name:var(--font-montserrat)] text-2xl font-semibold text-white">
                    {feature.title}
                  </h3>
                  <p className="mt-4 text-base leading-[1.7] text-white/68">{feature.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-white px-4 py-12 sm:px-6 md:px-8 lg:px-10 lg:py-14 xl:px-12 reveal-on-scroll">
          <div className="mx-auto flex max-w-screen-2xl flex-col gap-6 rounded-[1.75rem] border border-[#d8dfce] bg-[#f7f8f2] px-6 py-8 shadow-[0_10px_26px_rgba(0,37,72,0.05)] sm:px-8 lg:flex-row lg:items-center lg:justify-between reveal-delayed-1">
            <div className="max-w-3xl">
              <h2 className="font-[family-name:var(--font-montserrat)] text-2xl font-semibold tracking-[-0.02em] text-[var(--brand-primary)] md:text-3xl">
                {copy.ctaTitle}
              </h2>
              <p className="mt-3 text-base leading-[1.7] text-slate-600 md:text-lg">{copy.ctaBody}</p>
            </div>
            <Link
              href={withLang("/contact", lang)}
              className="inline-flex min-w-[9.5rem] items-center justify-center rounded-md border-2 border-[#002548] bg-transparent px-6 py-3.5 text-center font-[family-name:var(--font-montserrat)] text-base font-medium text-[var(--brand-primary)] transition duration-300 hover:-translate-y-1 hover:border-[#003366] hover:shadow-md"
            >
              {copy.primaryCta}
            </Link>
          </div>
        </section>

        <SiteFooter locale={lang} />
      </main>
    </>
  );
}
