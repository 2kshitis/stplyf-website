import { authConfigured, json, registrationOpen, trialOpen } from "@/lib/account-server";

export function GET() {
  return json({
    authConfigured: authConfigured(),
    registrationOpen: registrationOpen(),
    trialOpen: trialOpen(),
    paymentsEnabled: false,
    registrationNotice: "Account registration requires a configured identity provider and database.",
  });
}
