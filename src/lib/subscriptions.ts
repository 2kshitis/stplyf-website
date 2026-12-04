/**
 * Subscription policy for StpLYF.
 *
 * Pure server-side domain rules. A trusted authenticated account record and a
 * durable database are REQUIRED before these functions can grant real access.
 * No trial can be activated via the public pricing API.
 */
export const TRIAL_DAYS = 7;
export const TRIAL_PLAN = "professional" as const;
export const TRIAL_DURATION_MS = TRIAL_DAYS * 24 * 60 * 60 * 1000;

export const PLAN_CATALOG = {
  free: { id: "free", name: "Free", monthlyPriceINR: 0, monthlyAiMessages: 0, features: ["local_workspace"] },
  starter: { id: "starter", name: "Starter", monthlyPriceINR: 999, monthlyAiMessages: 500, features: ["local_workspace", "cloud_workspace", "basic_automation"] },
  professional: { id: "professional", name: "Professional", monthlyPriceINR: 2999, monthlyAiMessages: 2000, features: ["local_workspace", "cloud_workspace", "basic_automation", "advanced_analytics", "document_ai", "advanced_workflows"] },
  business: { id: "business", name: "Business", monthlyPriceINR: 5999, monthlyAiMessages: 5000, features: ["local_workspace", "cloud_workspace", "basic_automation", "advanced_analytics", "document_ai", "advanced_workflows", "team_workspace"] },
} as const;

export type PlanId = keyof typeof PLAN_CATALOG;
export type SubscriptionStatus = "none" | "trialing" | "active" | "past_due" | "canceled";
export type SubscriptionAccount = {
  accountId: string;
  status: SubscriptionStatus;
  plan: PlanId;
  trialStartedAt: string | null;
  trialEndsAt: string | null;
  trialUsedAt: string | null;
  paidThrough: string | null;
  canceledAt: string | null;
};
export type Entitlement = {
  plan: PlanId;
  access: "free" | "trial" | "paid";
  expiresAt: string | null;
  monthlyAiMessages: number;
  features: readonly string[];
};

function parseInstant(value: string | null): number | null {
  if (!value) return null;
  const instant = Date.parse(value);
  return Number.isFinite(instant) ? instant : null;
}

/** Dates are UTC instants; the trial is exactly 168 elapsed hours. */
export function trialEndFrom(start: string): string {
  const instant = parseInstant(start);
  if (instant === null) throw new Error("Invalid trial start date");
  return new Date(instant + TRIAL_DURATION_MS).toISOString();
}

/** Only apply after server-side identity, one-trial-per-account and DB transaction checks. */
export function trialEligible(account: SubscriptionAccount): boolean {
  return Boolean(account.accountId.trim()) &&
    account.trialUsedAt === null &&
    account.trialStartedAt === null &&
    account.trialEndsAt === null &&
    account.status === "none";
}

/**
 * Suggested next state. Caller MUST store it in an atomic conditional update,
 * otherwise simultaneous requests could incorrectly start multiple trials.
 */
export function beginTrial(account: SubscriptionAccount, now: string): SubscriptionAccount {
  if (!trialEligible(account)) throw new Error("Account is not eligible for another trial");
  const timestamp = parseInstant(now);
  if (timestamp === null) throw new Error("Invalid trial activation date");
  const startedAt = new Date(timestamp).toISOString();
  return {
    ...account,
    plan: TRIAL_PLAN,
    status: "trialing",
    trialStartedAt: startedAt,
    trialEndsAt: trialEndFrom(startedAt),
    trialUsedAt: startedAt,
    paidThrough: null,
    canceledAt: null,
  };
}

/**
 * Access is denied when a trial expires or paid access is not confirmed.
 * Never infer payment success from a client request; verify provider webhooks.
 */
export function entitlementFor(account: SubscriptionAccount, now: string): Entitlement {
  const time = parseInstant(now);
  if (time === null) throw new Error("Invalid evaluation date");
  let plan: PlanId = "free";
  let access: Entitlement["access"] = "free";
  let expiresAt: string | null = null;
  if (account.status === "trialing" &&
      account.plan === TRIAL_PLAN &&
      account.trialUsedAt !== null &&
      parseInstant(account.trialEndsAt) !== null &&
      time < (parseInstant(account.trialEndsAt) as number)) {
    plan = TRIAL_PLAN;
    access = "trial";
    expiresAt = account.trialEndsAt;
  } else if (account.status === "active" &&
      account.plan !== "free" &&
      parseInstant(account.paidThrough) !== null &&
      time < (parseInstant(account.paidThrough) as number)) {
    plan = account.plan;
    access = "paid";
    expiresAt = account.paidThrough;
  }
  const selected = PLAN_CATALOG[plan];
  return { plan, access, expiresAt, monthlyAiMessages: selected.monthlyAiMessages, features: selected.features };
}

export function canAccess(entitlement: Entitlement, feature: string): boolean {
  return entitlement.features.includes(feature);
}

export function messageAllowance(entitlement: Entitlement, usedThisPeriod: number): number {
  if (!Number.isSafeInteger(usedThisPeriod) || usedThisPeriod < 0) throw new Error("Invalid usage count");
  return Math.max(0, entitlement.monthlyAiMessages - usedThisPeriod);
}
