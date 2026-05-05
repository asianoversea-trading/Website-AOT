import { notFound } from "next/navigation";
import { cacheLife, cacheTag } from "next/cache";

import { supabase } from "@/lib/supabase";
import type { Locale } from "@/lib/locale";

export type BrandTranslation = {
  locale: Locale;
  title: string;
  body: string;
};

export type Brand = {
  id: string;
  image_url: string;
  image_bg: string;
  sort_order: number;
  is_active: boolean;
  brand_translations: BrandTranslation[];
};

export type LocalizedBrand = {
  id: string;
  title: string;
  body: string;
  image: string;
  imageBg: string;
  sort_order: number;
};

export async function getLocalizedBrands(lang: Locale) {
  "use cache";
  cacheLife("hours");
  cacheTag("brands");

  const { data, error } = await supabase
    .from("brands")
    .select("id,image_url,image_bg,sort_order,is_active,brand_translations!inner(locale,title,body)")
    .eq("is_active", true)
    .eq("brand_translations.locale", lang)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error || !data) {
    console.error("Brands Data Fetch Error:", error);
    notFound();
  }

  return (data as Brand[]).map((brand) => {
    const translation = brand.brand_translations[0];

    if (!translation) {
      notFound();
    }

    return {
      id: brand.id,
      title: translation.title,
      body: translation.body,
      image: brand.image_url,
      imageBg: brand.image_bg,
      sort_order: brand.sort_order,
    } satisfies LocalizedBrand;
  });
}

export async function getBrandsForCms() {
  const { data, error } = await supabase
    .from("brands")
    .select("id,image_url,image_bg,sort_order,is_active,brand_translations(locale,title,body)")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error || !data) {
    throw new Error(error?.message || "Unable to load brands from Supabase");
  }

  return data as Brand[];
}
