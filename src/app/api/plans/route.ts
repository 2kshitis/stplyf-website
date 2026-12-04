import { PLAN_CATALOG, TRIAL_DAYS, TRIAL_PLAN } from "@/lib/subscriptions";

/**
 * Public, non-authenticated pricing metadata.
 * This route cannot start trials or take payments.
 */
export function GET() {
  return Response.json({
    subscriptionsLive: false,
    trialRegistrationOpen: false,
    paymentCollectionEnabled: false,
    trial: {
      plan: TRIAL_PLAN,
      durationDays: TRIAL_DAYS,
      creditCardRequired: false,
      automaticConversion: false,
      activationRequiresVerifiedAccount: true,
    },
    plans: Object.values(PLAN_CATALOG).map(plan => ({
      id: plan.id,
      name: plan.name,
      monthlyPriceINR: plan.monthlyPriceINR,
      monthlyAiMessages: plan.monthlyAiMessages,
      features: plan.features,
    })),
    notice: "Plans and limits are proposed. Billing and trial registration are not live.",
  }, {
    headers: { "Cache-Control": "no-store" },
  });
}
