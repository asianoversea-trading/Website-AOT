import { Suspense } from "react";
import type { ComponentProps } from "react";
import { cacheLife, cacheTag } from "next/cache";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ContactForm } from "@/components/contact-form";
import { ContactSupportSection } from "@/components/contact-support-section";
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

async function getContactData(lang: Locale) {
  'use cache'
  cacheLife('hours');
  cacheTag('contact', 'pages', 'page-sections', 'hero-media');
  void lang;

  const { pageData } = await getStructuredPageContent("contact");

  if (!pageData) {
    console.error("Contact Data Fetch Error");
    notFound();
  }

  return { pageData };
}

export async function generateMetadata(
  props: PageProps,
): Promise<Metadata> {
  const resolvedSearchParams = await props.searchParams;
  const lang = resolveLocale(resolvedSearchParams.lang as string);
  const { pageData } = await getContactData(lang);
  
  const content = pageData.content[lang];
  if (!content) return { title: "Asian Overseas Trading" };

  return {
    title: `${Array.isArray(content.heroTitle) ? content.heroTitle.join(" ") : (content.heroTitle || "Contact")} | Asian Overseas Trading`,
    description: content.heroBody || "",
  };
}

export default async function ContactPage(props: PageProps) {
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
              "name": lang === "th" ? "ติดต่อเรา" : lang === "zh" ? "联系我们" : "Contact Us",
              "item": `${baseUrl}/${lang}/contact`
            }
          ]
        }} 
      />
      <Suspense fallback={<div className="min-h-screen bg-[var(--brand-bg)]" />}>
        <ContactPageContent lang={lang} />
      </Suspense>
    </>
  );
}

async function ContactPageContent({ lang }: { lang: Locale }) {
  const navigation = navigationByLocale[lang];
  const brand = brandByLocale[lang];

  const { pageData } = await getContactData(lang);

  const dbContent = pageData.content || {};
  const copy = dbContent[lang];

  if (!copy) {
    notFound();
  }

  const images = dbContent.images || {};
  const heroUsesVideo = images.heroMediaType === "video" && images.heroVideo;
  const contactLines = ((copy.contactLines || []) as string[]).filter(Boolean);
  const phoneLine = contactLines.filter((line) => !line.includes("@")).join(" , ");
  const emailLine = contactLines.find((line) => line.includes("@"));
  const phoneLabel = lang === "th" ? "โทร" : lang === "zh" ? "电话" : "Tel";
  const emailLabel = lang === "th" ? "อีเมล" : lang === "zh" ? "邮箱" : "Email";

  return (
    <>
      <main className="bg-[var(--brand-bg)] font-[family-name:var(--font-open-sans)] text-[var(--brand-text)] transition-colors duration-500">
        <SiteHeader activeHref="/contact" brand={brand} currentLocale={lang} navigation={navigation} />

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
                alt={Array.isArray(copy.heroTitle) ? copy.heroTitle.join(" ") : "Hero"}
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
                {(copy.heroTitle || []).map((line: string) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </h1>
              <p className="reveal-delayed-1 mt-8 max-w-[46rem] text-balance text-xl leading-[1.6] text-white/84 md:text-2xl">
                {copy.heroBody}
              </p>
              <div className="mt-12 flex flex-col gap-4 sm:flex-row reveal-delayed-2">
                <Link
                  href="#contact-form"
                  className="inline-flex min-w-[11rem] items-center justify-center rounded-md border-2 border-white bg-white px-9 py-4.5 text-center font-[family-name:var(--font-montserrat)] text-lg font-semibold text-[var(--brand-primary)] transition duration-300 hover:-translate-y-0.5 hover:bg-transparent hover:text-white hover:shadow-md"
                >
                  {copy.primaryCta}
                </Link>
              </div>
            </div>
          </div>
        </section>

        <ContactSupportSection locale={lang} copy={copy as ComponentProps<typeof ContactSupportSection>["copy"]} />

        <section id="contact-form" className="bg-[var(--brand-bg)] px-4 py-12 md:py-24 sm:px-6 md:px-8 lg:px-10 lg:py-24 xl:px-12 reveal-on-scroll">
          <div className="mx-auto grid max-w-screen-2xl grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-7 reveal-delayed-1">
              <ContactForm copy={copy as ComponentProps<typeof ContactForm>["copy"]} lang={lang} />
            </div>

            <div className="space-y-8 lg:col-span-5 reveal-delayed-2">
              <div className="overflow-hidden rounded-[1.75rem] border border-white/12 bg-[var(--brand-primary)] text-white shadow-[0_24px_70px_rgba(0,37,72,0.18)]">
                <div className="border-b border-white/12 p-8 sm:p-10">
                  <h3 className="font-[family-name:var(--font-montserrat)] text-3xl font-semibold tracking-[-0.02em]">
                    {copy.officeTitle}
                  </h3>
                  <div className="mt-5 space-y-1 text-lg leading-[1.75] text-white/78">
                    {(copy.address || []).map((line: string) => (
                      <p key={line}>{line}</p>
                    ))}
                  </div>
                </div>

                <div className="space-y-4 p-8 sm:p-10">
                  <h4 className="font-[family-name:var(--font-montserrat)] text-xl font-semibold tracking-[-0.02em] text-white">
                    {copy.contactTitle}
                  </h4>
                  <div className="space-y-3 text-lg leading-[1.65] text-white/84">
                    {phoneLine && (
                      <p>
                        <span className="font-semibold text-white">{phoneLabel}: </span>
                        {phoneLine}
                      </p>
                    )}
                    {emailLine && (
                      <p className="break-words">
                        <span className="font-semibold text-white">{emailLabel}: </span>
                        {emailLine}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="overflow-hidden border border-[#d8dfce] bg-white shadow-[0_18px_48px_rgba(0,37,72,0.08)]">
                <div className="relative min-h-[20rem] overflow-hidden bg-[#eef2e6]">
                  {images.office && (
                    <Image
                      src={images.office}
                      alt={copy.officeTitle}
                      fill
                      sizes="(max-width: 1024px) 100vw, (max-width: 1536px) 41vw, 600px"
                      className="object-cover transition duration-700 hover:scale-[1.02]"
                      quality={85}
                    />
                  )}
                </div>
              </div>

              <div className="rounded-[1.75rem] border border-[#d8dfce] bg-[#f7f8f2] p-8 shadow-[0_10px_26px_rgba(0,37,72,0.05)]">
                <h4 className="font-[family-name:var(--font-montserrat)] text-3xl font-semibold tracking-[-0.02em] text-[var(--brand-primary)]">
                  {copy.supportTitle}
                </h4>
                  <p className="mt-4 text-balance text-lg leading-[1.75] text-slate-500">{copy.supportBody}</p>
                </div>
            </div>
          </div>
        </section>

        <SiteFooter locale={lang} />
      </main>
    </>
  );
}
