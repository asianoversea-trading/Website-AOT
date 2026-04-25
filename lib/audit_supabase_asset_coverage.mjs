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

function collectMatches(value, matcher, results = new Set()) {
  if (typeof value === "string") {
    const matches = matcher(value);
    for (const match of matches) {
      results.add(match);
    }
    return results;
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      collectMatches(item, matcher, results);
    }
    return results;
  }

  if (value && typeof value === "object") {
    for (const nestedValue of Object.values(value)) {
      collectMatches(nestedValue, matcher, results);
    }
  }

  return results;
}

function readFileIfExists(relativePath) {
  const fullPath = path.join(projectRoot, relativePath);
  return fs.existsSync(fullPath) ? fs.readFileSync(fullPath, "utf8") : "";
}

const env = readEnvFile(envPath);
const supabase = createClient(
  env.NEXT_PUBLIC_SUPABASE_URL,
  env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);
const storageBaseUrl = `${env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${bucket}/`;

function matchLocalAssetStrings(value) {
  if (value.startsWith("/images/") || value.startsWith("/videos/")) {
    return [value];
  }

  return [];
}

function matchStorageAssetStrings(value) {
  if (value.startsWith(storageBaseUrl)) {
    return [value];
  }

  return [];
}

const pageFiles = [
  { route: "/", file: "app/page.tsx" },
  { route: "/about", file: "app/about/page.tsx" },
  { route: "/products", file: "app/products/page.tsx" },
  { route: "/logistics", file: "app/logistics/page.tsx" },
  { route: "/contact", file: "app/contact/page.tsx" },
  { route: "/superadmin/home", file: "app/superadmin/home/page.tsx" },
  { route: "/superadmin/about", file: "app/superadmin/about/page.tsx" },
  { route: "/superadmin/products", file: "app/superadmin/products/page.tsx" },
  { route: "/superadmin/logistics", file: "app/superadmin/logistics/page.tsx" },
  { route: "/superadmin/contact", file: "app/superadmin/contact/page.tsx" },
];

const pageFileAudit = pageFiles.map(({ route, file }) => {
  const source = readFileIfExists(file);
  const localImages = [...source.matchAll(/\/images\/[A-Za-z0-9._/-]+/g)].map((match) => match[0]);
  const localVideos = [...source.matchAll(/\/videos\/[A-Za-z0-9._/-]+/g)].map((match) => match[0]);
  const usesNextImage =
    source.includes('from "next/image"') ||
    source.includes("from 'next/image'") ||
    source.includes("CmsAssetUploadButton");
  const usesHeroVideoComponent = source.includes("HeroBackgroundVideo");

  return {
    route,
    file,
    localImageRefs: [...new Set(localImages)],
    localVideoRefs: [...new Set(localVideos)],
    imageDelivery: usesNextImage ? "supabase-loader" : "none-detected",
    videoDelivery: usesHeroVideoComponent ? "storage-helper" : "none-detected",
  };
});

const { data: pageRows, error: pageError } = await supabase
  .from("page_content")
  .select("page_name,content")
  .order("page_name");

if (pageError) {
  throw new Error(`Failed to read page_content: ${pageError.message}`);
}

const { data: products, error: productsError } = await supabase
  .from("products")
  .select("id,image_url")
  .order("sort_order", { ascending: true })
  .order("created_at", { ascending: true });

if (productsError) {
  throw new Error(`Failed to read products: ${productsError.message}`);
}

const databaseAudit = {
  pageContent: pageRows.map((row) => {
    const localAssets = [...collectMatches(row.content, matchLocalAssetStrings)];
    const storageUrls = [...collectMatches(row.content, matchStorageAssetStrings)];

    return {
      page: row.page_name,
      localAssetRefs: localAssets,
      storageUrlCount: storageUrls.length,
    };
  }),
  products: {
    total: products.length,
    localImageRefs: products
      .filter((product) => product.image_url?.startsWith("/images/"))
      .map((product) => ({ id: product.id, image_url: product.image_url })),
    storageUrlCount: products.filter((product) => product.image_url?.startsWith(storageBaseUrl)).length,
  },
};

console.log(
  JSON.stringify(
    {
      storageBaseUrl,
      pageFileAudit,
      databaseAudit,
    },
    null,
    2,
  ),
);
