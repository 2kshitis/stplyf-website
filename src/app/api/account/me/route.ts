import { NextRequest } from "next/server";
import { authConfigured, json, setSession, subscriptionCall, verifiedSession } from "@/lib/account-server";
import { entitlementFor, type PlanId, type SubscriptionAccount, type SubscriptionStatus } from "@/lib/subscriptions";

const validPlans = new Set<PlanId>(["free", "starter", "professional", "business"]);
const validStatuses = new Set<SubscriptionStatus>(["none", "trialing", "active", "past_due", "canceled"]);

type DbSubscription = {
  plan: PlanId; status: SubscriptionStatus;
  trial_used_at: string | null;
  trial_started_at: string | null;
  trial_ends_at: string | null;
  paid_through: string | null;
  canceled_at: string | null;
};

export async function GET(request: NextRequest) {
  if (!authConfigured()) return json({ configured: false, authenticated: false }, 503);
  const session = await verifiedSession(request);
  if (!session) return json({ configured: true, authenticated: false }, 401);
  const source = await subscriptionCall(
    "/customer_subscriptions?select=plan,status,trial_used_at,trial_started_at,trial_ends_at,paid_through,canceled_at&user_id=eq." +
      encodeURIComponent(session.user.id), "GET", session.accessToken);
  if (!source?.ok) return json({ error: "Unable to retrieve account subscription." }, 503);
  let records: DbSubscription[];
  try {
    const raw: unknown = await source.json();
    if (!Array.isArray(raw) || raw.length > 1) throw new Error("Invalid data");
    records = raw as DbSubscription[];
  } catch { return json({ error: "Subscription record is unavailable." }, 502); }
  const record = records[0];
  if (record && (!validPlans.has(record.plan) || !validStatuses.has(record.status))) {
    return json({ error: "Subscription record contains an invalid state." }, 502);
  }
  const account: SubscriptionAccount = {
    accountId: session.user.id,
    plan: record?.plan ?? "free",
    status: record?.status ?? "none",
    trialStartedAt: record?.trial_started_at ?? null,
    trialEndsAt: record?.trial_ends_at ?? null,
    trialUsedAt: record?.trial_used_at ?? null,
    paidThrough: record?.paid_through ?? null,
    canceledAt: record?.canceled_at ?? null,
  };
  const entitlement = entitlementFor(account, new Date().toISOString());
  const periodStart = new Date().toISOString().slice(0, 7) + "-01";
  const usageResult = await subscriptionCall(
    "/ai_monthly_usage?select=used_count&period_start=eq." + periodStart +
      "&user_id=eq." + encodeURIComponent(session.user.id),
    "GET", session.accessToken,
  );
  if (!usageResult?.ok) return json({ error: "Unable to retrieve current AI usage." }, 503);
  let usedCount: number;
  try {
    const usageRaw: unknown = await usageResult.json();
    if (!Array.isArray(usageRaw) || usageRaw.length > 1) throw new Error("Unexpected usage");
    const raw = usageRaw[0]?.used_count ?? 0;
    if (!Number.isSafeInteger(raw) || raw < 0) throw new Error("Unexpected usage");
    usedCount = raw;
  } catch {
    return json({ error: "AI usage data is unavailable." }, 502);
  }
  const aiUsage = {
    periodStart,
    used: usedCount,
    limit: entitlement.monthlyAiMessages,
    remaining: Math.max(0, entitlement.monthlyAiMessages - usedCount),
  };
  const response = json({
    configured: true,
    authenticated: true,
    user: { id: session.user.id, email: session.user.email },
    subscription: { ...account, accountId: undefined },
    entitlement,
    aiUsage,
    paymentsEnabled: false,
  });
  if (session.renewed) setSession(response, session.renewed);
  return response;
}
