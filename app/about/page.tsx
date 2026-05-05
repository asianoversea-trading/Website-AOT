import { Suspense } from "react";
import { cacheLife, cacheTag } from "next/cache";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";

import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { JsonLd } from "@/components/json-ld";
import { HeroBackgroundVideo } from "@/components/hero-background-video";
import {
  brandByLocale,
  type Locale,
  navigationByLocale,
  resolveLocale,
} from "@/lib/locale";
import { getStructuredPageContent } from "@/lib/pages";
import { type PageProps } from "@/lib/types";

type Leader = {
  name: string;
  role: string;
  quote: string;
  image: string;
};

type StrengthCard = {
  title: string;
  body: string;
};

async function getAboutData(lang: Locale) {
  'use cache'
  cacheLife('hours');
  cacheTag('about', 'pages', 'page-sections', 'hero-media');
  void lang;

  const { pageData } = await getStructuredPageContent("about");

  if (!pageData) {
    console.error("About Data Fetch Error");
    notFound();
  }

  return { pageData };
}

export async function generateMetadata(
  props: PageProps,
): Promise<Metadata> {
  const resolvedSearchParams = await props.searchParams;
  const lang = resolveLocale(resolvedSearchParams.lang as string);
  const { pageData } = await getAboutData(lang);
  
  const content = pageData.content[lang];
  if (!content) return { title: "Asian Overseas Trading" };

  return {
    title: `${content.heroTitle?.[0] || "About Us"} | Asian Overseas Trading`,
    description: content.heroBody || "",
  };
}

export default async function AboutPage(props: PageProps) {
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
              "name": lang === "th" ? "เกี่ยวกับเรา" : lang === "zh" ? "关于我们" : "About Us",
              "item": `${baseUrl}/${lang}/about`
            }
          ]
        }} 
      />
      <Suspense fallback={<div className="min-h-screen bg-[var(--brand-bg)]" />}>
        <AboutPageContent lang={lang} />
      </Suspense>
    </>
  );
}

async function AboutPageContent({ lang }: { lang: Locale }) {
  const navigation = navigationByLocale[lang];
  const brand = brandByLocale[lang];

  const { pageData } = await getAboutData(lang);

  const dbContent = pageData.content || {};
  const copy = dbContent[lang];

  if (!copy) {
    notFound();
  }

  const images = dbContent.images || {};
  const heroUsesVideo = images.heroMediaType === "video" && images.heroVideo;
  const leaders = (copy.leaders || []) as Leader[];

  // Robust title handling to prevent vertical character splitting
  const heroTitleLines = (Array.isArray(copy.heroTitle)
    ? copy.heroTitle
    : typeof copy.heroTitle === "string"
    ? [copy.heroTitle]
    : []).slice(0, 2);

  const strengthTitleLines = Array.isArray(copy.strengthTitle)
    ? copy.strengthTitle
    : typeof copy.strengthTitle === "string"
    ? [copy.strengthTitle]
    : [];

  return (
    <main className="bg-[var(--brand-bg)] font-[family-name:var(--font-open-sans)] text-[var(--brand-text)] transition-colors duration-500">
      <SiteHeader activeHref="/about" brand={brand} currentLocale={lang} navigation={navigation} />

      <section className="relative h-screen min-h-[600px] overflow-hidden bg-[var(--brand-primary)]">
        <div className="absolute inset-0">
          {heroUsesVideo ? (
            <HeroBackgroundVideo
              className="h-full w-full object-cover object-center"
              src={images.heroVideo}
            />
          ) : images.hero ? (
            <Image 
              src={images.hero} 
              alt="About Hero" 
              fill 
              priority
              sizes="100vw" 
              className="object-cover" 
              quality={90}
            />
          ) : null}
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,0.64)_0%,rgba(0,0,0,0.32)_38%,rgba(0,0,0,0.08)_100%)]" />
        </div>

        <div
          className="relative z-10 flex h-full w-full items-center py-12"
          style={{ paddingInline: "clamp(2rem, 4.2vw, 4.5rem)" }}
        >
          <div className="reveal mt-20 w-full max-w-none lg:max-w-[46rem] xl:max-w-[52rem]">
            <h1 className="font-[family-name:var(--font-montserrat)] text-[clamp(3.2rem,6vw,5.5rem)] font-bold leading-[0.96] tracking-[-0.035em] text-white">
              {heroTitleLines.map((line: string, idx: number) => (
                <span key={idx} className="block whitespace-nowrap">{line}</span>
              ))}
            </h1>
            <p className="reveal-delayed-1 mt-8 max-w-[46rem] text-balance text-xl leading-[1.6] text-white/84 md:text-2xl">{copy.heroBody}</p>
          </div>
        </div>
      </section>

      <section className="bg-white px-4 py-12 md:py-24 sm:px-6 md:px-8 lg:px-10 lg:py-28 xl:px-12 reveal-on-scroll" suppressHydrationWarning>
        <div className="mx-auto grid max-w-screen-2xl grid-cols-1 gap-12 md:grid-cols-12 md:items-center md:gap-16">
          <div className="group relative md:col-span-5 reveal-delayed-1">
            <div className="relative aspect-[4/5] overflow-hidden bg-[#e8ecdf] shadow-[24px_24px_60px_rgba(0,37,72,0.08)] transition-all duration-500 group-hover:-translate-y-1 group-hover:shadow-[28px_28px_70px_rgba(0,37,72,0.14)]">
              {images.story && (
                <Image 
                  src={images.story} 
                  alt="Company Story" 
                  fill 
                  sizes="(max-width: 768px) 100vw, (max-width: 1536px) 41vw, 640px" 
                  className="object-cover transition duration-700 group-hover:scale-105" 
                  quality={85}
                />
              )}
            </div>
            <div className="absolute -bottom-8 -right-8 h-40 w-40 rounded-full bg-[#95bb72]/15 blur-3xl" />
          </div>

          <div className="space-y-9 md:col-span-7 reveal-delayed-2">
            <h2 className="font-[family-name:var(--font-montserrat)] text-[2.9rem] font-semibold leading-[1.02] tracking-[-0.02em] text-[var(--brand-primary)] md:text-[3.65rem] lg:text-[4.35rem]">{copy.storyTitle}</h2>
            <p className="max-w-4xl text-balance text-xl leading-[1.8] text-slate-600 md:text-[1.35rem]">{copy.storyBody}</p>
          </div>
        </div>
      </section>

      <section className="bg-[var(--brand-bg)] px-4 pb-20 pt-12 sm:px-6 sm:pt-14 md:px-8 lg:px-10 lg:pb-28 lg:pt-16 xl:px-12 reveal-on-scroll">
        <div className="mx-auto grid max-w-screen-2xl grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="bg-white p-8 shadow-sm sm:p-10 lg:col-span-7 lg:p-14 reveal-delayed-1">
            <h2 className="font-[family-name:var(--font-montserrat)] text-4xl font-semibold leading-tight text-[var(--brand-primary)] md:text-6xl">{copy.missionTitle}</h2>
            <p className="mt-6 text-balance text-xl leading-[1.8] text-slate-600 md:text-[1.35rem]">{copy.missionBody}</p>
          </div>
          <div className="relative overflow-hidden bg-[var(--brand-bg)] p-8 sm:p-10 lg:col-span-5 lg:p-14 reveal-delayed-2">
            <div className="relative z-10">
              <h2 className="font-[family-name:var(--font-montserrat)] text-4xl font-semibold leading-tight text-[var(--brand-primary)] md:text-6xl">{copy.sustainabilityTitle}</h2>
              <p className="mt-6 text-balance text-xl leading-[1.8] text-slate-600 md:text-[1.35rem]">{copy.sustainabilityBody}</p>
            </div>
            <div className="pointer-events-none absolute -bottom-8 -right-4 font-[family-name:var(--font-montserrat)] text-[9rem] font-extrabold leading-none text-[#e8edde] sm:text-[11rem] lg:text-[16rem]">A</div>
          </div>
        </div>
      </section>

      <section className="bg-[var(--brand-primary)] px-4 py-24 text-white transition-colors duration-500 reveal-on-scroll">
        <div className="mx-auto max-w-screen-2xl">
          <div className="max-w-5xl reveal-delayed-1">
            <h2 className="mt-3 font-[family-name:var(--font-montserrat)] text-4xl font-semibold leading-[1.02] tracking-[-0.02em] md:text-6xl">
              {strengthTitleLines.filter((line: string) => line.trim() !== "").map((line: string, idx: number) => (
                <span key={idx} className="block whitespace-nowrap">{line}</span>
              ))}
            </h2>
            <p className="mt-5 text-balance text-xl leading-[1.8] text-white/78 md:text-[1.35rem]">{copy.strengthBody}</p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4 stagger-container">
            {(copy.strengthCards || []).map((item: StrengthCard, index: number) => (
              <article 
                key={index} 
                className="reveal-on-scroll rounded-[1.75rem] border border-white/10 bg-white/8 p-6 transition duration-700 hover:-translate-y-2 hover:bg-white/12"
                style={{ transitionDelay: `${index * 100}ms` }}
              >
                <div className="mb-5 h-2 w-14 rounded-full bg-[#d8c196]" />
                <h3 className="font-[family-name:var(--font-montserrat)] text-2xl font-semibold">{item.title}</h3>
                <p className="mt-3 text-balance text-lg leading-[1.75] text-white/75">{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white px-4 py-24 xl:px-12 reveal-on-scroll">
        <div className="mx-auto max-w-screen-2xl">
          <div className="mb-14 reveal-delayed-1">
            <h2 className="font-[family-name:var(--font-montserrat)] text-4xl font-semibold leading-tight tracking-[-0.02em] text-[var(--brand-primary)] md:text-6xl">{copy.leadersTitle}</h2>
            <p className="mt-4 max-w-3xl text-balance text-xl leading-[1.8] text-slate-500 md:text-[1.35rem]">{copy.leadersBody}</p>
          </div>

          <div className="grid grid-cols-1 gap-10 md:grid-cols-3 stagger-container">
            {leaders.map((leader: Leader, index: number) => (
              <article 
                key={leader.name} 
                className="group reveal-on-scroll"
                style={{ transitionDelay: `${index * 150}ms` }}
              >
                <div className="relative mb-6 aspect-[3/4] overflow-hidden bg-[var(--brand-bg)] shadow-lg">
                  {leader.image && (
                    <Image
                      src={leader.image}
                      alt={leader.name}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 33vw, (max-width: 1536px) 31vw, 450px"
                      className="object-cover transition duration-1000 group-hover:scale-110"
                    />
                  )}
                </div>
                <h3 className="font-[family-name:var(--font-montserrat)] text-2xl font-bold text-[var(--brand-primary)]">{leader.name}</h3>
                <p className="mt-1 text-xs uppercase tracking-[0.22em] text-slate-500">{leader.role}</p>
                <p className="mt-4 text-balance text-sm italic leading-6 text-slate-500">&ldquo;{leader.quote}&rdquo;</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <SiteFooter locale={lang} />
    </main>
  );
}
