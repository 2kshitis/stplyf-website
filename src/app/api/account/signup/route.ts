import { NextRequest } from "next/server";
import { authCall, json, originAllowed, registrationOpen, safeBody } from "@/lib/account-server";

export async function POST(request: NextRequest) {
  if (!originAllowed(request)) return json({ error: "Request origin is not allowed." }, 403);
  if (!registrationOpen()) return json({ error: "Account registration is not open yet." }, 503);
  const input = await safeBody(request);
  if (!input) return json({ error: "Enter a valid email and password of at least 12 characters." }, 400);
  const result = await authCall("/signup", input);
  if (!result) return json({ error: "Registration service is temporarily unavailable." }, 503);
  if (!result.ok && result.status === 429) return json({ error: "Too many attempts. Please try again later." }, 429);
  if (!result.ok) return json({ error: "Unable to complete registration. Check your details or contact support." }, 400);
  // Email verification must be enabled in the identity provider. No session is
  // issued by this endpoint, even if the provider returns signup tokens.
  return json({ message: "If the address is eligible, check your inbox for a verification email. Then sign in." });
}
