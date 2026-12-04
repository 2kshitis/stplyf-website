import "server-only";
import { type NextRequest } from "next/server";
import { entitlementFor, canAccess, type PlanId, type SubscriptionAccount, type SubscriptionStatus } from "@/lib/subscriptions";
import { verifiedSession, type VerifiedSession } from "@/lib/account-server";

type Row = {
  plan: PlanId; status: SubscriptionStatus; trial_used_at: string | null;
  trial_started_at: string | null; trial_ends_at: string | null;
  paid_through: string | null; canceled_at: string | null;
};
type SessionWithCloud = { session: VerifiedSession; hasCloud: boolean };

const statuses = new Set(["none", "trialing", "active", "past_due", "canceled"]);
const plans = new Set(["free", "starter", "professional", "business"]);

function settings() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  try {
    const urlObject = new URL(url);
    if (urlObject.protocol !== "https:" || urlObject.search || urlObject.hash) return null;
    return { base: urlObject.origin, key };
  } catch { return null; }
}

export async function databaseCall(
  path: string, token: string, method: "GET" | "POST" | "PATCH" | "DELETE", payload?: unknown,
): Promise<Response | null> {
  const cfg = settings();
  if (!cfg || !path.startsWith("/") || path.includes("//")) return null;
  try {
    return await fetch(cfg.base + "/rest/v1" + path, {
      method,
      headers: {
        apikey: cfg.key,
        Authorization: "Bearer " + token,
        Accept: "application/json",
        ...(payload !== undefined ? { "Content-Type": "application/json", Prefer: "return=representation" } : {}),
      },
      ...(payload !== undefined ? { body: JSON.stringify(payload) } : {}),
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });
  } catch { return null; }
}

export async function cloudAccess(request: NextRequest): Promise<SessionWithCloud | null> {
  const session = await verifiedSession(request);
  if (!session?.user.email_confirmed_at) return null;
  const response = await databaseCall(
    "/customer_subscriptions?select=plan,status,trial_used_at,trial_started_at,trial_ends_at,paid_through,canceled_at&user_id=eq." + encodeURIComponent(session.user.id),
    session.accessToken, "GET",
  );
  if (!response?.ok) return { session, hasCloud: false };
  try {
    const raw: unknown = await response.json();
    if (!Array.isArray(raw) || raw.length > 1) return { session, hasCloud: false };
    const row = raw[0] as Row | undefined;
    if (row && (!statuses.has(row.status) || !plans.has(row.plan))) return { session, hasCloud: false };
    const account: SubscriptionAccount = {
      accountId: session.user.id,
      status: row?.status ?? "none",
      plan: row?.plan ?? "free",
      trialStartedAt: row?.trial_started_at ?? null,
      trialEndsAt: row?.trial_ends_at ?? null,
      trialUsedAt: row?.trial_used_at ?? null,
      paidThrough: row?.paid_through ?? null,
      canceledAt: row?.canceled_at ?? null,
    };
    return { session, hasCloud: canAccess(entitlementFor(account, new Date().toISOString()), "cloud_workspace") };
  } catch { return { session, hasCloud: false }; }
}
