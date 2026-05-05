"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Loader2, Upload } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { CMS_ASSET_BUCKET, formatStorageError } from "@/lib/storage";
import { getSignedUploadUrl } from "@/lib/actions";
import { compressImage } from "@/lib/image-compression";

type CmsAssetUploadButtonProps = {
  src: string;
  alt?: string;
  accept?: string;
  aspectClassName?: string;
  className?: string;
  imageClassName?: string;
  label?: string;
  onUploaded: (publicUrl: string) => void;
  pathPrefix?: string;
  sizes?: string;
};

function slugifyFilename(name: string) {
  const baseName = name.replace(/\.[^/.]+$/, "");
  const slug = baseName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);

  return slug || "asset";
}

export function CmsAssetUploadButton({
  src,
  alt = "Preview image",
  accept = "image/*",
  aspectClassName = "aspect-[4/3]",
  className = "",
  imageClassName = "object-cover",
  label = "อัปโหลดรูปใหม่",
  onUploaded,
  pathPrefix = "cms",
  sizes = "(max-width: 1024px) 100vw, 800px",
}: CmsAssetUploadButtonProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    try {
      setIsUploading(true);
      setErrorMessage(null);

      // 1. Compress Image
      const processedFile = await compressImage(file);

      // 2. Check size
      if (processedFile.size > 50 * 1024 * 1024) {
        throw new Error("ไฟล์ใหญ่เกิน 50MB");
      }

      const extension = processedFile.name.split(".").pop()?.toLowerCase() || "jpg";
      const filename = `images/${pathPrefix}/${slugifyFilename(processedFile.name)}-${Date.now()}.${extension}`;

      // 3. Get Signed URL via Server Action
      const res = await getSignedUploadUrl(filename);
      if (!res.success || !res.signedUrl) throw new Error(res.error || "Failed to get upload URL");

      // 4. Upload directly to Supabase using Signed URL
      const { error: uploadError } = await supabase.storage
        .from(CMS_ASSET_BUCKET)
        .uploadToSignedUrl(filename, res.token!, processedFile, { contentType: processedFile.type });

      if (uploadError) throw uploadError;

      const {
        data: { publicUrl },
      } = supabase.storage.from(CMS_ASSET_BUCKET).getPublicUrl(filename);

      onUploaded(publicUrl);
    } catch (error) {
      console.error("[CMS Asset Upload] Error:", error);
      setErrorMessage(formatStorageError(error));
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className={`space-y-2 ${className}`}>
      <input ref={inputRef} type="file" accept={accept} className="hidden" onChange={handleFileChange} />

      <div className="group relative overflow-hidden rounded-2xl bg-slate-100 shadow-sm border border-slate-100">
        <div className={`relative w-full ${aspectClassName}`}>
          <Image src={src} alt={alt} fill sizes={sizes} className={imageClassName} />

          <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={isUploading}
              className="rounded-2xl border border-white/30 bg-white/20 px-6 py-3 font-kanit text-xs font-black uppercase tracking-widest text-white shadow-lg backdrop-blur-md transition hover:bg-white/30 disabled:cursor-not-allowed disabled:opacity-70"
            >
              <span className="inline-flex items-center gap-2">
                {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                {isUploading ? "กำลังอัปโหลด..." : label}
              </span>
            </button>
          </div>
        </div>
      </div>

      {errorMessage ? (
        <p className="text-[10px] font-bold uppercase tracking-wide text-red-500 bg-red-50 p-3 rounded-lg border border-red-100 animate-shake">
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}
