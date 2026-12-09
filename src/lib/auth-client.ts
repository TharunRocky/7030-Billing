"use client";
export async function getSession(): Promise<string | null> {
  try {
    const response = await fetch("/api/auth/session", { cache: "no-store", credentials: "same-origin" });
    if (!response.ok) return null;
    const data = await response.json() as { username?: string };
    return data.username ?? null;
  } catch { return null; }
}
export async function clearSession() {
  await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
}
