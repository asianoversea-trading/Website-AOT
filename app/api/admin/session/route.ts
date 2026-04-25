import { NextResponse } from "next/server";
import { clearAdminSessionCookie, hasAdminSession } from "@/lib/admin-auth";

export async function GET() {
  return NextResponse.json({ authenticated: await hasAdminSession() });
}

export async function DELETE() {
  await clearAdminSessionCookie();
  return NextResponse.json({ success: true });
}
