import { Suspense } from "react";
import { cacheLife, cacheTag } from "next/cache";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { JsonLd } from "@/components/json-ld";
import { HeroBackgroundVideo } from "@/components/hero-background-video";
import { LogisticsChinaMapClient as LogisticsChinaMap } from "@/components/logistics-china-map-client";
import {
  brandByLocale,
  type Locale,
  navigationByLocale,
  resolveLocale,
  withLang,
} from "@/lib/locale";
import { getStructuredPageContent } from "@/lib/pages";
import { type PageProps } from "@/lib/types";

type LogisticsCopy = {
  heroTitle: string[];
  heroBody: string;
  supportTitle: string;
  supportBody: string;
  supportPoints: string[];
  mapTitle: string;
  mapBody: string;
  destinations: Array<{ city: string; market: string }>;
  processTitle: string;
  processBody: string;
  processSteps: Array<{ title: string; body: string }>;
  featureTitle: string;
  featureBody: string;
  features: Array<{ title: string; body: string }>;
  ctaTitle: string;
  ctaBody: string;
  primaryCta: string;
};

// Geographic coordinates [lon, lat] for each destination in order
const DESTINATION_COORDS: [number, number][] = [
  [113.25, 23.13],  // Guangzhou
  [113.65, 34.76],  // Henan (Zhengzhou)
  [116.41, 39.90],  // Beijing
  [106.55, 29.56],  // Chongqing
  [118.35, 35.10],  // Linyi
  [112.98, 28.23],  // Changsha
  [114.30, 30.59],  // Wuhan
  [113.52, 22.80],  // Nansha
  [121.47, 31.23],  // Shanghai
  [118.79, 32.06],  // Nanjing
];

async function getLogisticsData() {
  'use cache'
  cacheLife('hours');
  cacheTag('logistics', 'pages', 'page-sections', 'hero-media');

  const { pageData } = await getStructuredPageContent("logistics");

  if (!pageData) {
    console.error("Logistics Data Fetch Error");
    notFound();
  }

  return { pageData };
}

export async function generateMetadata(
  props: PageProps,
): Promise<Metadata> {
  const resolvedSearchParams = await props.searchParams;
  const lang = resolveLocale(resolvedSearchParams.lang as string);
  const { pageData } = await getLogisticsData();
  
  const content = pageData.content[lang];
  if (!content) return { title: "Logistics | Asian Overseas Trading" };

  const title = (Array.isArray(content.heroTitle) ? content.heroTitle[0] : content.heroTitle) || "Logistics";

  return {
    title: `${title} | Asian Overseas Trading`,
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
              "name": lang === "th" ? "โลจิสติกส์" : lang === "zh" ? "物流" : "Logistics",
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

  const { pageData } = await getLogisticsData();

  const dbContent = pageData.content || {};
  const langContent = dbContent[lang] || {};

  const copyByLocale: Record<Locale, LogisticsCopy> = {
    th: {
      heroTitle: ["โลจิสติกส์ที่แม่นยำ", "เพื่อสินค้าส่งออก"],
      heroBody: "เราบริหารการขนส่งผลไม้และสินค้าเกษตรด้วยระบบที่เน้นความปลอดภัย ความรวดเร็ว และความตรงเวลา เพื่อให้สินค้าไปถึงตลาดจีนในสภาพพร้อมจำหน่าย",
      supportTitle: "ระบบขนส่งที่เชื่อมตั้งแต่ต้นทางถึงปลายทาง",
      supportBody: "นอกจากการคัดสรรสินค้า เรายังดูแลเรื่องการจัดเตรียมลอต การแพ็ก การขนถ่าย การควบคุมสภาพสินค้า และการเชื่อมต่อเข้าสู่ตลาดค้าส่งปลายทาง เพื่อให้ทุกลอตเดินทางได้ต่อเนื่อง",
      supportPoints: ["ควบคุมสภาพสินค้าและจังหวะการเดินทางให้เหมาะกับผลไม้แต่ละชนิด", "ออกแบบเส้นทางส่งออกให้สอดคล้องกับตลาดปลายทางหลักในจีน", "ประสานงานการขนส่ง การโหลด และการรับปลายทางให้เป็นระบบเดียวกัน"],
      mapTitle: "เส้นทางปลายทางหลักของการส่งออก",
      mapBody: "เครือข่ายการจัดส่งของเราเชื่อมจากประเทศไทยไปยังตลาดค้าส่งสำคัญในจีนอย่างเป็นระบบ เพื่อรองรับการกระจายผลไม้สดและสินค้าเกษตรให้ถึงปลายทางอย่างต่อเนื่อง",
      destinations: [
        { city: "กวางโจว", market: "ตลาดเจียงหนาน" },
        { city: "เหอหนาน", market: "ตลาดวานบัง" },
        { city: "ปักกิ่ง", market: "ตลาดเกาเพ่ยเตี้ยน" },
        { city: "ฉงชิ่ง", market: "ตลาดค้าส่งผลไม้นานาชาติ" },
        { city: "ลินอี้", market: "ในมณฑลซานตง" },
        { city: "ฉางชา", market: "ในมณฑลหูหนาน" },
        { city: "อู่ฮั่น", market: "ตลาดเจียงซา" },
        { city: "นานซา", market: "ท่าเรือขนส่งหลัก" },
      ],
      processTitle: "ขั้นตอนการขนถ่ายและจัดส่ง",
      processBody: "ทุกขั้นตอนของโลจิสติกส์ถูกจัดให้ชัดเจน เพื่อช่วยรักษาความสด ลดความเสี่ยง และทำให้การเข้าสู่ตลาดปลายทางเกิดขึ้นได้ตามแผน",
      processSteps: [
        { title: "จัดเตรียมลอตสินค้า", body: "คัดลอตและวางแผนการบรรจุให้เหมาะกับจำนวนสินค้าและตลาดปลายทาง" },
        { title: "แพ็กและขนถ่าย", body: "ควบคุมการแพ็ก การจัดเรียง และการโหลดสินค้าให้พร้อมสำหรับการส่งออก" },
        { title: "ส่งต่อสู่ตลาดปลายทาง", body: "ดูแลการกระจายลอตไปยังตลาดค้าส่งสำคัญเพื่อให้การส่งมอบเป็นไปอย่างต่อเนื่อง" },
      ],
      featureTitle: "สิ่งที่ทีมโลจิสติกส์ของเราดูแล",
      featureBody: "ทีมของเราทำงานครอบคลุมตั้งแต่การวางแผนเส้นทาง การดูแลการขนส่ง ไปจนถึงการประสานงานปลายทาง เพื่อให้ผลไม้ยังคงคุณภาพเมื่อถึงตลาดจีน",
      features: [
        { title: "วางแผนเส้นทาง", body: "กำหนดเส้นทางและจังหวะการจัดส่งให้เหมาะกับประเภทสินค้าและหน้าต่างของตลาด" },
        { title: "ระบบแพ็กกิ้ง", body: "จัดรูปแบบบรรจุและการเรียงลอตเพื่อลดความเสียหายระหว่างการขนย้าย" },
        { title: "ควบคุมการโหลด", body: "ดูแลการยก ขนย้าย และโหลดสินค้าให้เป็นไปตามมาตรฐานการส่งออก" },
        { title: "เชื่อมต่อตลาดปลายทาง", body: "ประสานปลายทางและตลาดหลักเพื่อให้การรับสินค้าและกระจายลอตเป็นไปอย่างราบรื่น" },
      ],
      ctaTitle: "พร้อมวางแผนระบบขนส่งที่เหมาะกับสินค้าของคุณ",
      ctaBody: "เราช่วยออกแบบเส้นทาง เวลา และรูปแบบการจัดส่งให้สอดคล้องกับประเภทสินค้า ปริมาณ และตลาดปลายทางของคุณ",
      primaryCta: "ขอคำปรึกษา",
    },
    en: {
      heroTitle: ["Precise Logistics", "for Export Goods"],
      heroBody: "We manage fruit and agricultural transportation through systems built around safety, speed, and on-time delivery so products reach China in ready-to-sell condition.",
      supportTitle: "A transportation system that links origin to destination",
      supportBody: "Beyond product sourcing, we manage lot preparation, packing, handling, condition control, and destination-market coordination so every shipment moves with continuity.",
      supportPoints: ["Travel conditions are matched with the needs of each fruit category", "Export routes are aligned with key destination markets in China", "Handling, loading, and destination coordination are managed as one system"],
      mapTitle: "Key Destination Routes for Export",
      mapBody: "Our transportation network connects Thailand with major wholesale destinations in China, supporting steady fruit distribution and clearer market-entry planning.",
      destinations: [
        { city: "Guangzhou", market: "Jiangnan Market" },
        { city: "Henan", market: "Henan Wanbang Market" },
        { city: "Beijing", market: "Gaobeidian Market" },
        { city: "Chongqing", market: "International Fruit Market" },
        { city: "Linyi", market: "Shandong Province" },
        { city: "Changsha", market: "Hunan Province" },
        { city: "Wuhan", market: "Jiangsha Market" },
        { city: "Nansha", market: "Key Logistics Port" },
      ],
      processTitle: "Handling and Delivery Stages",
      processBody: "Each logistics stage is structured to protect freshness, reduce risk, and help products enter destination markets according to plan.",
      processSteps: [
        { title: "Lot Preparation", body: "Shipment lots are planned according to quantity, format, and destination requirements." },
        { title: "Packing and Loading", body: "Packing, arrangement, and loading are managed to support real export operations." },
        { title: "Destination Distribution", body: "Lots are directed into major wholesale destinations to keep market-entry flow steady." },
      ],
      featureTitle: "What our logistics team manages",
      featureBody: "Our team covers route planning, transportation handling, and destination coordination so fruit quality is preserved when shipments arrive in China.",
      features: [
        { title: "Route Planning", body: "Delivery rhythm is aligned with product type and destination-market timing." },
        { title: "Packing System", body: "Lot arrangement and packaging formats are built to reduce handling risk." },
        { title: "Loading Control", body: "Loading and handling activities follow a structured export standard." },
        { title: "Destination Coordination", body: "We support market-side receiving and lot distribution with continuous coordination." },
      ],
      ctaTitle: "Ready to build the right transportation plan for your goods",
      ctaBody: "We help design routes, timing, and shipment formats that fit your product type, shipment volume, and destination market.",
      primaryCta: "Get Consultation",
    },
    zh: {
      heroTitle: ["精准物流体系", "服务出口货品"],
      heroBody: "我们以重视安全、速度与准时性的物流体系管理水果与农产品运输，确保货品抵达中国市场时保持适合销售的状态。",
      supportTitle: "连接产地与终端市场的运输体系",
      supportBody: "除了选品之外，我们也负责批次准备、包装、装卸、货况控制以及与终端批发市场的衔接，确保每一批货都能稳定连续地运输。",
      supportPoints: ["根据不同水果品类匹配合适的运输条件", "围绕中国重点市场规划出口路线", "把装卸、运输与目的地衔接整合到同一体系中"],
      mapTitle: "重点出口目的地路线",
      mapBody: "我们的运输网络从泰国连接到中国多个主要批发市场，帮助水果与农产品更稳定地进入终端销售渠道。",
      destinations: [
        { city: "广州", market: "江南市场" },
        { city: "河南", market: "万邦市场" },
        { city: "北京", market: "高碑店市场" },
        { city: "重庆", market: "国际水果批发市场" },
        { city: "临沂", market: "山东省" },
        { city: "长沙", market: "湖南省" },
        { city: "武汉", market: "江沙市场" },
        { city: "南沙", market: "核心物流港口" },
      ],
      processTitle: "装卸与发运阶段",
      processBody: "每个物流环节都围绕保鲜、降风险与稳定进入市场而设计，帮助产品按计划抵达终端市场。",
      processSteps: [
        { title: "批次准备", body: "依据数量、包装形式与目的地要求规划每一批出口货品。" },
        { title: "包装与装载", body: "按照出口标准管理包装、排货与装载过程。" },
        { title: "终端分发", body: "将货品稳定导入重点批发市场，保持市场进入节奏。" },
      ],
      featureTitle: "物流团队负责的重点",
      featureBody: "我们的团队覆盖路线规划、运输处理与终端协调，确保水果进入中国市场时仍保持良好状态。",
      features: [
        { title: "路线规划", body: "根据产品类型与市场节奏安排运输路径和发运时间。" },
        { title: "包装体系", body: "通过合理包装和批次编排降低搬运风险。" },
        { title: "装载控制", body: "装货、搬运与交接过程遵循出口标准执行。" },
        { title: "终端衔接", body: "持续协调市场端接收与批次分发安排。" },
      ],
      ctaTitle: "为您的货品规划更合适的运输方案",
      ctaBody: "我们可依据产品类别、出货数量与目标市场，设计更匹配的运输路线与节奏。",
      primaryCta: "获取咨询",
    },
  };

  const defaultCopy = copyByLocale[lang];
  const copy = {
    ...defaultCopy,
    ...langContent,
    heroTitle: langContent.heroTitle || defaultCopy.heroTitle,
    supportPoints: langContent.supportPoints || defaultCopy.supportPoints,
    destinations: defaultCopy.destinations, // FORCE USE LOCAL HARD-CODED LIST
    processSteps: langContent.processSteps || defaultCopy.processSteps,
    features: langContent.features || defaultCopy.features,
  };

  const images = {
    heroVideo: dbContent.images?.heroVideo || "/videos/logistics-hero-ship.mp4",
    hero: dbContent.images?.hero || "/images/hero-logistics.jpg",
    route: dbContent.images?.route || "/images/logistics-route.jpg",
    packaging: dbContent.images?.packaging || "/images/team-logistics.jpg",
  };

  const countryLabels = { 
    china: lang === "th" ? "จีน" : lang === "zh" ? "中国" : "China", 
    thailand: lang === "th" ? "ไทย" : lang === "zh" ? "泰国" : "Thailand" 
  };
  const originLabel = countryLabels.thailand;

  const mapDestinations = copy.destinations.map((dest: { city: string; market: string }, i: number) => ({
    city: dest.city,
    coords: DESTINATION_COORDS[i] || [113.25, 23.13],
  }));

  return (
    <main className="bg-[var(--brand-bg)] font-[family-name:var(--font-open-sans)] text-[var(--brand-text)] transition-colors duration-500">
      <SiteHeader activeHref="/logistics" brand={brand} currentLocale={lang} navigation={navigation} />

      <section className="relative h-screen min-h-[600px] overflow-hidden bg-[var(--brand-primary)]">
        <div className="absolute inset-0">
          {images.heroVideo ? (
            <HeroBackgroundVideo className="h-full w-full object-cover object-center" src={images.heroVideo} />
          ) : (
            <Image src={images.hero} alt="Logistics Hero" fill priority sizes="100vw" className="object-cover" quality={90} />
          )}
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,0.64)_0%,rgba(0,0,0,0.32)_38%,rgba(0,0,0,0.08)_100%)]" />
        </div>
        <div className="relative z-10 flex h-full w-full items-center py-12" style={{ paddingInline: "clamp(2rem, 4.2vw, 4.5rem)" }}>
          <div className="reveal mt-20 w-full max-w-none lg:max-w-[46rem] xl:max-w-[52rem]">
            <h1 className="font-[family-name:var(--font-montserrat)] text-[clamp(3.2rem,6vw,5.5rem)] font-bold leading-[0.96] tracking-[-0.035em] text-white">
              {(Array.isArray(copy.heroTitle) ? copy.heroTitle : [copy.heroTitle]).map((line: string, idx: number) => (
                <span key={idx} className="block whitespace-nowrap">{line}</span>
              ))}
            </h1>
            <p className="reveal-delayed-1 mt-8 max-w-[46rem] text-balance text-xl leading-[1.6] text-white/84 md:text-2xl">{copy.heroBody}</p>
            <div className="mt-10 flex flex-col gap-4 sm:flex-row reveal-delayed-2">
              <Link
                href={`${withLang("/contact", lang)}#contact-form`}
                className="inline-flex min-w-[11rem] items-center justify-center rounded-md border-2 border-white bg-white px-9 py-4.5 text-center font-[family-name:var(--font-montserrat)] text-lg font-semibold text-[var(--brand-primary)] transition duration-300 hover:bg-transparent hover:text-white"
              >
                {copy.primaryCta || "Get Consultation"}
              </Link>
              <Link
                href="#delivery-network"
                className="inline-flex min-w-[11rem] items-center justify-center rounded-md border-2 border-white bg-transparent px-9 py-4.5 text-center font-[family-name:var(--font-montserrat)] text-lg font-semibold text-white transition duration-300 hover:bg-white hover:text-[var(--brand-primary)]"
              >
                {lang === "th" ? "ดูเส้นทางขนส่ง" : lang === "zh" ? "查看运输网络" : "View Network"}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white px-4 py-12 md:py-24 sm:px-6 md:px-8 lg:px-10 lg:py-28 xl:px-12 reveal-on-scroll">
        <div className="mx-auto grid max-w-screen-2xl grid-cols-1 gap-12 md:grid-cols-12 md:items-center md:gap-16">
          <div className="space-y-9 md:col-span-7 reveal-delayed-1">
            <h2 className="font-[family-name:var(--font-montserrat)] text-[2.9rem] font-semibold leading-[1.02] tracking-[-0.02em] text-[var(--brand-primary)] md:text-[3.65rem] lg:text-[4.35rem]">{copy.supportTitle}</h2>
            <p className="max-w-4xl text-balance text-xl leading-[1.8] text-slate-600 md:text-[1.35rem]">{copy.supportBody}</p>
            <ul className="mt-8 space-y-5">
              {copy.supportPoints.map((point: string, idx: number) => (
                <li key={idx} className="flex items-start gap-5 text-lg leading-[1.7] text-slate-600 md:text-xl">
                  <span className="mt-2.5 h-3 w-3 shrink-0 rounded-full bg-[#95bb72]" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="group relative md:col-span-5 reveal-delayed-2">
            <div className="relative aspect-[4/5] overflow-hidden bg-[#e8ecdf] shadow-[24px_24px_60px_rgba(0,37,72,0.08)] transition-all duration-500 group-hover:-translate-y-1 group-hover:shadow-[28px_28px_70px_rgba(0,37,72,0.14)]">
              {images.route && <Image src={images.route} alt="Logistics Route" fill sizes="(max-width: 768px) 100vw, 41vw" className="object-cover transition duration-700 group-hover:scale-105" quality={85} />}
            </div>
          </div>
        </div>
      </section>

      <section id="delivery-network" className="bg-[var(--brand-bg)] px-4 py-12 md:py-24 sm:px-6 md:px-8 lg:px-10 lg:py-28 xl:px-12 reveal-on-scroll">
        <div className="mx-auto grid max-w-screen-2xl grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center lg:gap-16">
          <div className="lg:col-span-7 reveal-delayed-1">
            <LogisticsChinaMap destinations={mapDestinations} originLabel={originLabel} countryLabels={countryLabels} />
          </div>
          <div className="space-y-9 lg:col-span-5 reveal-delayed-2">
            <div>
              <h2 className="font-[family-name:var(--font-montserrat)] text-[2.8rem] font-semibold leading-[1.02] tracking-[-0.025em] text-[var(--brand-primary)] md:text-[3.4rem] lg:text-[3.8rem]">{copy.mapTitle}</h2>
            </div>
            <p className="text-balance text-xl leading-[1.8] text-slate-600 md:text-[1.25rem]">{copy.mapBody}</p>
            <div className="rounded-[2rem] border border-[#d8dfce] bg-white p-8 shadow-sm">
              <h3 className="font-[family-name:var(--font-montserrat)] text-xl font-bold text-[var(--brand-primary)]">{lang === "th" ? "มณฑลและตลาดส่งออกหลัก" : lang === "zh" ? "重点出口目的地" : "Primary Destinations"}</h3>
              <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {copy.destinations.map((destination: { city: string; market: string }, idx: number) => (
                  <li key={idx} className="group rounded-2xl border border-[#dbe4cf] bg-[var(--brand-bg)] px-5 py-4 transition duration-300 hover:border-[#95bb72] hover:bg-white hover:shadow-md">
                    <span className="block font-[family-name:var(--font-montserrat)] text-lg font-bold text-[var(--brand-primary)] transition-colors group-hover:text-[#6f9152]">{destination.city}</span>
                    <span className="mt-1 block text-sm font-medium text-slate-500">{destination.market}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white px-4 py-12 md:py-24 sm:px-6 md:px-8 lg:px-10 lg:py-28 xl:px-12 reveal-on-scroll">
        <div className="mx-auto grid max-w-screen-2xl grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center lg:gap-20">
          <div className="group relative lg:col-span-5 reveal-delayed-1">
            <div className="relative aspect-[3/4] overflow-hidden bg-[#e8ecdf] shadow-[24px_24px_60px_rgba(0,37,72,0.08)] transition-all duration-500 group-hover:-translate-y-1">
              {images.packaging && <Image src={images.packaging} alt="Logistics Process" fill sizes="(max-width: 1024px) 100vw, 40vw" className="object-cover transition duration-1000 group-hover:scale-110" quality={85} />}
            </div>
          </div>
          <div className="space-y-10 lg:col-span-7 reveal-delayed-2">
            <div>
              <h2 className="font-[family-name:var(--font-montserrat)] text-4xl font-semibold leading-[1.04] tracking-[-0.02em] text-[var(--brand-primary)] md:text-6xl">{copy.processTitle}</h2>
              <p className="mt-7 text-balance text-xl leading-[1.8] text-slate-600 md:text-[1.35rem]">{copy.processBody}</p>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
              {copy.processSteps.map((step: { title: string; body: string }, index: number) => (
                <article key={index} className="group rounded-[2rem] bg-[var(--brand-bg)] p-8 transition duration-500 hover:-translate-y-2 hover:bg-white hover:shadow-[0_20px_40px_rgba(0,37,72,0.06)]">
                  <span className="font-[family-name:var(--font-montserrat)] text-5xl font-black text-[#95bb72]/30 transition-colors group-hover:text-[#95bb72]">0{index + 1}</span>
                  <h3 className="mt-6 font-[family-name:var(--font-montserrat)] text-xl font-bold text-[var(--brand-primary)]">{step.title}</h3>
                  <p className="mt-4 text-balance text-base leading-[1.7] text-slate-500">{step.body}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[var(--brand-primary)] px-4 py-24 text-white reveal-on-scroll">
        <div className="mx-auto max-w-screen-2xl">
          <div className="mb-16 max-w-4xl reveal-delayed-1">
            <h2 className="font-[family-name:var(--font-montserrat)] text-4xl font-semibold tracking-[-0.02em] md:text-6xl">{copy.featureTitle}</h2>
            <p className="mt-6 text-balance text-xl leading-[1.8] text-white/75 md:text-[1.35rem]">{copy.featureBody}</p>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 stagger-container">
            {copy.features.map((feature: { title: string; body: string }, index: number) => (
              <article key={index} className="reveal-on-scroll group rounded-[2.2rem] border border-white/10 bg-white/5 p-10 transition duration-700 hover:-translate-y-2 hover:bg-white/10" style={{ transitionDelay: `${index * 100}ms` }}>
                <div className="mb-8 h-1.5 w-16 bg-[#f6d9a4] transition-all duration-500 group-hover:w-24" />
                <span className="font-[family-name:var(--font-montserrat)] text-sm font-bold tracking-[0.25em] text-white/40">0{index + 1}</span>
                <h3 className="mt-5 font-[family-name:var(--font-montserrat)] text-2xl font-bold text-white">{feature.title}</h3>
                <p className="mt-5 text-balance text-lg leading-[1.75] text-white/65">{feature.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white px-4 py-16 md:py-24 sm:px-6 md:px-8 lg:px-12 reveal-on-scroll">
        <div className="mx-auto flex max-w-screen-2xl flex-col gap-10 rounded-[3rem] bg-[var(--brand-bg)] px-10 py-12 shadow-sm md:px-16 md:py-20 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl">
            <h2 className="font-[family-name:var(--font-montserrat)] text-3xl font-bold tracking-[-0.02em] text-[var(--brand-primary)] md:text-5xl">{copy.ctaTitle}</h2>
            <p className="mt-5 text-balance text-xl leading-[1.8] text-slate-600 md:text-[1.35rem]">{copy.ctaBody}</p>
          </div>
          <Link href={withLang("/contact", lang)} className="group inline-flex min-w-[14rem] items-center justify-center gap-3 rounded-full bg-[var(--brand-primary)] px-10 py-5 text-center font-[family-name:var(--font-montserrat)] text-lg font-bold text-white transition duration-300 hover:-translate-y-1 hover:bg-[#003366] hover:shadow-2xl">
            <span>{copy.primaryCta}</span>
            <svg className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
          </Link>
        </div>
      </section>

      <SiteFooter locale={lang} />
    </main>
  );
}
