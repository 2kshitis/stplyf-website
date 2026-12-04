import { NextRequest } from "next/server";
import { json, originAllowed, setSession, subscriptionCall, trialOpen, verifiedSession } from "@/lib/account-server";

export async function POST(request: NextRequest) {
  if (!originAllowed(request)) return json({ error: "Request origin is not allowed." }, 403);
  if (!trialOpen()) return json({ error: "The seven-day Professional trial is not open yet." }, 503);
  const session = await verifiedSession(request);
  if (!session || !session.user.email_confirmed_at) {
    return json({ error: "Please sign in with a verified account." }, 401);
  }
  const result = await subscriptionCall("/rpc/start_professional_trial", "POST", session.accessToken);
  if (!result) return json({ error: "Unable to activate the trial right now." }, 503);
  if (!result.ok) {
    if (result.status === 409 || result.status === 400) {
      return json({ error: "This account is not eligible for a new free trial." }, 409);
    }
    return json({ error: "Trial activation was not completed." }, result.status === 401 ? 401 : 503);
  }
  let trial: unknown;
  try { trial = await result.json(); }
  catch { return json({ error: "Trial activation response was unavailable." }, 502); }
  const response = json({ ok: true, trial });
  if (session.renewed) setSession(response, session.renewed);
  return response;
}
