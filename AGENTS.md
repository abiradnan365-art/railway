# AGENTS.md

## Repository state — read this first

- The repository contains documentation plus an implemented Next.js web application for Steps 1–3 authentication (signup, sign-in, sign-out, persistent sessions, protected routes, and `passenger`/`operator`/`admin` role enforcement) and a temporary dashboard/role-assignment demo (`/dashboard`, `/dashboard/roles`). `api/` remains an empty placeholder. The root and `web/` are separate Git repositories.
- `web/` contains the app, auth routes, components, package manifest, and lockfile. Follow `web/AGENTS.md` for Next.js-specific rules. Do not infer an API stack, entrypoints, or scripts from the `api/` placeholder.
- Verified web commands: `cd web; npm run lint`, `npm run typecheck`, and `npm run build`. No test runner, CI workflow, or API commands exist yet.
- **Steps 1–3 authentication and the temporary dashboard/role-assignment demo are authorized and implemented. The remaining MVP is not authorized.** Do not scaffold the API, create Vercel infrastructure or databases, add payments/email, add the other dashboard modules, or start other features without explicit project-owner approval.

## Source of truth

Start with `docs/PROJECT_CONTEXT.md` for the compact context and known documentation drift. Then use the canonical source:

| Concern | Canonical location |
|---|---|
| Product boundary / MVP | `docs/02-requirements/` |
| Architecture / tech decisions | `docs/03-architecture/`, especially ADRs |
| API contract | `docs/05-api/API_SPECIFICATION.md`, `openapi.yaml` |
| UX / accessibility | `docs/06-ui-ux/` |
| Security / threat model | `docs/07-security/` |
| Delivery plan / tests | `docs/08-planning/` |
| Readiness / engineering rules | `docs/09-engineering/` |

When docs conflict, prefer the later approved technology/architecture documents over earlier discovery text. Do **not** silently resolve contradictions; record them or ask the owner. Known issues are listed in `PROJECT_CONTEXT.md` §12, including the unresolved **whole-run vs segment seat-inventory** conflict.

## Do not violate the MVP boundary

The approved MVP journey flow is: independent, static fictional data, three corridors (Dhaka–Chattogram, Dhaka–Sylhet, Dhaka–Rajshahi), single-train journeys, final review only. Account signup, email/password sign-in, sign-out, sessions, and `passenger`/`operator`/`admin` route enforcement are authorized Steps 1–3 extensions. A temporary dashboard/role-assignment demo is a separately authorized non-MVP exception (ADR-0021). The journey flow itself remains usable without an account.

Never add or imply:

- Real or simulated payment success, payment credentials, booking, reservation, ticket, seat hold, cancellation, or refund.
- Operator functionality or operator dashboards, production management/role-management UI, the other dashboard modules, email verification, password reset, social login, email delivery, Redis, queues, or background jobs. The temporary `/dashboard` and `/dashboard/roles` demo is the only authorized exception and must remain visibly non-production.
- Bangladesh Railway/Rail Sheba calls, live schedules/inventory, or official branding/affiliation.
- Multi-train journeys or seat selection in the MVP.

All schedules, fares, availability, train identities, and station data are fictional demonstration data and must be labelled at point of use. Preserve the exact approved final-review notice in `REQUIREMENTS.md` R-F-009.

Passenger fields and clearing behavior are **not approved**. Do not invent them. Passenger values must never go to the API, URLs, cookies, browser storage, logs, analytics, or shared caches.

## Architecture facts an agent may miss

- Frontend and API are **separate deployables / two Vercel projects**; the API is a modular monolith, not microservices.
- The **API owns** `POST /api/v1/journeys/search` and the bundled fixtures. Do not implement search in Next.js Route Handlers.
- Passenger selection/review state stays in **browser memory only**.
- MongoDB and Better Auth are implemented for Steps 1–3 auth in `web/` using `/api/auth/[...all]`, including persistent sessions and server-side `passenger`/`operator`/`admin` checks. The dashboard reads and writes the Better Auth `user` collection through the shared `MONGODB_DB_NAME` constant (optional `MONGODB_DB`, default `railwayDB`); `/dashboard` is public and `/dashboard/roles` is session-required but not admin-only. Atlas connectivity is configured through `MONGODB_URI`; no cluster is provisioned by the repository. SSLCOMMERZ Hosted Checkout and transactional email remain **future directions only**.
- API framework/runtime, exact versions, package manager, routing/CORS vs proxy, domains/regions, CI, test tools, and release owner are unresolved.
- UI work: `docs/06-ui-ux/DESIGN_SYSTEM.md` governs tokens, accessibility, disclosure, and demo labels. A repo-local design skill exists at `.agents/skills/frontend-design/SKILL.md`; use it only for authorized UI work and let the approved design system and accessibility rules take precedence.

## Before any implementation

The full MVP remains **NOT READY FOR IMPLEMENTATION**; Steps 1–3 authentication and the temporary dashboard/role-assignment demo were separately authorized and implemented. The M0 gate in `docs/08-planning/DEVELOPMENT_ROADMAP.md` must close before the remaining MVP, including:

- passenger field list, validation, and clearing lifecycle;
- train identity strategy, corridor directions/stops, date range, availability behavior;
- Bangla notice and localization rules;
- fixture curator/provenance and station-catalog parity;
- toolchain, repo/routing/CORS, rate/load thresholds, and release ownership;
- administrator-only audited role management, self-escalation/last-admin safeguards, and separate approval for the remaining dashboard modules;
- explicit owner authorization for the remaining MVP.

Do not fill these gaps by assumption or copy real Railway policy.

## Editing rules

- Preserve existing files unless the task explicitly calls for a change.
- Update the canonical document in place; do not create duplicate sources of truth or replace docs with a summary.
- Keep requirement IDs, approved wording, and cross-references intact. If behavior changes, update requirements, OpenAPI, tests, and related docs together.
- Use synthetic data only; never add real passenger data, secrets, credentials, or production endpoints.
- Do not commit generated artifacts or claim checks passed without running them; record when a required environment such as MongoDB is unavailable.
