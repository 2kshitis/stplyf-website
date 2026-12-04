# StpLYF account and Professional-trial setup

This branch adds an identity-provider integration **behind disabled flags**.
Do not enable signup or trial activation until the steps below are complete.
No payment methods, invoice systems, or automatic billing are implemented.

## Architecture

- Supabase Auth handles passwords, email verification, tokens and rate limits.
- Next.js server routes handle credential exchange with HttpOnly, SameSite=Lax session cookies; refresh tokens never appear in API JSON.
- Supabase Postgres stores one row per user and enforces per-user reads using row-level security (RLS).
- The `start_professional_trial()` database RPC atomically activates exactly one verified-email Professional trial per account and records the start and end time.
- The site computes plan entitlements server-side. After 168 hours the trial falls back to Free; no automatic paid conversion.
- All account and trial mutation endpoints reject cross-site requests using Origin and Fetch Metadata checks.

## Required setup

1. Provision a dedicated Supabase project for this app after reviewing costs and data handling.
2. Enable email-based authentication and **require email confirmation**; configure a verified email delivery provider and appropriate authentication rate limits/CAPTCHA for public signup.
3. Configure Supabase Auth Site URL and redirect allowlist for the actual HTTPS StpLYF deployment. Use HTTPS on production.
4. Review and run `supabase/migrations/20261204_customer_trials.sql` as a privileged database migration. Confirm RLS and RPC grants; don't run database migrations from a public web request.
5. Configure these *server-side* Vercel environment variables for the specific project, using the Vercel dashboard (never commit values):

| Variable | Purpose |
| --- | --- |
| `SUPABASE_URL` | Supabase HTTPS project URL |
| `SUPABASE_ANON_KEY` | Supabase publishable/anon API key |
| `STPLYF_REGISTRATION_ENABLED` | Set to `true` **only after** verification/rate-limiting checks |
| `STPLYF_TRIAL_ENABLED` | Set to `true` **only after** migration, authorization, abuse and email-verification tests |

Do not add a Supabase service-role/secret key to client code. This implementation does not need one; it uses each user's verified bearer token for RLS queries and RPC calls.

6. Deploy a preview first and test signup, email verification, login, logout, refresh, unauthorized API access, cross-site request rejection, trial activation, duplicate attempts, concurrent attempts, expiry and RLS isolation with **synthetic users**. Validate rate limiting in the identity provider.
7. Confirm privacy disclosures and retention policies before asking customers to register. Enable flags only after reviewed launch approval.

## Routes

- `GET /api/account/status`: public, non-secret readiness indicators.
- `POST /api/account/signup`: gated signup; **never returns a session**.
- `POST /api/account/login`: email/password login, requires verified email; sets HttpOnly cookies.
- `POST /api/account/logout`: clears account cookies.
- `GET /api/account/me`: verifies token with the identity provider and retrieves the authenticated user's RLS-protected subscription record; refreshes expired access tokens.
- `POST /api/account/trial`: gated, verified-account request; activates via the atomic database RPC.
- `GET /api/plans`: public plan metadata; still reports billing and trial registration unavailable until the real enrollment workflow is verified.

## Safety and scope limits

- Without the required environment variables, **registration/login/trial activation are unavailable**; no local credential database or fallback is used.
- There is no billing provider connected. Subscriptions cannot renew or charge customers.
- Identity verification and one-account-per-email do not guarantee one-per-person; address account abuse before public trials.
- Cloud document storage, business automation execution, live AI, advanced analytics and paid entitlements are not yet supplied by this backend. Do not market them as available.
- Logout currently clears local cookies; use provider-wide revocation for full multi-device logout when needed.
- Session cookies depend on HTTPS, secure hosting and standard browser cookie protections. Complete threat modelling and privacy review prior to opening customer signup.

## Backend extension: cloud workflows and AI requests

The backend adds `GET/POST /api/workflows`, `PATCH/DELETE /api/workflows/:id` and `GET/POST /api/ai/chat`. Database migrations:

- `supabase/migrations/20261204_ai_message_quota.sql` — atomic monthly request allowance protected by a verified user, one-trial plan and RLS. Usage reserves a monthly request **before** contacting the provider. Success finalizes the reservation; detectable provider failures trigger a one-time database refund. A crash, network interruption or failed refund may leave a reservation counted, so refund reconciliation is still needed before public launch.
- `supabase/migrations/20261204_cloud_workflows.sql` — account-owned workflow tasks with RLS and constrained access. The task API requires an active Starter, Professional, Business or Professional-trial entitlement. Local workflows remain available without an account.

The AI endpoint uses the OpenAI Responses API with `store: false`, a fixed provider URL and a bounded request/response size. Only the message submitted by the customer is sent. No API keys are included in Git or exposed to the browser. The current plan catalog defines **monthly**, not daily, AI allowances: Starter 500, Professional 2,000, Business 5,000; Free 0. The proposed 7-day Professional trial uses the Professional monthly allocation shared with the billing-period calendar month (not a separate automatic daily allocation). Plan pricing is only illustrative until payment integration and cost validation are completed.

Environment variables needed for live AI:

| Variable | Purpose |
| --- | --- |
| `OPENAI_API_KEY` | Server-only provider API key; never set `NEXT_PUBLIC_` |
| `OPENAI_MODEL` | Explicit approved model ID; no implicit model fallback |
| `STPLYF_AI_ENABLED` | Exactly `true` to enable the endpoint; leave unset/false until an approved API budget and security tests |

Cloud tasks and AI require real verified customer sign-in and activated plans; both fail closed before that. Before launch, implement provider billing limits, misuse protections, monitoring, a fair retry/refund policy for failed AI calls, better token-cost metering, and load/security tests (including concurrent quota attempts and cross-account RLS). Using `/api/ai/chat` is not evidence of a deployed paid AI product unless the upstream provider is configured and verified with synthetic accounts.

## Verified database QA and safe rollout

The SQL migrations have been applied to Supabase project `ewyaqbvnnlruvrygscub` and reviewed using security advisors. We ran rollback-only tests with synthetic users to verify:

- Seven-day trial activates once and cannot be restarted after the first use.
- Early trial cancellation immediately revokes entitlement, preserves trial history, and prevents restarting.
- Monthly quota consumption returns a single server-only reservation ID.
- A detected provider failure can release the counted request once; replayed refunds do nothing.
- A subscriber can read and write their private cloud workflow.
- A different account cannot read another subscriber's tasks.
- Free users cannot bypass plan limits via the direct database API because PostgreSQL RLS also verifies entitlement.

The rollback-only tests reported **zero remaining synthetic users or test records**. Store no customer credentials in test code.

### Unfinished release dependencies

- **Email deliverability:** Supabase built-in SMTP is development-only and may be limited to project-team recipient addresses. Configure and verify a production SMTP or Auth Send Email hook, actual domain, email confirmations and sender reputation before enabling public signup. Leave `STPLYF_REGISTRATION_ENABLED=false` until then.
- **Payments:** Razorpay or another approved payment provider must be onboarded by an eligible account holder and properly verified before recurring billing can be implemented. Do not collect money through manual UPI transfers or present subscriptions as live. A trial never automatically becomes paid.
- **Live AI:** Requires server-only `OPENAI_API_KEY`, a selected provider model and explicit billing/spend approval. Leave `STPLYF_AI_ENABLED=false`. Request reservations are refunded on detected failure; unexpected process crashes may require manual reconciliation.
- **Trial activation:** Keep `STPLYF_TRIAL_ENABLED=false` until a real end-to-end verified signup and expiry test succeeds.
- **Cross-device QA:** Test actual Android/iOS browsers with separately signed-in accounts and verify that browser-local data is not represented as automatically synchronized.
- **Operating controls:** Review privacy/terms, rate limits, plan feature accuracy, audit logs and support workflows before public enrollment.

No live customer accounts, paid subscriptions or provider chat messages have been created by these development steps.
