import { NextRequest } from "next/server";
import { authCall, authConfigured, json, originAllowed, safeBody, setSession, type TokenResponse } from "@/lib/account-server";

export async function POST(request: NextRequest) {
  if (!originAllowed(request)) return json({ error: "Request origin is not allowed." }, 403);
  if (!authConfigured()) return json({ error: "Account sign-in is not configured yet." }, 503);
  const input = await safeBody(request);
  if (!input) return json({ error: "Enter a valid email and password." }, 400);
  const result = await authCall("/token?grant_type=password", input);
  if (!result) return json({ error: "Sign-in service is unavailable." }, 503);
  if (result.status === 429) return json({ error: "Too many attempts. Please try later." }, 429);
  if (!result.ok) return json({ error: "Email or password is incorrect, or the account is unverified." }, 401);
  let tokens: TokenResponse;
  try { tokens = await result.json(); } catch { return json({ error: "Sign-in failed." }, 502); }
  if (!tokens.access_token || !tokens.refresh_token || !tokens.user?.id ||
      !tokens.user.email_confirmed_at) {
    return json({ error: "Verify your email before signing in." }, 403);
  }
  const response = json({ ok: true, email: tokens.user.email });
  setSession(response, tokens);
  return response;
}
