import type { Metadata, Viewport } from "next";
import { Prompt, Montserrat, Open_Sans } from "next/font/google";
import { JsonLd, getOrganizationSchema, getLocalBusinessSchema } from "@/components/json-ld";
import { ScrollReveal } from "@/components/scroll-reveal";
import { BackToTop } from "@/components/back-to-top";
import { Analytics } from "@vercel/analytics/react";

import "./globals.css";

const fallbackSiteUrl = "https://aotfruit.com";
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();

function getMetadataBase() {
  const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();

  if (configuredSiteUrl) {
    return new URL(configuredSiteUrl);
  }

  // Keep local builds quiet; production must override this with NEXT_PUBLIC_SITE_URL.
  return new URL(fallbackSiteUrl);
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#002D52",
};

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  weight: ["400", "600", "700", "800"],
  display: "swap",
  preload: true,
});

const prompt = Prompt({
  weight: ["400", "600", "700"],
  subsets: ["thai", "latin"],
  display: "swap",
  variable: "--font-prompt",
  preload: true,
});

const openSans = Open_Sans({
  subsets: ["latin"],
  variable: "--font-open-sans",
  display: "swap",
  preload: false,
});

export async function generateMetadata(): Promise<Metadata> {
  const baseUrl = getMetadataBase().toString().replace(/\/$/, "");

  return {
    metadataBase: getMetadataBase(),
    title: {
      default: "Asian Overseas Trading | Premium Thai Fruit Export to China",
      template: "%s | Asian Overseas Trading",
    },
    description:
      "Connecting premium Thai fruits like Monthong Durian and Nam Dok Mai Mango to global markets with professional logistics and sourcing excellence.",
    keywords: [
      "fruit export",
      "Thailand fruit",
      "durian export",
      "logistics",
      "Asian Overseas Trading",
      "ไทยผลไม้ส่งออก",
      "榴莲出口",
      "泰国水果出口",
      "泰国榴莲",
      "泰国椰子",
      "AOT Fruit",
      "Thai Durian Wholesale",
      "Premium Fruit Sourcing",
    ],
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    other: {
      "renderer": "webkit",
      "force-rendering": "webkit",
      "applicable-device": "pc,mobile",
    },
    alternates: {
      canonical: `${baseUrl}/th`,
      languages: {
        "th-TH": `${baseUrl}/th`,
        "en-US": `${baseUrl}/en`,
        "zh-CN": `${baseUrl}/zh`,
        "x-default": `${baseUrl}/th`,
      },
    },
    icons: {
      icon: [
        { url: '/favicon.ico' },
        { url: '/icon-16.png', sizes: '16x16', type: 'image/png' },
        { url: '/icon-32.png', sizes: '32x32', type: 'image/png' },
      ],
      apple: [
        { url: '/icon.png' },
      ],
    },
    openGraph: {
      type: "website",
      siteName: "Asian Overseas Trading",
      title: "Asian Overseas Trading | Premium Thai Fruit Export to China",
      description:
        "Connecting premium Thai fruits to global markets with professional logistics and sourcing excellence.",
      images: [
        {
          url: "/images/hero-home.jpg",
          width: 1200,
          height: 630,
          alt: "Asian Overseas Trading - Premium Fruit Export",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "Asian Overseas Trading | Premium Thai Fruit Export",
      description: "Leading exporter of premium Thai Durian and tropical fruits to China.",
      images: ["/images/hero-home.jpg"],
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const baseUrl = getMetadataBase().toString().replace(/\/$/, "");

  return (
    <html
      lang="th"
      className={`${prompt.variable} ${montserrat.variable} ${openSans.variable} scroll-smooth`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        {/* Structured Data for AEO (Answer Engine Optimization) */}
        <JsonLd data={getOrganizationSchema(baseUrl)} />
        <JsonLd data={getLocalBusinessSchema(baseUrl)} />

        {/* Preconnect to Supabase to speed up DB fetching in China/HK */}
        {supabaseUrl ? <link rel="preconnect" href={supabaseUrl} /> : null}
        {supabaseUrl ? <link rel="dns-prefetch" href={supabaseUrl} /> : null}

        {/* China Browser Engine Rendering Compatibility */}
        <meta name="renderer" content="webkit" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge,chrome=1" />

        {/* Theme Persistence Script - Prevents "Flash" on load */}
        <script
          id="theme-strategy"
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  const savedTheme = localStorage.getItem('preferred-theme') || 'navy';
                  document.documentElement.setAttribute('data-theme', savedTheme);
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col antialiased" suppressHydrationWarning>
        <ScrollReveal />
        {children}
        <BackToTop />
        <Analytics />
      </body>
    </html>
  );
}
