import fs from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const projectRoot = process.cwd();
const outputDir = path.join(projectRoot, "backups", "supabase");
const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
const outputPath = path.join(outputDir, `content-snapshot-${timestamp}.json`);

async function readEnvFile(filePath) {
  try {
    const env = {};
    const content = await fs.readFile(filePath, "utf8");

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
  } catch {
    return {};
  }
}

const localEnv = await readEnvFile(path.join(projectRoot, ".env.local"));
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || localEnv.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || localEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY.");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);
const tables = ["page_content", "products", "admin_config"];

const snapshot = {
  generatedAt: new Date().toISOString(),
  projectUrl: supabaseUrl,
  tables: {},
};

for (const table of tables) {
  const { data, error } = await supabase.from(table).select("*");

  if (error) {
    snapshot.tables[table] = { error: error.message };
    continue;
  }

  snapshot.tables[table] = data;
}

await fs.mkdir(outputDir, { recursive: true });
await fs.writeFile(outputPath, `${JSON.stringify(snapshot, null, 2)}\n`, "utf8");

console.log(`Snapshot written: ${path.relative(projectRoot, outputPath)}`);
