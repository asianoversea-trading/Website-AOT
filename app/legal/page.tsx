import { Suspense } from "react";
import { cacheLife, cacheTag } from "next/cache";
import type { Metadata } from "next";
import Image from "next/image";

import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import {
  LegalContentClient,
  type LegalDocumentsBySection,
} from "@/components/legal-content-client";
import {
  brandByLocale,
  type Locale,
  navigationByLocale,
  resolveLocale,
} from "@/lib/locale";
import { supabase } from "@/lib/supabase";
import { type PageProps } from "@/lib/types";

type LegalPageLanguageContent = {
  heroTitle?: string[];
  heroBody?: string;
  sections?: LegalDocumentsBySection;
};

type LegalPageContent = Partial<Record<Locale, LegalPageLanguageContent>> & {
  images?: {
    hero?: string;
  };
};

const defaultLegalContent: Record<
  Locale,
  Required<Pick<LegalPageLanguageContent, "heroTitle" | "heroBody">>
> = {
  th: {
    heroTitle: ["ข้อกำหนดทางกฎหมาย", "และนโยบายของบริษัท"],
    heroBody: "รายละเอียดข้อกำหนด ประกาศทางกฎหมาย นโยบายความเป็นส่วนตัว และการใช้คุกกี้ของบริษัท",
  },
  en: {
    heroTitle: ["Legal Information", "Company Policies"],
    heroBody: "Details of legal notices, terms of service, privacy policies, and cookies policy.",
  },
  zh: {
    heroTitle: ["法律信息", "公司政策"],
    heroBody: "公司法律公告、服务条款、隐私政策和 Cookie 政策详情。",
  },
};

async function getLegalPageContent(lang: Locale) {
  "use cache";
  cacheLife("hours");
  cacheTag("legal_page", "page-content");

  const { data, error } = await supabase
    .from("page_content")
    .select("content")
    .eq("page_name", "legal_page")
    .maybeSingle();

  if (error) {
    console.error("Legal Page Content Fetch Error:", error);
    return {
      heroTitle: defaultLegalContent[lang].heroTitle,
      heroBody: defaultLegalContent[lang].heroBody,
      heroImage: "/images/hero-home.jpg",
      documents: {},
    };
  }

  const content = data?.content as LegalPageContent | null;
  const langContent = content?.[lang];

  return {
    heroTitle: Array.isArray(langContent?.heroTitle)
      ? langContent.heroTitle
      : defaultLegalContent[lang].heroTitle,
    heroBody: langContent?.heroBody || defaultLegalContent[lang].heroBody,
    heroImage: content?.images?.hero || "/images/hero-home.jpg",
    documents: langContent?.sections || {},
  };
}

export async function generateMetadata(
  props: PageProps,
): Promise<Metadata> {
  const resolvedSearchParams = await props.searchParams;
  const lang = resolveLocale(resolvedSearchParams.lang as string);
  
  const titles = {
    th: "ข้อกำหนดทางกฎหมาย",
    en: "Legal Information",
    zh: "法律条款"
  };

  return {
    title: `${titles[lang]} | Asian Overseas Trading`,
    description: "Legal notice, privacy policy, and terms of service for Asian Overseas Trading.",
  };
}

export default async function LegalPage(props: PageProps) {
  const resolvedSearchParams = await props.searchParams;
  const lang = resolveLocale(resolvedSearchParams.lang as string);
  
  const navigation = navigationByLocale[lang];
  const brand = brandByLocale[lang];
  const { heroTitle, heroBody, heroImage, documents } = await getLegalPageContent(lang);

  const titles = {
    th: "ข้อกำหนดทางกฎหมาย",
    en: "Legal Information",
    zh: "法律条款"
  };

  const descriptions = {
    th: "รายละเอียดข้อกำหนด ประกาศทางกฎหมาย และนโยบายความเป็นส่วนตัวของบริษัท",
    en: "Details of legal notices, terms of service, and privacy policies.",
    zh: "公司法律公告、服务条款和隐私政策详情。"
  };

  void titles;
  void descriptions;

  return (
    <main className="bg-[var(--brand-bg)] font-[family-name:var(--font-open-sans)] text-[var(--brand-text)] transition-colors duration-500">
      <SiteHeader activeHref="/legal" brand={brand} currentLocale={lang} navigation={navigation} />

      {/* Hero Section */}
      <section className="relative h-screen min-h-[600px] overflow-hidden bg-[var(--brand-primary)]">
        <div className="absolute inset-0">
          <Image
            src={heroImage}
            alt={heroTitle.filter(Boolean).join(" ") || "Legal Information"}
            fill
            priority
            sizes="100vw"
            className="object-cover"
            quality={90}
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(5,18,30,0.76)_0%,rgba(5,18,30,0.48)_42%,rgba(5,18,30,0.16)_100%)]" />
        </div>
        
        <div
          className="relative z-10 flex h-full w-full items-center py-12"
          style={{ paddingInline: "clamp(2rem, 4.2vw, 4.5rem)" }}
        >
          <div className="reveal mt-20 w-full max-w-none lg:max-w-[46rem] xl:max-w-[52rem]">
            <h1 className="font-[family-name:var(--font-montserrat)] text-[clamp(3.2rem,6vw,5.5rem)] font-bold leading-[0.96] tracking-[-0.035em] text-white">
              {heroTitle.filter(Boolean).map((line) => (
                <span key={line} className="block">{line}</span>
              ))}
            </h1>
            <p className="reveal-delayed-1 mt-8 max-w-[46rem] text-balance text-xl leading-[1.6] text-white/84 md:text-2xl">
              {heroBody}
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="px-4 py-20 sm:px-6 md:px-8 lg:px-10 lg:py-32 xl:px-12">
        <Suspense fallback={<div className="min-h-[600px] animate-pulse rounded-[3rem] bg-white shadow-sm" />}>
          <LegalContentClient lang={lang} documents={documents} />
        </Suspense>
      </section>

      <SiteFooter locale={lang} />
    </main>
  );
}
