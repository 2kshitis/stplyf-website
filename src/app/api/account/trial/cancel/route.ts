import { NextRequest } from "next/server";
import { json, originAllowed, setSession, subscriptionCall, verifiedSession } from "@/lib/account-server";

export async function POST(request: NextRequest) {
  if (!originAllowed(request)) return json({ error: "Request origin is not allowed." }, 403);
  const session = await verifiedSession(request);
  if (!session || !session.user.email_confirmed_at) {
    return json({ error: "Verified sign-in required." }, 401);
  }
  const result = await subscriptionCall(
    "/rpc/cancel_professional_trial", "POST", session.accessToken,
  );
  if (!result?.ok) return json({ error: "Unable to cancel this trial." }, 503);
  let outcome: { canceled?: boolean; reason?: string };
  try { outcome = await result.json(); }
  catch { return json({ error: "Cancellation result unavailable." }, 502); }
  const response = json({ canceled: outcome.canceled === true, reason: outcome.reason ?? null });
  if (session.renewed) setSession(response, session.renewed);
  return response;
}
