import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

type RateLimitEntry = {
  count: number;
  resetAt: number;
};

const WINDOW_MS = 60 * 1000;
const MAX_ATTEMPTS = 3;
const attempts = new Map<string, RateLimitEntry>();

function getClientKey(req: NextRequest) {
  const forwardedFor = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const realIp = req.headers.get("x-real-ip");
  return forwardedFor || realIp || "unknown";
}

function isRateLimited(key: string) {
  const now = Date.now();
  const entry = attempts.get(key);

  if (!entry || entry.resetAt <= now) {
    attempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }

  entry.count += 1;
  return entry.count > MAX_ATTEMPTS;
}

function normalizeString(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

export async function POST(req: NextRequest) {
  const clientKey = getClientKey(req);

  if (isRateLimited(clientKey)) {
    return NextResponse.json({ success: false, error: "Too many requests" }, { status: 429 });
  }

  let body: unknown;

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: "Invalid JSON" }, { status: 400 });
  }

  const payload = body && typeof body === "object" ? body as Record<string, unknown> : {};
  const name = normalizeString(payload.name, 120);
  const email = normalizeString(payload.email, 160);
  const subject = normalizeString(payload.subject, 160);
  const timeline = normalizeString(payload.timeline, 160);
  const message = normalizeString(payload.message, 2000);

  if (!name || !email || !message || !email.includes("@")) {
    return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 });
  }

  const { error } = await getSupabaseAdmin().from("contact_inquiries").insert({
    name,
    email,
    subject,
    message: `${message}${timeline ? `\n\nTimeline: ${timeline}` : ""}`,
    status: "New",
  });

  if (error) {
    console.error("[Contact API] Failed to save inquiry", error);
    return NextResponse.json({ success: false }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
