import http from "node:http";
import https from "node:https";
import { URL } from "node:url";

const origin = process.env.AUDIT_ORIGIN || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const routes = [
  "/th",
  "/en",
  "/zh",
  "/th/about",
  "/en/products",
  "/zh/products",
  "/zh/logistics",
  "/th/contact",
  "/sitemap.xml",
  "/robots.txt",
];

function request(url) {
  return new Promise((resolve) => {
    const startedAt = process.hrtime.bigint();
    const target = new URL(url);
    const client = target.protocol === "https:" ? https : http;

    const req = client.request(
      target,
      { method: "GET", timeout: 15000, headers: { "user-agent": "AOT-production-audit/1.0" } },
      (res) => {
        let bytes = 0;
        res.on("data", (chunk) => {
          bytes += chunk.length;
        });
        res.on("end", () => {
          const totalMs = Number(process.hrtime.bigint() - startedAt) / 1_000_000;
          resolve({
            url,
            status: res.statusCode,
            contentType: res.headers["content-type"] || "",
            cacheControl: res.headers["cache-control"] || "",
            bytes,
            totalMs,
          });
        });
      },
    );

    req.on("timeout", () => {
      req.destroy(new Error("Request timeout"));
    });

    req.on("error", (error) => {
      resolve({ url, error: error.message });
    });

    req.end();
  });
}

const results = await Promise.all(routes.map((route) => request(new URL(route, origin).toString())));

let failed = false;

for (const result of results) {
  if ("error" in result) {
    failed = true;
    console.log(`FAIL ${result.url} ${result.error}`);
    continue;
  }

  const ok = result.status && result.status >= 200 && result.status < 400;
  if (!ok) {
    failed = true;
  }

  console.log(
    `${ok ? "OK" : "FAIL"} ${result.status} ${result.totalMs.toFixed(0)}ms ${Math.round(result.bytes / 1024)}KB ${result.url}`,
  );
  console.log(`  content-type=${result.contentType || "-"} cache-control=${result.cacheControl || "-"}`);
}

if (failed) {
  process.exitCode = 1;
}
