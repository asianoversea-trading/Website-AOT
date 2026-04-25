import { NextRequest, NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";
import sharp from "sharp";
import { cacheLife } from "next/cache";

async function getOptimizedImage(src: string, width: number, quality: number, format: "avif" | "webp") {
  'use cache'
  cacheLife('weeks');

  const filePath = path.join(process.cwd(), "public", src);
  const imageBuffer = await fs.readFile(filePath);

  const optimizedImage = await sharp(imageBuffer)
    .resize({ width, withoutEnlargement: true })
    [format]({ quality })
    .toBuffer();

  // Return as base64 or Buffer-like for serializability in cache if needed, 
  // but 'use cache' in Next.js 16 handles many return types.
  return Array.from(new Uint8Array(optimizedImage));
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const src = searchParams.get("src");
  const width = parseInt(searchParams.get("w") || "1080");
  const quality = parseInt(searchParams.get("q") || "75");

  if (!src || !src.startsWith("/")) {
    return NextResponse.json({ error: "Invalid source" }, { status: 400 });
  }

  try {
    const acceptHeader = request.headers.get("accept") || "";
    const format = acceptHeader.includes("image/avif") ? "avif" : "webp";

    const imageDataArray = await getOptimizedImage(src, width, quality, format);
    const body = new Uint8Array(imageDataArray);

    return new NextResponse(body, {
      headers: {
        "Content-Type": `image/${format}`,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error) {
    console.error("CDN Error:", error);
    return NextResponse.json({ error: "Failed to process image" }, { status: 500 });
  }
}
