"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ImageIcon, Loader2, Upload, Video } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { CMS_ASSET_BUCKET, formatStorageError } from "@/lib/storage";
import { resolveStorageAssetUrl } from "@/lib/storage-asset-url";
import { getSignedUploadUrl } from "@/lib/actions";
import { compressImage } from "@/lib/image-compression";

export type HeroMediaType = "image" | "video";

type CmsHeroMediaUploadProps = {
  imageSrc: string;
  videoSrc?: string;
  mediaType: HeroMediaType;
  onImageUploaded: (publicUrl: string) => void;
  onMediaTypeChange: (mediaType: HeroMediaType) => void;
  onVideoUploaded: (publicUrl: string) => void;
  pathPrefix: string;
  sizes?: string;
  aspectClassName?: string;
};

function slugifyFilename(name: string) {
  const baseName = name.replace(/\.[^/.]+$/, "");
  const slug = baseName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);

  return slug || "hero-media";
}

export function CmsHeroMediaUpload({
  imageSrc,
  videoSrc = "",
  mediaType,
  onImageUploaded,
  onMediaTypeChange,
  onVideoUploaded,
  pathPrefix,
  sizes = "(max-width: 1024px) 100vw, 50vw",
  aspectClassName = "aspect-video",
}: CmsHeroMediaUploadProps) {
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState<HeroMediaType | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const resolvedVideoSrc = videoSrc ? resolveStorageAssetUrl(videoSrc) : "";

  const uploadFile = async (file: File, type: HeroMediaType) => {
    try {
      setUploading(type);
      setErrorMessage(null);

      // 1. Automatic Image Compression (only for images)
      let processedFile = file;
      if (type === "image") {
        processedFile = await compressImage(file);
      }

      // 2. Check file size (50MB limit for Supabase Free Plan)
      const MAX_SIZE_MB = 50;
      if (processedFile.size > MAX_SIZE_MB * 1024 * 1024) {
        throw new Error(`ไฟล์มีขนาดใหญ่เกินไป (จำกัดไม่เกิน ${MAX_SIZE_MB}MB) โปรดบีบอัดไฟล์ก่อนอัปโหลด`);
      }

      const extension = processedFile.name.split(".").pop()?.toLowerCase() || (type === "video" ? "mp4" : "jpg");
      const folder = type === "video" ? "videos" : "images";
      const filename = `${folder}/${pathPrefix}/${slugifyFilename(processedFile.name)}-${Date.now()}.${extension}`;

      // 3. Get signed upload URL via Server Action (secure)
      const res = await getSignedUploadUrl(filename);
      if (!res.success || !res.signedUrl) {
        throw new Error(res.error || "Failed to generate upload signature");
      }

      // 4. Upload using the signed URL directly from the browser
      const { error: uploadError } = await supabase.storage
        .from(CMS_ASSET_BUCKET)
        .uploadToSignedUrl(filename, res.token!, processedFile, { contentType: processedFile.type || undefined });

      if (uploadError) throw uploadError;

      const {
        data: { publicUrl },
      } = supabase.storage.from(CMS_ASSET_BUCKET).getPublicUrl(filename);

      if (type === "image") {
        onImageUploaded(publicUrl);
      } else {
        onVideoUploaded(publicUrl);
      }
      onMediaTypeChange(type);
    } catch (error) {
      console.error("[CMS Hero Media Upload] Failed to upload asset", {
        bucket: CMS_ASSET_BUCKET,
        error: error instanceof Error ? { message: error.message, stack: error.stack } : error,
        type,
      });
      setErrorMessage(formatStorageError(error));
    } finally {
      setUploading(null);
    }
  };

  const handleImageChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) await uploadFile(file, "image");
  };

  const handleVideoChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) await uploadFile(file, "video");
  };

  return (
    <div className="space-y-3">
      <input ref={imageInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
      <input ref={videoInputRef} type="file" accept="video/*" className="hidden" onChange={handleVideoChange} />

      <div className="overflow-hidden rounded-2xl bg-slate-950">
        <div className={`relative ${aspectClassName} bg-slate-100`}>
          {mediaType === "video" && resolvedVideoSrc ? (
            <video
              key={resolvedVideoSrc}
              src={resolvedVideoSrc}
              controls
              muted
              playsInline
              className="h-full w-full object-cover"
            />
          ) : imageSrc ? (
            <Image src={imageSrc} alt="Hero preview" fill sizes={sizes} className="object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sm font-semibold text-slate-400">
              ยังไม่มี Hero media
            </div>
          )}
        </div>

        <div className="space-y-3 border-t border-white/10 p-4">
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-white/8 p-1">
            <button
              type="button"
              onClick={() => onMediaTypeChange("image")}
              className={`inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition ${
                mediaType === "image" ? "bg-white text-slate-950" : "text-white/70 hover:text-white"
              }`}
            >
              <ImageIcon className="h-4 w-4" />
              ใช้รูป
            </button>
            <button
              type="button"
              onClick={() => onMediaTypeChange("video")}
              className={`inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition ${
                mediaType === "video" ? "bg-white text-slate-950" : "text-white/70 hover:text-white"
              }`}
            >
              <Video className="h-4 w-4" />
              ใช้วิดีโอ
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => imageInputRef.current?.click()}
              disabled={uploading !== null}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-xs font-bold text-slate-950 transition hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {uploading === "image" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              {uploading === "image" ? "กำลังอัปโหลดรูป..." : "อัปโหลดรูป"}
            </button>
            <button
              type="button"
              onClick={() => videoInputRef.current?.click()}
              disabled={uploading !== null}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-xs font-bold text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {uploading === "video" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Video className="h-4 w-4" />}
              {uploading === "video" ? "กำลังอัปโหลดวิดีโอ..." : "อัปโหลดวิดีโอ"}
            </button>
          </div>

          <p className="text-center text-xs font-medium text-white/60">
            {mediaType === "video" ? "Hero นี้กำลังใช้วิดีโอ" : "Hero นี้กำลังใช้รูป"}
          </p>
        </div>
      </div>

      {errorMessage ? <p className="text-xs text-red-500">{errorMessage}</p> : null}
    </div>
  );
}
