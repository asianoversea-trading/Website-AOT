"use server";

import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { assertAdminSession } from "@/lib/admin-auth";

/**
 * Lazy-load next/cache to prevent build errors when this file is indirectly
 * reachable from a Client Component (via Server Actions).
 */
async function getCacheAPIs() {
  const { updateTag, revalidatePath } = await import("next/cache");
  return { updateTag, revalidatePath };
}

export async function savePageContent(pageName: string, content: unknown) {
  try {
    await assertAdminSession();
    const contentRecord = content && typeof content === "object" ? content as Record<string, unknown> : {};
    const supabase = getSupabaseAdmin();

    console.log(`[savePageContent] Saving ${pageName}...`);

    const { error: contentError } = await supabase.from("page_content").upsert(
      {
        page_name: pageName,
        content,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "page_name" },
    );

    if (contentError) {
      console.error(`[savePageContent] page_content upsert error:`, contentError);
      throw new Error(`Failed to update page_content: ${contentError.message}`);
    }

    const { data: page, error: pageError } = await supabase
      .from("pages")
      .upsert(
        {
          slug: pageName,
          title: pageName === "products_page" ? "products" : pageName,
          is_published: true,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "slug" },
      )
      .select("id")
      .single();

    if (pageError) {
      console.error(`[savePageContent] pages upsert error:`, pageError);
      throw new Error(`Failed to update pages table: ${pageError.message}`);
    }

    const pageSections = (["th", "en", "zh"] as const)
      .filter((locale) => contentRecord[locale] && typeof contentRecord[locale] === "object")
      .map((locale) => ({
        page_id: page.id,
        section_key: "main",
        locale,
        content: contentRecord[locale],
        sort_order: 0,
        updated_at: new Date().toISOString(),
      }));

    const images = contentRecord.images && typeof contentRecord.images === "object"
      ? contentRecord.images as Record<string, unknown>
      : null;

    if (images) {
      const imagesContent = {
        ...images,
        marqueeGap: contentRecord.marqueeGap,
        marqueeSpeed: contentRecord.marqueeSpeed,
      };

      pageSections.push({
        page_id: page.id,
        section_key: "images",
        locale: "th",
        content: imagesContent,
        sort_order: 999,
        updated_at: new Date().toISOString(),
      });
    }

    if (pageSections.length) {
      const { error: sectionsError } = await supabase
        .from("page_sections")
        .upsert(pageSections, { onConflict: "page_id,section_key,locale" });

      if (sectionsError) {
        console.error(`[savePageContent] page_sections upsert error:`, sectionsError);
        throw new Error(`Failed to update page_sections: ${sectionsError.message}`);
      }
    }

    if (images) {
      const { error: heroError } = await supabase
        .from("hero_media")
        .upsert(
          {
            page_id: page.id,
            media_type: images.heroMediaType === "video" ? "video" : "image",
            image_url: typeof images.hero === "string" ? images.hero : typeof images.heroPoster === "string" ? images.heroPoster : null,
            video_url: typeof images.heroVideo === "string" && images.heroVideo ? images.heroVideo : null,
            poster_url: typeof images.heroPoster === "string" ? images.heroPoster : typeof images.hero === "string" ? images.hero : null,
            is_active: true,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "page_id" },
        );

      if (heroError) {
        console.error(`[savePageContent] hero_media upsert error:`, heroError);
        throw new Error(`Failed to update hero_media: ${heroError.message}`);
      }
    }

    const { updateTag, revalidatePath } = await getCacheAPIs();
    updateTag("page-content");
    updateTag("pages");
    updateTag("page-sections");
    updateTag("hero-media");
    updateTag(pageName);
    revalidatePath("/", "layout");

    return { success: true };
  } catch (error: unknown) {
    console.error(`[Server Action] Error saving ${pageName}:`, error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

export async function saveProduct(product: { id: string; [key: string]: unknown }) {
  try {
    await assertAdminSession();
    const { th, en, zh, ...productFields } = product;
    const supabase = getSupabaseAdmin();

    console.log(`[saveProduct] Saving product ${product.id}...`);

    const { error } = await supabase.from("products").upsert(
      {
        ...productFields,
        th: th || {},
        en: en || {},
        zh: zh || {},
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" },
    );

    if (error) {
      console.error("[saveProduct] products upsert error:", error);
      throw new Error(`Failed to update products table: ${error.message}`);
    }

    const translations = [
      { locale: "th", data: th },
      { locale: "en", data: en },
      { locale: "zh", data: zh },
    ]
      .filter((item): item is { locale: Locale; data: Record<string, unknown> } => {
        return typeof item.data === "object" && item.data !== null;
      })
      .map((item) => ({
        product_id: product.id,
        locale: item.locale,
        name: String(item.data.name || ""),
        description: String(item.data.description || ""),
        highlights: Array.isArray(item.data.highlights) ? item.data.highlights : [],
        price_range: typeof item.data.price_range === "string" ? item.data.price_range : null,
        seo_title: typeof item.data.seo_title === "string" ? item.data.seo_title : null,
        origin: typeof item.data.origin === "string" ? item.data.origin : null,
        export_use: typeof item.data.export_use === "string" ? item.data.export_use : null,
        quality_points: Array.isArray(item.data.quality_points) ? item.data.quality_points : [],
        faq: Array.isArray(item.data.faq) ? item.data.faq : [],
        updated_at: new Date().toISOString(),
      }));

    if (translations.length) {
      const { error: translationError } = await supabase
        .from("product_translations")
        .upsert(translations, { onConflict: "product_id,locale" });

      if (translationError) {
        console.error("[saveProduct] product_translations upsert error:", translationError);
        throw new Error(`Failed to update product_translations: ${translationError.message}`);
      }
    }

    const { updateTag, revalidatePath } = await getCacheAPIs();
    updateTag("products");
    revalidatePath("/products");

    return { success: true };
  } catch (error: unknown) {
    console.error("[Server Action] Error saving product:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

export async function reorderProducts(productOrders: { id: string; sort_order: number }[]) {
  try {
    await assertAdminSession();

    const { error } = await getSupabaseAdmin()
      .from("products")
      .upsert(productOrders, { onConflict: "id" });

    if (error) throw error;

    const { updateTag, revalidatePath } = await getCacheAPIs();
    updateTag("products");
    revalidatePath("/products");

    return { success: true };
  } catch (error: unknown) {
    console.error("[Server Action] Error reordering products:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

type Locale = "th" | "en" | "zh";

type BrandPayload = {
  id?: string;
  image_url: string;
  image_bg: string;
  is_active?: boolean;
  translations: Record<Locale, { title: string; body: string }>;
};

async function refreshBrandCaches() {
  const { updateTag, revalidatePath } = await getCacheAPIs();
  updateTag("brands");
  updateTag("page-content");
  revalidatePath("/products");
  revalidatePath("/", "layout");
}

export async function createBrand(payload: BrandPayload) {
  try {
    await assertAdminSession();

    const supabase = getSupabaseAdmin();
    const { count: brandCount, error: countError } = await supabase
      .from("brands")
      .select("id", { count: "exact", head: true });

    if (countError) throw countError;

    const { data: brand, error: brandError } = await supabase
      .from("brands")
      .insert({
        image_url: payload.image_url,
        image_bg: payload.image_bg,
        is_active: payload.is_active ?? true,
        sort_order: brandCount ?? 0,
        updated_at: new Date().toISOString(),
      })
      .select("id")
      .single();

    if (brandError) throw brandError;

    const translations = (["th", "en", "zh"] as const).map((locale) => ({
      brand_id: brand.id,
      locale,
      title: payload.translations[locale].title,
      body: payload.translations[locale].body,
      updated_at: new Date().toISOString(),
    }));

    const { error: translationError } = await supabase
      .from("brand_translations")
      .insert(translations);

    if (translationError) throw translationError;

    await refreshBrandCaches();
    return { success: true, id: brand.id };
  } catch (error: unknown) {
    console.error("[Server Action] Error creating brand:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

export async function updateBrand(payload: BrandPayload & { id: string }) {
  try {
    await assertAdminSession();

    const supabase = getSupabaseAdmin();
    const { error: brandError } = await supabase
      .from("brands")
      .update({
        image_url: payload.image_url,
        image_bg: payload.image_bg,
        is_active: payload.is_active ?? true,
        updated_at: new Date().toISOString(),
      })
      .eq("id", payload.id);

    if (brandError) throw brandError;

    const translations = (["th", "en", "zh"] as const).map((locale) => ({
      brand_id: payload.id,
      locale,
      title: payload.translations[locale].title,
      body: payload.translations[locale].body,
      updated_at: new Date().toISOString(),
    }));

    const { error: translationError } = await supabase
      .from("brand_translations")
      .upsert(translations, { onConflict: "brand_id,locale" });

    if (translationError) throw translationError;

    await refreshBrandCaches();
    return { success: true };
  } catch (error: unknown) {
    console.error("[Server Action] Error updating brand:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

export async function deleteBrand(id: string) {
  try {
    await assertAdminSession();

    const { error } = await getSupabaseAdmin().from("brands").delete().eq("id", id);

    if (error) throw error;

    await refreshBrandCaches();
    return { success: true };
  } catch (error: unknown) {
    console.error("[Server Action] Error deleting brand:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

export async function reorderBrands(brandOrders: { id: string; sort_order: number }[]) {
  try {
    await assertAdminSession();

    const { error } = await getSupabaseAdmin()
      .from("brands")
      .upsert(brandOrders, { onConflict: "id" });

    if (error) throw error;

    await refreshBrandCaches();
    return { success: true };
  } catch (error: unknown) {
    console.error("[Server Action] Error reordering brands:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

export async function getSignedUploadUrl(path: string) {
  try {
    await assertAdminSession();
    const supabase = getSupabaseAdmin();
    const storageBucket = process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET || "website-assets";

    const { data, error } = await supabase.storage
      .from(storageBucket)
      .createSignedUploadUrl(path);

    if (error) throw error;

    return { success: true, signedUrl: data.signedUrl, token: data.token, path: data.path };
  } catch (error: unknown) {
    console.error("[Server Action] Error getting signed upload URL:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

export async function refreshCache() {
  try {
    await assertAdminSession();

    const { updateTag, revalidatePath } = await getCacheAPIs();

    updateTag("page-content");
    updateTag("home");
    updateTag("about");
    updateTag("products");
    updateTag("products_page");
    updateTag("brands");
    updateTag("logistics");
    updateTag("contact");
    updateTag("pages");
    updateTag("page-sections");
    updateTag("hero-media");
    revalidatePath("/", "layout");
    return { success: true };
  } catch (error: unknown) {
    console.error("[Server Action] Error refreshing cache:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}
