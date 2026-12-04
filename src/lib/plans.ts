export type PlanId = "free" | "starter" | "professional" | "business";
export type Plan = {
  id: PlanId;
  name: string;
  priceINR: number;
  messages: number | null;
  audience: string;
  features: string[];
  featured?: boolean;
};

export const PLAN_PREVIEW_STORAGE_KEY = "stplyf-selected-plan-preview-v1";

/**
 * Indicative pricing only. These are proposed commercial offers from the
 * startup roadmap, NOT active subscriptions or billable entitlements.
 */
export const PLANS: readonly Plan[] = [
  {
    id: "free",
    name: "Explorer",
    priceINR: 0,
    messages: null,
    audience: "Explore StpLYF's local browser tools.",
    features: [
      "CSV insights in your browser",
      "Local workflow checklist",
      "Local text-document search",
      "Guided assistant (not live AI)",
    ],
  },
  {
    id: "starter",
    name: "Starter",
    priceINR: 999,
    messages: 500,
    audience: "Proposed plan for small teams.",
    features: [
      "Proposed 500 AI messages/month",
      "Planned AI-powered customer assistance",
      "Planned cloud workspace",
      "Proposed email support",
    ],
  },
  {
    id: "professional",
    name: "Professional",
    priceINR: 2999,
    messages: 2000,
    audience: "Proposed plan for growing businesses.",
    featured: true,
    features: [
      "Proposed 2,000 AI messages/month",
      "Planned business automations",
      "Planned searchable knowledge base",
      "Planned usage reporting",
    ],
  },
  {
    id: "business",
    name: "Business",
    priceINR: 5999,
    messages: 5000,
    audience: "Proposed plan for larger workflows.",
    features: [
      "Proposed 5,000 AI messages/month",
      "Planned multi-user workspaces",
      "Planned advanced integrations",
      "Proposed priority support",
    ],
  },
] as const;

export const money = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

export function isPlanId(value: unknown): value is PlanId {
  return value === "free" || value === "starter" || value === "professional" || value === "business";
}
