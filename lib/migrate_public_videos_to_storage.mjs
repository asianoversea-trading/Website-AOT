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
  if (!fs.existsSync(dirPath)) {
    return [];
  }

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
    case ".mp4":
      return "video/mp4";
    case ".webm":
      return "video/webm";
    case ".mov":
      return "video/quicktime";
    case ".m4v":
      return "video/x-m4v";
    case ".ogg":
    case ".ogv":
      return "video/ogg";
    default:
      return "application/octet-stream";
  }
}

function replaceVideoStrings(value, publicBaseUrl) {
  if (typeof value === "string") {
    if (value.startsWith("/videos/")) {
      return `${publicBaseUrl}${value.slice(1)}`;
    }
    return value;
  }

  if (Array.isArray(value)) {
    return value.map((item) => replaceVideoStrings(item, publicBaseUrl));
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, nestedValue]) => [
        key,
        replaceVideoStrings(nestedValue, publicBaseUrl),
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

const videosDir = path.join(projectRoot, "public", "videos");
const videoFiles = walkFiles(videosDir);
const storageBaseUrl = `${env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${bucket}/`;

const uploadResults = [];

for (const absoluteFilePath of videoFiles) {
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

let updatedPageContentCount = 0;

for (const row of pageRows) {
  const nextContent = replaceVideoStrings(row.content, storageBaseUrl);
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

console.log(
  JSON.stringify(
    {
      uploadedCount: uploadResults.length,
      uploadedPreview: uploadResults,
      updatedPageContentCount,
      storageBaseUrl,
    },
    null,
    2,
  ),
);
