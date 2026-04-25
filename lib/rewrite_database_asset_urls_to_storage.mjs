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

function rewriteAssetStrings(value, publicBaseUrl) {
  if (typeof value === "string") {
    if (value.startsWith("/images/") || value.startsWith("/videos/")) {
      return `${publicBaseUrl}${value.slice(1)}`;
    }
    return value;
  }

  if (Array.isArray(value)) {
    return value.map((item) => rewriteAssetStrings(item, publicBaseUrl));
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, nestedValue]) => [
        key,
        rewriteAssetStrings(nestedValue, publicBaseUrl),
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
const storageBaseUrl = `${env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${bucket}/`;

const { data: pageRows, error: pageReadError } = await supabase
  .from("page_content")
  .select("id,page_name,content");

if (pageReadError) {
  throw new Error(`Failed to read page_content: ${pageReadError.message}`);
}

let updatedPageContentCount = 0;

for (const row of pageRows) {
  const nextContent = rewriteAssetStrings(row.content, storageBaseUrl);
  const didChange = JSON.stringify(nextContent) !== JSON.stringify(row.content);

  if (!didChange) {
    continue;
  }

  const { error } = await supabase
    .from("page_content")
    .update({ content: nextContent, updated_at: new Date().toISOString() })
    .eq("id", row.id);

  if (error) {
    throw new Error(`Failed to update page_content ${row.page_name}: ${error.message}`);
  }

  updatedPageContentCount += 1;
}

const { data: products, error: productReadError } = await supabase
  .from("products")
  .select("id,image_url");

if (productReadError) {
  throw new Error(`Failed to read products: ${productReadError.message}`);
}

let updatedProductsCount = 0;

for (const product of products) {
  if (!product.image_url?.startsWith("/images/")) {
    continue;
  }

  const { error } = await supabase
    .from("products")
    .update({ image_url: `${storageBaseUrl}${product.image_url.slice(1)}` })
    .eq("id", product.id);

  if (error) {
    throw new Error(`Failed to update product ${product.id}: ${error.message}`);
  }

  updatedProductsCount += 1;
}

console.log(
  JSON.stringify(
    {
      storageBaseUrl,
      updatedPageContentCount,
      updatedProductsCount,
    },
    null,
    2,
  ),
);
