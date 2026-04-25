import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { createClient } from "@supabase/supabase-js";
import { setAdminSessionCookie } from "@/lib/admin-auth";

type RateLimitEntry = {
  count: number;
  resetAt: number;
};

const WINDOW_MS = 60 * 1000;
const MAX_ATTEMPTS = 5;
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

function resetRateLimit(key: string) {
  attempts.delete(key);
}

export async function POST(req: NextRequest) {
  const clientKey = getClientKey(req);

  if (isRateLimited(clientKey)) {
    return NextResponse.json({ success: false, error: "Too many attempts" }, { status: 429 });
  }

  let pin: unknown;

  try {
    const body = await req.json();
    pin = body.pin;
  } catch {
    return NextResponse.json({ success: false }, { status: 400 });
  }

  if (!pin || typeof pin !== "string" || pin.length !== 6) {
    return NextResponse.json({ success: false }, { status: 400 });
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const { data, error } = await supabase
    .from("admin_config")
    .select("value")
    .eq("key", "pin_hash")
    .single();

  if (error || !data) {
    return NextResponse.json({ success: false }, { status: 500 });
  }

  const match = await bcrypt.compare(pin, data.value);

  if (match) {
    resetRateLimit(clientKey);
    await setAdminSessionCookie();
  }

  return NextResponse.json({ success: match });
}
