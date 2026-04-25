import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const projectRoot = process.cwd();
const outputRoot = path.join(projectRoot, "public", "optimized-assets");

const imageJobs = [
  { input: "public/images/team-logistics.jpg", output: "images/team-logistics.webp", width: 1600, quality: 72 },
  { input: "public/images/pc.png", output: "images/pc.webp", width: 1400, quality: 72 },
  { input: "public/images/category-coconut-modal-new.png", output: "images/category-coconut-modal-new.webp", width: 1200, quality: 76 },
  { input: "public/images/hero-logistics.jpg", output: "images/hero-logistics.webp", width: 1600, quality: 72 },
  { input: "public/images/marketing-world-map.png", output: "images/marketing-world-map.webp", width: 1400, quality: 72 },
  { input: "public/images/home-hero-durian-v2.jpg", output: "images/home-hero-durian-v2.webp", width: 1600, quality: 72 },
  { input: "public/images/hero-home.jpg", output: "images/hero-home.webp", width: 1600, quality: 72 },
];

function formatBytes(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

async function fileSize(filePath) {
  const stat = await fs.stat(filePath);
  return stat.size;
}

const results = [];

await fs.mkdir(outputRoot, { recursive: true });

for (const job of imageJobs) {
  const inputPath = path.join(projectRoot, job.input);
  const outputPath = path.join(outputRoot, job.output);

  await fs.mkdir(path.dirname(outputPath), { recursive: true });

  await sharp(inputPath)
    .rotate()
    .resize({ width: job.width, withoutEnlargement: true })
    .webp({ quality: job.quality, effort: 6 })
    .toFile(outputPath);

  const before = await fileSize(inputPath);
  const after = await fileSize(outputPath);
  const reduction = 100 - (after / before) * 100;

  results.push({
    source: job.input,
    output: path.relative(projectRoot, outputPath).replaceAll("\\", "/"),
    before,
    after,
    reduction,
  });
}

const report = [
  "# Optimized Asset Report",
  "",
  `Generated: ${new Date().toISOString()}`,
  "",
  "| Source | Output | Before | After | Reduction |",
  "|---|---:|---:|---:|---:|",
  ...results.map((result) => (
    `| ${result.source} | ${result.output} | ${formatBytes(result.before)} | ${formatBytes(result.after)} | ${result.reduction.toFixed(1)}% |`
  )),
  "",
  "Upload the generated files to Supabase Storage and rewrite matching database asset URLs after visual review.",
  "The logistics video still requires ffmpeg because this workstation does not currently provide it.",
  "",
].join("\n");

const reportPath = path.join(projectRoot, "docs", "optimized-asset-report.md");
await fs.writeFile(reportPath, report, "utf8");

console.log(report);
