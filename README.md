# StpLYF

**SIMPLIFY WORK. AMPLIFY LIFE.**

**AI · Automation · Software · Innovation**

[![Website checks](https://github.com/2kshitis/stplyf-website/actions/workflows/ci.yml/badge.svg)](https://github.com/2kshitis/stplyf-website/actions/workflows/ci.yml)
![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Deployment](https://img.shields.io/badge/deployment-Vercel-black?logo=vercel)
![Stage](https://img.shields.io/badge/stage-public%20beta-yellow)

**[Live website](https://stplyf-website.vercel.app)** · **[Try the browser workspace](https://stplyf-website.vercel.app/workspace)** · **[Pricing preview](https://stplyf-website.vercel.app/pricing)**

StpLYF is a web-first AI and business-productivity platform in development. It combines a cinematic company website with a usable local browser workspace and a security-focused foundation for authenticated cloud tasks, AI assistance, and subscription plans.

> **Project status:** The website and local workspace are available. Customer enrollment, free-trial activation, live AI inference and paid subscriptions are **not open to the public**. Backend routes and database policies exist, but production feature flags intentionally disable these services until their external dependencies and end-to-end tests are ready. See [Current functionality](#current-functionality).

## Preview

- **[Homepage](https://stplyf-website.vercel.app)** — immersive design, motion, product and service sections.
- **[Local workspace](https://stplyf-website.vercel.app/workspace)** — CSV analysis, workflows, document keyword search, and a rule-based assistant.
- **[Plans](https://stplyf-website.vercel.app/pricing)** — proposed subscription pricing, no checkout.
- **[Customer account](https://stplyf-website.vercel.app/account)** — account interface; new registrations disabled.
- **[AI Studio](https://stplyf-website.vercel.app/ai-studio)** — UI for a gated AI API; real inference disabled.
- **[Cloud workflows](https://stplyf-website.vercel.app/cloud-workflows)** — authenticated workflow UI; customer signup and trial access not open.

## Current functionality

| Area | Implementation | Availability |
| --- | --- | --- |
| Marketing website | Next.js responsive pages, animations, starfield and neural-sphere experience | Deployed |
| CSV analysis | Browser-side upload, numeric summaries and report export | Usable browser beta |
| Personal workflow checklist | Add, toggle and remove tasks using browser storage | Usable locally; **not synced** |
| Document search | Keyword search within uploaded text files | Browser-only beta; **not semantic/RAG AI** |
| Workspace assistant | Guided responses based on rules | Demo; **not a live LLM** |
| Customer identity | Supabase Auth endpoints, verified-email checks, HttpOnly session cookies | Backend implemented; registration closed |
| Professional trial | One-time, seven-day (168-hour) trial, server-side expiry, early cancellation | Database logic tested; activation closed |
| Cloud tasks | Tenant-isolated task CRUD, access checked by PostgreSQL RLS | Backend implemented; enrollment closed |
| AI chat | Server-side OpenAI Responses API integration | Implemented but **disabled**; requires approved model/API budget |
| AI quotas | Atomic monthly request allowances and one-time failure refunds | Database logic tested; no public AI usage |
| Recurring payments | Payment authorization, provider webhooks, invoices, cancellations and renewals | **Not implemented** |
| Automated business actions | Connected third-party action execution | **Not implemented** |
| Contact and marketing assistant | Visual/demo experience | Do not assume a message was delivered or live AI was called |

**Device note:** Anyone can open the public website from another phone or laptop. The free workspace's browser-local tasks and uploaded files do not follow users between devices. The separate cloud-workflow backend is designed for account-based synchronization, but public enrollment is not yet enabled.

## Proposed subscription plans

These are **product specifications, not purchasable subscriptions**. Limits are defined per **month**, not per day.

| Plan | Proposed price | AI requests / month |
| --- | ---: | ---: |
| Free | ₹0 | 0 |
| Starter | ₹999 / month | 500 |
| Professional | ₹2,999 / month | 2,000 |
| Business | ₹5,999 / month | 5,000 |

The planned **Professional trial** lasts seven consecutive days, can be activated only once per verified account, and does **not** automatically convert into a paid subscription. After trial expiry or early cancellation, paid/trial entitlements cease unless a separate authorized paid subscription exists.

Plan limits and feature definitions live in `src/lib/subscriptions.ts`. The database enforces request allowances transactionally. The AI route uses a reservation/refund mechanism for detectable provider failures, but interrupted requests may still require operational reconciliation. **500 AI messages daily is not an implemented limit.** Pricing and feature availability may change before launch.

## Technology

| Layer | Technology |
| --- | --- |
| Application | Next.js 16 App Router, React 19, TypeScript |
| Styling | Tailwind CSS 4, CSS modules |
| Motion / 3D | Three.js, React Three Fiber, Drei, Framer Motion, GSAP |
| Icons | Lucide React |
| Auth and database | Supabase Auth, PostgreSQL, row-level security |
| AI integration | OpenAI Responses API (server-side, feature-gated) |
| Hosting | Vercel |
| CI | GitHub Actions |

## Run locally

**Prerequisites:** Node.js 24 and npm. A working database is not needed to view the homepage or use the browser-local tools.

```bash
git clone https://github.com/2kshitis/stplyf-website.git
cd stplyf-website
npm ci
npm run dev
```

Open **http://localhost:3000**.

Useful scripts:

```bash
npm run dev    # Development server
npm run lint   # ESLint
npm run test   # Subscription policy unit tests
npm run build  # Production build / TypeScript verification
npm run start  # Serve a completed production build
```

The browser-only beta is intentionally usable without cloud credentials. Account, trial and AI features require a correctly configured backend and remain closed until enabled explicitly.

## Environment configuration

Set variables in your own local environment or Vercel project settings. **Do not commit .env files, secret keys, passwords, or customer data.** A Supabase publishable key is not a service-role key.

| Variable | Purpose |
| --- | --- |
| `SUPABASE_URL` | HTTPS URL of your Supabase project |
| `SUPABASE_ANON_KEY` | Supabase publishable (or legacy anon) key used by server-side Auth/Data API routes |
| `STPLYF_REGISTRATION_ENABLED` | Must be exactly `true` to open registration; default closed |
| `STPLYF_TRIAL_ENABLED` | Must be exactly `true` to open new trial activations; default closed |
| `STPLYF_AI_ENABLED` | Must be exactly `true` to enable live AI requests; default closed |
| `OPENAI_API_KEY` | Server-only AI provider credential; not currently provisioned |
| `OPENAI_MODEL` | Explicit approved model identifier; not currently provisioned |

These feature flags do **not** replace provider-side email verification, spam controls, usage budgeting or legal/commercial setup. Avoid using a Supabase service-role key in the browser. See [Account and trial setup](docs/account-and-trial-setup.md) for the deployment checklist and limitations.

## Repository layout

```text
src/
  app/
    page.tsx                         # Website homepage
    workspace/                       # Local browser productivity beta
    pricing/                         # Proposed pricing, no checkout
    account/                         # Customer account page
    ai-studio/                       # AI chat interface
    cloud-workflows/                 # Account-scoped workflow interface
    api/
      plans/                         # Public, read-only plan metadata
      account/                       # Signup, login, session, trial, cancellation
      ai/chat/                       # Gated AI provider route
      workflows/                     # Account-scoped cloud task endpoints
  lib/
    account-server.ts                # Auth, sessions and request validation
    cloud-data.ts                    # Supabase data and entitlement checks
    subscriptions.ts                 # Plan and trial business rules
    subscriptions.test.mjs           # Subscription unit tests
  components/                        # Website visuals and interaction
supabase/
  migrations/                        # Subscription, quota and workflow schema
  tests/                             # Rollback-only synthetic database smoke tests
docs/
  account-and-trial-setup.md         # Backend setup / launch prerequisites
.github/workflows/
  ci.yml                             # Install, lint, test, build and security audit
AGENTS.md                            # Repository development guidance
```

## Backend and security model

- Supabase Auth handles user identities; the API validates current sessions and email confirmation.
- Session tokens use secure, HTTP-only cookies in production. Mutating routes validate request origin.
- PostgreSQL row-level security restricts each customer's rows to their authenticated identity.
- Subscription eligibility is checked at the database layer for cloud workflows, not only in the API.
- The Professional trial is single-use and transactionally activated; cancellation retains trial history.
- AI quota updates are atomic to reduce concurrent-request limit bypasses; detected provider failures can be refunded once.
- The AI provider key remains server-side. The route does not intentionally persist conversations in an application conversation table.
- Sensitive features **fail closed** when providers, credentials or enablement flags are missing.

**Limitations:** This is not a completed security audit or proof of real-device onboarding. Identity/email-deliverability checks, abuse and rate limits, quota reconciliation, multi-device testing, monitoring, backup/recovery and privacy review are necessary before public accounts can be opened.

## Database setup and verification

Database migrations under `supabase/migrations/` are designed for the dedicated StpLYF Supabase project. **Do not blindly rerun them against an unrelated or populated database.** Review and apply schema changes as privileged migrations, then check RLS, grants and service readiness. Existing deployment environments are managed in Supabase and Vercel; live database records and credentials are **not** stored in Git.

Rollback-only SQL checks are available in `supabase/tests/subscription_backend_smoke.sql`. They cover trial reuse, atomic quota accounting/refunds and isolation between synthetic accounts. They are **database tests**, not email-delivery, payment or cross-browser end-to-end tests.

## Deployment and CI

This repository is deployed on Vercel at **https://stplyf-website.vercel.app**.

The GitHub Actions workflow (`.github/workflows/ci.yml`) runs:

1. `npm ci`
2. `npm run lint`
3. `npm run test`
4. `npm run build`
5. `npm audit --audit-level=high`

A green workflow validates these checks; it does **not** mean every subscription product feature is operational. Deployment and secret configuration must be handled separately through the hosting account. If automatic Git deployment is not configured, a reviewed commit must be explicitly deployed.

## Roadmap

- [x] Responsive marketing website and cinematic visual experience
- [x] Browser-local CSV analytics, tasks and text search beta
- [x] Subscription policy and one-time trial database rules
- [x] Server-side authenticated cloud task and AI API foundations
- [x] Monthly quota reservation and failure-refund logic
- [ ] Production-grade email delivery, public signup and abuse prevention
- [ ] Live AI provider activation with approved budget, monitoring and real-user testing
- [ ] End-to-end cross-device testing for accounts and cloud workflows
- [ ] Consent-based payment checkout, verified webhooks, invoicing and customer billing portal
- [ ] Connected business automation execution and production AI/document search
- [ ] Comprehensive security, accessibility, privacy and mobile-device release review

## Contributing

For significant changes, work in a feature branch and open a pull request against `main`. Read [AGENTS.md](AGENTS.md), preserve existing visual features, keep secrets out of commits, and run `npm run lint`, `npm run test` and `npm run build` before requesting review. Do not claim a demo endpoint is production-ready without verification.

## Ownership

StpLYF is an independently developed project. **SIMPLIFY WORK. AMPLIFY LIFE.**

No open-source license has been declared in this repository; public visibility does not grant permission to redistribute the source under an open-source license.
