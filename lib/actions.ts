"use server";

import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { updateTag, revalidatePath } from "next/cache";
import { assertAdminSession } from "@/lib/admin-auth";

export async function savePageContent(pageName: string, content: unknown) {
  try {
    await assertAdminSession();

    const { error } = await getSupabaseAdmin().from("page_content").upsert(
      {
        page_name: pageName,
        content,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "page_name" },
    );

    if (error) throw error;

    // Invalidate the cache for the specific page and the general page-content tag
    updateTag("page-content");
    updateTag(pageName);
    revalidatePath("/", "layout"); // Revalidate all pages to be safe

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

    const { error } = await getSupabaseAdmin().from("products").upsert(
      {
        ...product,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" },
    );

    if (error) throw error;

    // Invalidate product caches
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

export async function refreshCache() {
  await assertAdminSession();

  updateTag("page-content");
  updateTag("home");
  updateTag("about");
  updateTag("products");
  updateTag("logistics");
  updateTag("contact");
  revalidatePath("/", "layout");
  return { success: true };
}
