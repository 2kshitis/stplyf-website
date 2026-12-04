import "server-only";
import { NextRequest, NextResponse } from "next/server";

export const COOKIE_ACCESS = "stplyf_at";
export const COOKIE_REFRESH = "stplyf_rt";
export type AuthUser = { id: string; email?: string; email_confirmed_at?: string | null };
export type VerifiedSession = { user: AuthUser; accessToken: string; renewed?: TokenResponse };
export type TokenResponse = { access_token: string; refresh_token: string; expires_in: number; user?: AuthUser };

function config() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  try {
    const origin = new URL(url);
    if (origin.protocol !== "https:" || origin.username || origin.password || origin.search || origin.hash) return null;
    return { base: origin.origin, key };
  } catch {
    return null;
  }
}

export function authConfigured(): boolean { return config() !== null; }
export function registrationOpen(): boolean {
  return authConfigured() && process.env.STPLYF_REGISTRATION_ENABLED === "true";
}
export function trialOpen(): boolean {
  return authConfigured() && process.env.STPLYF_TRIAL_ENABLED === "true";
}

export function originAllowed(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  const site = request.headers.get("sec-fetch-site");
  if (site && !["same-origin", "none"].includes(site)) return false;
  if (!origin) return false;
  return origin === new URL(request.url).origin;
}

export async function safeBody(request: NextRequest): Promise<{ email: string; password: string } | null> {
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (declared > 4096 || !request.headers.get("content-type")?.includes("application/json")) return null;
  try {
    const content = await request.text();
    if (content.length > 4096) return null;
    const data: unknown = JSON.parse(content);
    if (!data || typeof data !== "object") return null;
    const { email, password } = data as Record<string, unknown>;
    if (typeof email !== "string" || typeof password !== "string") return null;
    const normalized = email.trim().toLowerCase();
    if (normalized.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) return null;
    if (password.length < 12 || password.length > 128) return null;
    return { email: normalized, password };
  } catch { return null; }
}

export async function authCall(path: string, body: unknown, accessToken?: string): Promise<Response | null> {
  const cfg = config();
  if (!cfg || !path.startsWith("/") || path.includes("//")) return null;
  try {
    return await fetch(cfg.base + "/auth/v1" + path, {
      method: body === undefined ? "GET" : "POST",
      headers: {
        apikey: cfg.key,
        ...(accessToken ? { Authorization: "Bearer " + accessToken } : {}),
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });
  } catch {
    return null;
  }
}

export async function subscriptionCall(path: string, method: "GET" | "POST", token: string, payload?: unknown): Promise<Response | null> {
  const cfg = config();
  if (!cfg || !path.startsWith("/") || path.includes("//")) return null;
  try {
    return await fetch(cfg.base + "/rest/v1" + path, {
      method,
      headers: {
        apikey: cfg.key,
        Authorization: "Bearer " + token,
        Accept: "application/json",
        ...(method === "POST" ? { "Content-Type": "application/json" } : {}),
      },
      ...(method === "POST" ? { body: JSON.stringify(payload ?? {}) } : {}),
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });
  } catch {
    return null;
  }
}

export function setSession(response: NextResponse, session: TokenResponse): void {
  const secure = process.env.NODE_ENV === "production";
  const maxAge = Math.max(1, Math.min(3600, Math.floor(Number(session.expires_in) || 3600)));
  response.cookies.set(COOKIE_ACCESS, session.access_token, {
    httpOnly: true, secure, sameSite: "lax", path: "/", maxAge,
  });
  response.cookies.set(COOKIE_REFRESH, session.refresh_token, {
    httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30,
  });
}

export function clearSession(response: NextResponse): void {
  response.cookies.set(COOKIE_ACCESS, "", { path: "/", maxAge: 0 });
  response.cookies.set(COOKIE_REFRESH, "", { path: "/", maxAge: 0 });
}

async function validUser(accessToken: string): Promise<AuthUser | null> {
  const result = await authCall("/user", undefined, accessToken);
  if (!result?.ok) return null;
  try {
    const data: unknown = await result.json();
    const user = data as AuthUser;
    return typeof user?.id === "string" && /^[0-9a-f-]{36}$/i.test(user.id) ? user : null;
  } catch { return null; }
}

export async function verifiedSession(request: NextRequest): Promise<VerifiedSession | null> {
  const token = request.cookies.get(COOKIE_ACCESS)?.value;
  if (token) {
    const user = await validUser(token);
    if (user) return { user, accessToken: token };
  }
  const refresh = request.cookies.get(COOKIE_REFRESH)?.value;
  if (!refresh) return null;
  const refreshed = await authCall("/token?grant_type=refresh_token", { refresh_token: refresh });
  if (!refreshed?.ok) return null;
  try {
    const tokens: TokenResponse = await refreshed.json();
    if (!tokens.access_token || !tokens.refresh_token) return null;
    const user = await validUser(tokens.access_token);
    if (!user) return null;
    return { user, accessToken: tokens.access_token, renewed: tokens };
  } catch { return null; }
}

export function json(data: unknown, status = 200): NextResponse {
  return NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
  });
}
