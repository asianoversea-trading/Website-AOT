import { notFound } from "next/navigation";
import { cacheLife, cacheTag } from "next/cache";

import { supabase } from "@/lib/supabase";
import type { Locale } from "@/lib/locale";

export type ProductTranslation = {
  locale: Locale;
  name: string;
  description: string;
  highlights: string[];
  price_range?: string;
  seo_title?: string;
  origin?: string;
  export_use?: string;
  quality_points?: string[];
  faq?: { question: string; answer: string }[];
};

export type ProductWithTranslations = {
  id: string;
  image_url: string;
  status: "Active" | "Draft" | "Out of Stock";
  sort_order: number;
  is_in_season: boolean;
  created_at?: string;
  updated_at?: string;
  product_translations: ProductTranslation[];
};

export type LocalizedProduct = {
  id: string;
  image_url: string;
  status: "Active" | "Draft" | "Out of Stock";
  sort_order: number;
  is_in_season: boolean;
  translation: ProductTranslation;
};

export function productTranslationsByLocale(product: ProductWithTranslations) {
  const translations = {
    th: undefined,
    en: undefined,
    zh: undefined,
  } as Record<Locale, ProductTranslation | undefined>;

  product.product_translations.forEach((translation) => {
    translations[translation.locale] = translation;
  });

  return translations;
}

export async function getProductsWithTranslations() {
  "use cache";
  cacheLife("hours");
  cacheTag("products");

  const { data, error } = await supabase
    .from("products")
    .select("id,image_url,status,sort_order,is_in_season,created_at,updated_at,product_translations(locale,name,description,highlights,price_range,seo_title,origin,export_use,quality_points,faq)")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error || !data) {
    console.error("Products Data Fetch Error:", error);
    notFound();
  }

  return data as ProductWithTranslations[];
}

export async function getLocalizedProducts(lang: Locale) {
  const products = await getProductsWithTranslations();

  return products.map((product) => {
    const translations = productTranslationsByLocale(product);
    const translation = translations[lang];

    if (!translation) {
      notFound();
    }

    return {
      id: product.id,
      image_url: product.image_url,
      status: product.status,
      sort_order: product.sort_order,
      is_in_season: product.is_in_season,
      translation,
    } satisfies LocalizedProduct;
  });
}
