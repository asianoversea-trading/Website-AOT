const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const storageBucket =
  process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET?.trim() || "website-assets";

export function resolveStorageAssetUrl(src: string) {
  if (!supabaseUrl) {
    return src;
  }

  if (src.startsWith("/images/") || src.startsWith("/videos/")) {
    return `${supabaseUrl}/storage/v1/object/public/${storageBucket}/${src.slice(1)}`;
  }

  return src;
}
