import { ImageLoaderProps } from "next/image";

export default function supabaseLoader({
  src,
  width,
  quality,
}: ImageLoaderProps) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const storageBucket =
    process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET?.trim() || "website-assets";

  if (src.startsWith("/")) {
    // Route mirrored public images through Supabase public object URLs.
    // The render endpoint is forbidden on this project, so use object/public.
    if (supabaseUrl && src.startsWith("/images/")) {
      const baseUrl = `${supabaseUrl}/storage/v1/object/public/${storageBucket}/${src.slice(1)}`;
      // Always include width/quality to satisfy Next.js loader requirements
      return `${baseUrl}?w=${width}${quality ? `&q=${quality}` : ""}`;
    }

    return `/api/cdn/image?src=${encodeURIComponent(src)}&w=${width}${quality ? `&q=${quality}` : ""}`;
  }

  // For remote URLs, append width/quality as query params
  const separator = src.includes("?") ? "&" : "?";
  return `${src}${separator}w=${width}${quality ? `&q=${quality}` : ""}`;
}
