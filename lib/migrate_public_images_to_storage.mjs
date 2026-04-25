import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const projectRoot = process.cwd();
const envPath = path.join(projectRoot, ".env.local");
const bucket = process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET || "website-assets";

function readEnvFile(filePath) {
  const env = {};
  const content = fs.readFileSync(filePath, "utf8");

  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;

    const separatorIndex = line.indexOf("=");
    if (separatorIndex === -1) continue;

    const key = line.slice(0, separatorIndex).trim();
    const value = line.slice(separatorIndex + 1).trim();
    env[key] = value;
  }

  return env;
}

function walkFiles(dirPath) {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);

    if (entry.isDirectory()) {
      files.push(...walkFiles(fullPath));
      continue;
    }

    if (entry.isFile()) {
      files.push(fullPath);
    }
  }

  return files;
}

function getContentType(filePath) {
  const extension = path.extname(filePath).toLowerCase();

  switch (extension) {
    case ".jpg":
    case ".jpeg":
      return "image/jpeg";
    case ".png":
      return "image/png";
    case ".webp":
      return "image/webp";
    case ".svg":
      return "image/svg+xml";
    case ".gif":
      return "image/gif";
    case ".avif":
      return "image/avif";
    default:
      return "application/octet-stream";
  }
}

function replaceImageStrings(value, publicBaseUrl) {
  if (typeof value === "string") {
    if (value.startsWith("/images/")) {
      return `${publicBaseUrl}${value.slice(1)}`;
    }
    return value;
  }

  if (Array.isArray(value)) {
    return value.map((item) => replaceImageStrings(item, publicBaseUrl));
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, nestedValue]) => [
        key,
        replaceImageStrings(nestedValue, publicBaseUrl),
      ]),
    );
  }

  return value;
}

const env = readEnvFile(envPath);
const supabase = createClient(
  env.NEXT_PUBLIC_SUPABASE_URL,
  env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

const imagesDir = path.join(projectRoot, "public", "images");
const imageFiles = walkFiles(imagesDir);
const storageBaseUrl = `${env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${bucket}/`;

const uploadResults = [];

for (const absoluteFilePath of imageFiles) {
  const relativeFromPublic = path
    .relative(path.join(projectRoot, "public"), absoluteFilePath)
    .replace(/\\/g, "/");
  const fileBuffer = fs.readFileSync(absoluteFilePath);

  const { error } = await supabase.storage
    .from(bucket)
    .upload(relativeFromPublic, fileBuffer, {
      upsert: true,
      contentType: getContentType(absoluteFilePath),
    });

  if (error) {
    throw new Error(`Failed to upload ${relativeFromPublic}: ${error.message}`);
  }

  uploadResults.push(relativeFromPublic);
}

const { data: pageRows, error: pageReadError } = await supabase
  .from("page_content")
  .select("id,page_name,content");

if (pageReadError) {
  throw new Error(`Failed to read page_content: ${pageReadError.message}`);
}

for (const row of pageRows) {
  const nextContent = replaceImageStrings(row.content, storageBaseUrl);
  const { error } = await supabase
    .from("page_content")
    .update({ content: nextContent, updated_at: new Date().toISOString() })
    .eq("id", row.id);

  if (error) {
    throw new Error(`Failed to update page_content ${row.page_name}: ${error.message}`);
  }
}

const { data: products, error: productReadError } = await supabase
  .from("products")
  .select("id,image_url");

if (productReadError) {
  throw new Error(`Failed to read products: ${productReadError.message}`);
}

for (const product of products) {
  if (!product.image_url?.startsWith("/images/")) continue;

  const { error } = await supabase
    .from("products")
    .update({ image_url: `${storageBaseUrl}${product.image_url.slice(1)}` })
    .eq("id", product.id);

  if (error) {
    throw new Error(`Failed to update product ${product.id}: ${error.message}`);
  }
}

console.log(
  JSON.stringify(
    {
      uploadedCount: uploadResults.length,
      uploadedPreview: uploadResults.slice(0, 10),
      updatedPageContentCount: pageRows.length,
      updatedProductsCount: products.filter((item) => item.image_url?.startsWith("/images/")).length,
      storageBaseUrl,
    },
    null,
    2,
  ),
);
