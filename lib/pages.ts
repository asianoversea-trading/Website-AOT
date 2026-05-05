/* eslint-disable @typescript-eslint/no-explicit-any */
import { notFound } from "next/navigation";
import { cacheLife, cacheTag } from "next/cache";

import { supabase } from "@/lib/supabase";
import type { HeroMediaType } from "@/components/cms-hero-media-upload";
import type { Locale } from "@/lib/locale";

type PageSectionRow = {
  section_key: string;
  locale: Locale;
  content: Record<string, any>;
};

type HeroMediaRow = {
  media_type: HeroMediaType;
  image_url: string | null;
  video_url: string | null;
  poster_url: string | null;
};

type PageRow = {
  id: string;
  slug: string;
  title: string;
  page_sections: PageSectionRow[];
  hero_media: HeroMediaRow[];
};

export type StructuredPageContent = Record<Locale, Record<string, any>> & {
  images: Record<string, any>;
};

export async function getStructuredPageContent(pageName: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(pageName, "pages", "page-sections", "hero-media");

  const { data, error } = await supabase
    .from("pages")
    .select("id,slug,title,page_sections(section_key,locale,content),hero_media(media_type,image_url,video_url,poster_url)")
    .eq("slug", pageName)
    .eq("is_published", true)
    .single();

  if (error || !data) {
    console.error("Page Data Fetch Error:", { pageName, error });
    notFound();
  }

  const page = data as PageRow;
  const content = {
    th: {},
    en: {},
    zh: {},
    images: {},
  } as StructuredPageContent;

  page.page_sections.forEach((section) => {
    if (section.section_key === "images") {
      content.images = {
        ...section.content,
        marqueeGap: section.content.marqueeGap,
        marqueeSpeed: section.content.marqueeSpeed,
      };
      return;
    }

    content[section.locale] = section.content;
  });

  const heroMedia = page.hero_media[0];
  if (heroMedia) {
    content.images = {
      ...content.images,
      heroMediaType: heroMedia.media_type,
      hero: heroMedia.image_url || heroMedia.poster_url || "",
      heroPoster: heroMedia.poster_url || heroMedia.image_url || "",
      heroVideo: heroMedia.video_url || "",
    };
  }

  return {
    pageData: {
      content,
    },
  };
}
