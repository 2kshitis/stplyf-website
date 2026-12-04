import assert from "node:assert/strict";
import test from "node:test";
import { beginTrial, canAccess, entitlementFor, messageAllowance, PLAN_CATALOG, TRIAL_DURATION_MS, trialEligible, trialEndFrom } from "./subscriptions.ts";

const account = {
  accountId: "test-account",
  plan: "free",
  status: "none",
  trialStartedAt: null,
  trialEndsAt: null,
  trialUsedAt: null,
  paidThrough: null,
  canceledAt: null,
};

test("professional trial lasts exactly 168 hours, including at the expiry boundary", () => {
  const start = "2026-12-04T12:30:00.000Z";
  const active = beginTrial(account, start);
  assert.equal(active.plan, "professional");
  assert.equal(active.status, "trialing");
  assert.equal(active.trialEndsAt, "2026-12-11T12:30:00.000Z");
  assert.equal(new Date(active.trialEndsAt).getTime() - new Date(active.trialStartedAt).getTime(), TRIAL_DURATION_MS);
  assert.equal(entitlementFor(active, "2026-12-11T12:29:59.999Z").access, "trial");
  const after = entitlementFor(active, active.trialEndsAt);
  assert.equal(after.plan, "free");
  assert.equal(after.access, "free");
  assert.equal(after.monthlyAiMessages, 0);
});

test("trial activation is one-time and requires an eligible verified account record", () => {
  assert.equal(trialEligible(account), true);
  const started = beginTrial(account, "2026-12-04T00:00:00Z");
  assert.equal(trialEligible(started), false);
  assert.throws(() => beginTrial(started, "2026-12-12T00:00:00Z"), /not eligible/);
  assert.equal(trialEligible({ ...account, accountId: "" }), false);
  assert.equal(trialEligible({ ...account, trialUsedAt: "2026-01-01T00:00:00Z" }), false);
  assert.equal(trialEligible({ ...account, status: "canceled" }), false);
});

test("no automatic paid conversion; expired trial only has free access", () => {
  const active = beginTrial(account, "2026-12-04T00:00:00Z");
  assert.deepEqual(entitlementFor(active, "2026-12-12T00:00:00Z").features, PLAN_CATALOG.free.features);
  assert.equal(entitlementFor({ ...active, status: "past_due" }, "2026-12-05T00:00:00Z").access, "free");
  assert.equal(entitlementFor({ ...active, status: "canceled" }, "2026-12-05T00:00:00Z").access, "free");
});

test("paid entitlements require a confirmed active period", () => {
  const paid = { ...account, status: "active", plan: "business", paidThrough: "2027-01-01T00:00:00Z" };
  assert.equal(entitlementFor(paid, "2026-12-31T23:59:59Z").access, "paid");
  assert.equal(entitlementFor(paid, "2027-01-01T00:00:00Z").access, "free");
  assert.equal(entitlementFor({ ...paid, paidThrough: null }, "2026-12-05T00:00:00Z").access, "free");
});

test("features and usage allowances are enforced by plan", () => {
  const trial = entitlementFor(beginTrial(account, "2026-12-04T00:00:00Z"), "2026-12-05T00:00:00Z");
  assert.equal(canAccess(trial, "document_ai"), true);
  assert.equal(canAccess(entitlementFor(account, "2026-12-05T00:00:00Z"), "document_ai"), false);
  assert.equal(messageAllowance(trial, 1999), 1);
  assert.equal(messageAllowance(trial, 2000), 0);
  assert.equal(messageAllowance(trial, 2001), 0);
  assert.throws(() => messageAllowance(trial, -1), /Invalid usage/);
});

test("invalid timestamps cannot activate or extend a subscription", () => {
  assert.throws(() => trialEndFrom("invalid"), /Invalid trial start/);
  assert.throws(() => beginTrial(account, "bad-date"), /Invalid trial activation/);
  assert.throws(() => entitlementFor(account, "bad-date"), /Invalid evaluation/);
});
