# AGENTS.md

## Repository state — read this first

- This is a **documentation-only, pre-implementation repository**. There is no application code, package manifest, lockfile, build/test/lint config, CI workflow, or Git repository.
- `api/`, `web/`, and `.opencode/` are empty placeholders. Do not infer stack, entrypoints, or scripts from their names.
- There are **no verified developer commands**. Do not invent or claim `build`, `test`, `lint`, `typecheck`, or dev-server commands until they exist.
- **Implementation is not authorized.** Do not scaffold a framework, install dependencies, create Vercel/Atlas infrastructure, initialize Git, or start coding without explicit project-owner approval.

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

The approved MVP is: independent, guest-only, static fictional data, three corridors (Dhaka–Chattogram, Dhaka–Sylhet, Dhaka–Rajshahi), single-train journeys, final review only.

Never add or imply:

- Real or simulated payment success, payment credentials, booking, reservation, ticket, seat hold, cancellation, or refund.
- Database, authentication, accounts, roles, admin/operator UI, email, Redis, queues, or background jobs.
- Bangladesh Railway/Rail Sheba calls, live schedules/inventory, or official branding/affiliation.
- Multi-train journeys or seat selection in the MVP.

All schedules, fares, availability, train identities, and station data are fictional demonstration data and must be labelled at point of use. Preserve the exact approved final-review notice in `REQUIREMENTS.md` R-F-009.

Passenger fields and clearing behavior are **not approved**. Do not invent them. Passenger values must never go to the API, URLs, cookies, browser storage, logs, analytics, or shared caches.

## Architecture facts an agent may miss

- Frontend and API are **separate deployables / two Vercel projects**; the API is a modular monolith, not microservices.
- The **API owns** `POST /api/v1/journeys/search` and the bundled fixtures. Do not implement search in Next.js Route Handlers.
- Passenger selection/review state stays in **browser memory only**.
- MongoDB Atlas, Better Auth, SSLCOMMERZ Hosted Checkout, and transactional email are **future directions only** — not MVP components.
- API framework/runtime, exact versions, package manager, routing/CORS vs proxy, domains/regions, CI, test tools, and release owner are unresolved.
- UI work: `docs/06-ui-ux/DESIGN_SYSTEM.md` governs tokens, accessibility, disclosure, and demo labels. A repo-local design skill exists at `.agents/skills/frontend-design/SKILL.md`; use it only for authorized UI work and let the approved design system and accessibility rules take precedence.

## Before any implementation

`docs/09-engineering/IMPLEMENTATION_READINESS.md` currently says **NOT READY FOR IMPLEMENTATION**. The M0 gate in `docs/08-planning/DEVELOPMENT_ROADMAP.md` must close first, including:

- passenger field list, validation, and clearing lifecycle;
- train identity strategy, corridor directions/stops, date range, availability behavior;
- Bangla notice and localization rules;
- fixture curator/provenance and station-catalog parity;
- toolchain, repo/routing/CORS, rate/load thresholds, and release ownership;
- explicit owner authorization.

Do not fill these gaps by assumption or copy real Railway policy.

## Editing rules

- Preserve existing files unless the task explicitly calls for a change.
- Update the canonical document in place; do not create duplicate sources of truth or replace docs with a summary.
- Keep requirement IDs, approved wording, and cross-references intact. If behavior changes, update requirements, OpenAPI, tests, and related docs together.
- Use synthetic data only; never add real passenger data, secrets, credentials, or production endpoints.
- Do not commit generated artifacts or claim checks passed when no tooling exists.
