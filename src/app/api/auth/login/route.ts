import { NextRequest, NextResponse } from "next/server";
import { createSessionToken, SESSION_COOKIE, sessionCookieOptions } from "@/lib/server-auth";

// Basic per-process throttling. For multi-instance production deployments, also enable
// rate limiting at the reverse proxy or a shared store (for example Redis).
const attempts = new Map<string, { count: number; resetAt: number }>();

export async function POST(req: NextRequest) {
  console.log("[AUTH CONFIG DIAGNOSTICS]", {
  APP_USER: !!process.env.APP_USER,
  APP_PASSWORD: !!process.env.APP_PASSWORD,
  APP_PASSWORD_LENGTH: process.env.APP_PASSWORD?.length ?? 0,
  STAFF_USER: !!process.env.STAFF_USER,
  STAFF_PASSWORD: !!process.env.STAFF_PASSWORD,
  STAFF_PASSWORD_LENGTH: process.env.STAFF_PASSWORD?.length ?? 0,
  SESSION_SECRET: !!process.env.SESSION_SECRET,
  SESSION_SECRET_LENGTH: process.env.SESSION_SECRET?.length ?? 0,
  NODE_ENV: process.env.NODE_ENV,
});
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const now = Date.now();
    const entry = attempts.get(ip);
    if (entry && entry.resetAt > now && entry.count >= 8) {
      return NextResponse.json({ error: "Too many sign-in attempts. Try again later." }, { status: 429 });
    }
    const { username, password } = await req.json();
    const adminUser = process.env.APP_USER;
    const adminPassword = process.env.APP_PASSWORD;
    const staffUser = process.env.STAFF_USER;
    const staffPassword = process.env.STAFF_PASSWORD;
    if (!adminUser || !adminPassword || adminPassword.length < 12 || ((staffUser || staffPassword) && (!staffUser || !staffPassword || staffPassword.length < 12)) || !process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
      return NextResponse.json({ error: "Authentication is not configured. Set APP_USER, APP_PASSWORD and SESSION_SECRET." }, { status: 503 });
    }
    const role = typeof username === "string" && username === adminUser && password === adminPassword
      ? "admin"
      : staffUser && staffPassword && username === staffUser && password === staffPassword ? "user" : null;
    if (!role) {
      attempts.set(ip, { count: (entry?.resetAt && entry.resetAt > now ? entry.count : 0) + 1, resetAt: now + 15 * 60 * 1000 });
      return NextResponse.json({ error: "Invalid username or password." }, { status: 401 });
    }
    attempts.delete(ip);
    const response = NextResponse.json({ ok: true, username, role });
    response.cookies.set(SESSION_COOKIE, createSessionToken(username, role), sessionCookieOptions);
    return response;
  } catch {
    return NextResponse.json({ error: "Unable to sign in." }, { status: 400 });
  }
}
