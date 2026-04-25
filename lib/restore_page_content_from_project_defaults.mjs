import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createClient } from "@supabase/supabase-js";

const projectRoot = process.cwd();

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

function extractObjectLiteral(fileContent, constName) {
  const pattern = new RegExp(
    `const\\s+${constName}(?:\\s*:\\s*[\\s\\S]*?)?\\s*=\\s*(\\{[\\s\\S]*?\\})\\s*;\\s*\\r?\\n\\r?\\nexport\\s+default\\s+function`,
  );
  const match = fileContent.match(pattern);

  if (!match) {
    throw new Error(`Unable to find ${constName} in file`);
  }

  return match[1];
}

function parseDefaultContent(filePath, constName) {
  const fileContent = fs.readFileSync(filePath, "utf8");
  const objectLiteral = extractObjectLiteral(fileContent, constName);
  return vm.runInNewContext(`(${objectLiteral})`);
}

const envPath = path.join(projectRoot, ".env.local");
const env = readEnvFile(envPath);

const supabase = createClient(
  env.NEXT_PUBLIC_SUPABASE_URL,
  env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

const pageConfigs = [
  {
    pageName: "home",
    filePath: path.join(projectRoot, "app", "superadmin", "home", "page.tsx"),
    constName: "defaultContent",
  },
  {
    pageName: "about",
    filePath: path.join(projectRoot, "app", "superadmin", "about", "page.tsx"),
    constName: "defaultContent",
  },
  {
    pageName: "contact",
    filePath: path.join(projectRoot, "app", "superadmin", "contact", "page.tsx"),
    constName: "defaultContent",
  },
  {
    pageName: "logistics",
    filePath: path.join(projectRoot, "app", "superadmin", "logistics", "page.tsx"),
    constName: "defaultContent",
  },
  {
    pageName: "products_page",
    filePath: path.join(projectRoot, "app", "superadmin", "products", "page.tsx"),
    constName: "defaultPageContent",
  },
];

const payload = pageConfigs.map(({ pageName, filePath, constName }) => ({
  page_name: pageName,
  content: parseDefaultContent(filePath, constName),
  updated_at: new Date().toISOString(),
}));

const { data, error } = await supabase
  .from("page_content")
  .upsert(payload, { onConflict: "page_name" })
  .select("page_name")
  .order("page_name", { ascending: true });

if (error) {
  console.error("Failed to restore page content from project defaults.");
  console.error(error);
  process.exit(1);
}

console.log(JSON.stringify(data, null, 2));
