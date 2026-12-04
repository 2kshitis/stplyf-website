# StpLYF Development Guidelines

## Project
StpLYF — Simplify Work. Amplify Life.
Artificial Intelligence, Automation, Software and Innovation. Web-first company website and planned browser-based products. Android and Play Store are outside the current scope.

## Technology
- Next.js App Router, TypeScript, Tailwind CSS and CSS modules.
- Three.js, React Three Fiber, Drei, Framer Motion and Lucide React.
- Use the existing package manager and lockfile; inspect package.json before changing dependencies.

## Design
- Obsidian black (#080909), neon lime (#b5f542), off-white typography.
- Preserve the cinematic introduction, interactive starfield, neural sphere, product showcases, AI workflow, assistant demo and contact experience where present.
- Starfield preference: 1,000 desktop stars, 240px swarm radius, orbit speed 0.0005, idle movement 75. Adapt mobile density to performance.
- Maintain responsive layouts, glassmorphism and accessible contrast. Respect reduced-motion preferences and provide meaningful static or lightweight graphics fallbacks.

## Engineering rules
- Inspect existing files before editing; do not assume planned features are implemented.
- Make focused changes and preserve working functionality. Avoid unnecessary dependencies or unrelated rewrites.
- Keep server/client boundaries and hydration stable; clean up listeners, timers and graphics resources.
- Test desktop and mobile widths, touch input, keyboard navigation and WebGL failure paths where possible.
- Run available lint, type checks and production build checks; report actual results and untested areas.
- Never commit credentials, API keys, private data, environment files or generated dependency/build directories. Use placeholder-only environment examples.
- Clearly label simulated AI and contact experiences. Do not claim requests were delivered or AI is live unless implemented and verified. Use server-side validation, consent, spam protection and minimal data collection for real forms.
- Use feature branches and pull requests for substantive changes. Summarize changes, tests and limitations; avoid destructive Git operations or changing repository visibility without approval.
- Keep source code and README in GitHub; use the shared Notion workspace for durable roadmap and business decisions when available.

## Current priorities
1. Import and verify the existing website source code.
2. Fix mobile visual rendering while preserving desktop design.
3. Optimize graphics performance and accessibility.
4. Integrate a secure contact backend.
5. Improve SEO and prepare production deployment.

## Definition of done
Relevant checks pass or failures are documented; changed behavior is verified where possible; no secrets are introduced; existing functionality is preserved; review notes describe remaining risks. Never claim tests or deployment succeeded unless verified.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
