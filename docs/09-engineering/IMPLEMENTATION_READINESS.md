# Implementation Readiness Report

## Decision

**Status: Steps 1–3 authentication, the temporary dashboard demo, and the owner-authorized Operator train create/list demo are implemented; the remaining passenger MVP and production Operator management are not authorized.**

Engineering standards are updated for the owner-approved baseline: Next.js + TypeScript + shadcn/ui frontend; separate TypeScript API; two Vercel projects; MongoDB Atlas; Better Auth; SSLCOMMERZ Hosted Checkout; and transactional email. Steps 1–3 auth and the temporary dashboard/role-assignment demo are implemented. On 12 December 2026, the owner separately authorized and the project implemented a non-MVP Operator train-record create/list demo with per-Operator ownership isolation (ADR-0022). The authorization does not cover edit/delete, operational train management, the remaining passenger MVP, production management, booking, payment, or production deployment.

## Approved direction

- The MVP is an independent passenger-facing demonstration with fictional static schedule/fare/availability data and single-train search.
- Step 1 adds passenger account signup with name, email, password, and confirmation. Step 2 adds email/password sign-in with accessible validation, generic invalid-credential errors, and a sanitized post-login redirect. Step 3 adds persistent sessions, sign-out, a session-aware header, guest-only auth pages, protected `/account`, and admin-only `/admin`. The server assigns `passenger` by default; `operator` and `admin` are server-assigned roles. The journey flow remains non-transactional. The temporary dashboard role-assignment demo and owner-authorized train create/list demo are separate non-MVP exceptions. Recovery, verification, social login, train edit/delete, operational train management, and production management UI remain excluded.
- The final flow ends at the approved review notice; no ticket, payment, reservation, or Bangladesh Railway booking is created.
- The journey flow has no journey/booking database, payment integration, or live railway source. MongoDB stores Better Auth user/session records and the limited fictional train demo records; no passenger/booking data is persisted.
- Next.js + TypeScript + shadcn/ui, a separate TypeScript API, two Vercel projects, MongoDB Atlas, Better Auth, SSLCOMMERZ Hosted Checkout, and transactional email are approved technology directions.
- Better Auth and MongoDB are now implemented for Steps 1–3 signup/sign-in/sign-out and role enforcement in the web application. Transactional email and SSLCOMMERZ remain future-only. No Vercel project or production environment has been created; the Atlas URI and network configuration remain deployment inputs.
- Passenger, Operator, and Admin responsibilities are documented. Auth assigns `passenger` by default and supports server-side `operator` and `admin` role records; the temporary dashboard can display and assign roles for a signed-in demo account. Operator train create/list is limited to the creator; edit/delete and production management remain future scope.

The approval state of future MongoDB inventory decisions, whole-run/segment booking policy, identity-provider details, and payment integrations remains separate and unresolved where relevant.

## Readiness by area

| Area | Status | Notes |
|---|---|---|
| Product boundaries | Approved; Steps 1–3 and temporary dashboard scope recorded | MVP exclusions, final review wording, the Steps 1–3 authentication boundary, and the non-MVP dashboard exception are established. |
| Frontend stack | Approved and in use | Next.js 16.4.6, React 19, TypeScript, Tailwind 4, and shadcn/base-ui primitives are in the web application. Exact API-side versions and workspace policy remain open. |
| Backend/API | Implemented for limited train demo; deployment partially blocked | API scaffold uses Express and MongoDB; train endpoints verify scoped signed BFF assertions and filter by creator. API hosting adapter, production origin/routing, Atlas networking, and Vercel deployment remain unverified. |
| Deployment topology | Partially approved | Two Vercel projects approved; repository roots, domains, regions, environment configuration, project access, monitoring, and rollback pairing remain blocked. |
| Database | MongoDB used for auth and train demo | Better Auth stores account/session records; the API stores fictional train records and creator/timestamps. Journey/passenger/booking persistence remains excluded. Atlas region/tier/network/credentials, integration verification, and production retention remain open. |
| Authentication/authorization | Steps 1–3 and limited demos implemented | Better Auth enforces web sessions/roles; the train BFF requires `operator`, then signs a short-lived scoped assertion. The API derives `createdBy` and applies owner-only listing. The temporary `/dashboard/roles` page remains any-session and lacks audit controls. Operator edit/delete, production role management, and management UI remain out of scope. |
| Payments and email | Future directions selected; MVP excluded | SSLCOMMERZ Hosted Checkout preferred; callback authentication/verification unresolved. Transactional email provider and delivery/retry design unresolved. |
| Repository and source control | Partially configured | Local Git repositories exist; repository host, remote, owner, branch rules, and release workflow are not selected/configured. |
| Runtime and package manager | Partially configured | Local Node.js/npm with separate web/API manifests and lockfiles. Pin Node/runtime versions and establish deployment lockfile policy. |
| Hosting and environments | Blocked | Vercel selected, but project roots/regions/domains/origins, API routing/CORS, environment configuration, project access, and operational owners are not decided. |
| CI/CD | Blocked | GitHub Actions is only a candidate pending repository/CI-provider selection; separate frontend/API build/deploy sequence and contract compatibility checks must be configured. |
| Test tooling and measurable thresholds | Partially available | `lint`, `typecheck`, and `build` scripts run for the web app. Test-runner/tool versions, supported browser matrix, Lighthouse configuration, and numeric load/latency/error thresholds remain open. |
| MVP content and privacy inputs | Blocked | Passenger fields/validation/clearing, fixture identity/directions/date coverage/curator, Bangla final notice, and localized names require owner decisions recorded in Stage 8 planning inputs. |
| API abuse controls | Blocked | Proposed rate/proxy policy and trust boundary need confirmation before implementation; Steps 1–3 auth rate limiting and production abuse controls remain open. |
| Implementation authorization | Steps 1–3 auth and two limited demos granted; remaining passenger MVP not granted | Auth and dashboard demo have prior authorization. ADR-0022 records the 12 December authorization for fictional train create/list with owner isolation only. Edit/delete, production management, and the remaining passenger MVP require separate explicit approval. |

## Required gates before implementation

1. Resolve or explicitly gate the applicable Stage 8 planning inputs in their source documents. Do not invent passenger policy, fixture identity, localized legal/booking wording, or operational thresholds.
2. Select compatible Node.js/Next.js and API framework/runtime versions, package manager/repository layout, CI provider, test toolchain, browser matrix, Vercel project roots/regions/domains, and API routing/CORS/rollback design.
3. Assign owners for sample fixture review, localization review, release approval, CI, operations, incident handling, and privacy/security decisions. Confirm production Better Auth secret/session/cookie configuration, account retention, auth rate limits, email provider, Atlas connectivity, and SSLCOMMERZ verification before those capabilities are enabled.
4. Confirm the Stage 8 traceability and quality gates still match the approved requirements and API contract.
5. Obtain explicit owner authorization before the remaining passenger MVP or any scope expansion. Train create/list is the only authorized Operator data capability; do not add edit/delete, operational rules, or more dashboard modules without separate approval.

## Work performed for this stage

- Created the proposed structure, coding standards, local environment policy, CI/CD strategy, and this readiness report under `docs/09-engineering/`.
- Recorded the approved technology baseline in the architecture, ADRs, security, API, test, and deployment documents.
- Built the homepage and Steps 1–3 authentication using Better Auth, MongoDB, and the web application's auth route.
- Implemented password signup and sign-in with client validation, generic invalid-credential errors, accessible fields/errors, and sanitized post-login redirects.
- Added sign-out, a session-aware desktop/mobile header, guest-only `/signin` and `/signup`, protected `/account`, and admin-only `/admin`. New accounts receive `passenger` server-side; `operator` and `admin` are server-assigned, and the Better Auth admin plugin rejects a client-supplied role with `FIELD_NOT_ALLOWED`.
- Changed the application role model to `passenger` (default), `operator`, and `admin` in ADR-0020. Legacy `user` records are treated as `passenger`; no Operator functionality or operator route is added. A temporary non-MVP role-assignment UI is recorded separately in ADR-0021.
- Added a server-side session helper and role checks, MongoDB connection pooling/timeouts, and idempotent creation of the `user`, `session`, `account`, and `verification` collections before auth requests run.
- Added `.env.example` with Atlas placeholders and kept `.env.local` ignored. The current local `.env.local` still uses `mongodb://127.0.0.1:27017/railway`; no Atlas connection string was available in the repository, environment, or Git history.
- Ran `npm run lint`, `npm run typecheck`, and `npm run build` in `web`; all passed after the ADR-0020 role changes and again after the temporary dashboard changes.
- Exercised the complete auth flow against a temporary local MongoDB 8.2.6 instance because the configured local MongoDB was not running and no Atlas URI was available. Verified: signup `200`; self-assigned `role: "admin"` signup rejected `400`; session cookie `HttpOnly`, `SameSite=Lax`, `Path=/`, with `Max-Age`; `/account` `200`; user `/admin` `307` to `/account?error=forbidden`; guest-only auth-page redirects; duplicate signup `422`; sign-out clears the server session; wrong password `401` with a generic message; correct sign-in `200`; all four collections exist; server-side promotion to `admin` makes `/admin` return `200`; and the session survived a Next.js server restart while MongoDB remained available.
- Re-ran the role verification on 9 December 2026 against a temporary local MongoDB 8.3.16 instance and the running Next.js web app. Verified: normal signup returned `200` with role `passenger`; signup attempts with client-supplied `role: "admin"` and `role: "operator"` were both rejected `400 FIELD_NOT_ALLOWED`; `/account` displayed Passenger and `/admin` returned `307` for the passenger role; a server-side update to `operator` was reflected in the session, displayed Operator, and still returned `307` from `/admin`; a server-side update to `admin` displayed Administrator and returned `200` from `/admin`; a legacy `user` value displayed as Passenger and was denied `/admin`; the `user`, `session`, `account`, and `verification` collections existed; sign-out cleared the session; and sign-in after the role reset returned `passenger`. The role helper check returned `passenger`, `operator`, `admin`, treated `operator` as non-admin, and displayed legacy `user` as Passenger.
- Added the temporary dashboard shell and role-assignment demo per ADR-0021: public `/dashboard` preview; session-required, non-admin-only `/dashboard/roles`; role summary and demo-account list; server-validated `passenger`/`operator`/`admin` assignment; `/admin` link only for administrators; planned modules disabled. Centralized the shared `MONGODB_DB_NAME` constant (from optional `MONGODB_DB`, default `railwayDB`) for Better Auth and dashboard queries.
- Runtime-verified the dashboard on 11 December 2026 against the configured MongoDB and running web app: `/dashboard` rendered public role totals; `/dashboard/roles` showed a sign-in prompt without a session; a signed-in synthetic demo account saw the account list; Operator and Administrator assignments updated counts and messages; invalid `superadmin` submission was rejected with no role change; legacy `user` displayed as Passenger with a “Legacy role” badge; `/admin` returned `200` for the admin role and redirected a passenger session to `/account?error=forbidden`; sign-out and sign-in still worked. The synthetic account and its session/account records were removed afterward, returning the database to its prior two users. This demo has no audit log and is not administrator-only.
- Implemented the owner-authorized Operator train create/list exception per ADR-0022. The web BFF checks the Better Auth session and Operator role, rejects cross-origin POSTs and over-limit request bodies, signs 30-second scope-specific HMAC assertions, and proxies to the separate API. The API validates the assertion, derives `createdBy`, stores timestamps, rejects unknown train fields, applies a route-specific 20 KiB parser after auth, and filters every list by owner. Eight API tests, API typecheck/build, web lint/typecheck/build, and OpenAPI YAML parsing pass. Web lint reports one existing unused `Ticket` import warning; Next.js build reports an existing unconfigured Google social-provider warning. No MongoDB integration or Vercel deployment verification was performed.
- Broader Operator functionality, train edit/delete, production management UI, email verification, password recovery, booking, payment, and production infrastructure remain out of scope. The role-assignment demo is non-MVP and not a production administration surface. Atlas network access, production secrets, domains, and rate limits remain deployment inputs.

## Research references

- [Next.js project structure](https://nextjs.org/docs/app/getting-started/project-structure)
- [Next.js environment variables](https://nextjs.org/docs/app/guides/environment-variables)
- [Next.js ESLint configuration](https://nextjs.org/docs/app/api-reference/config/eslint)
- [Node.js release schedule](https://nodejs.org/en/about/previous-releases)
- [npm `ci`](https://docs.npmjs.com/cli/v11/commands/npm-ci)
- [GitHub Actions Node.js workflows](https://docs.github.com/en/actions/tutorials/build-and-test-code/nodejs)
- [GitHub Actions environments](https://docs.github.com/en/actions/reference/deployments-and-environments)
- [GitHub Actions secure use](https://docs.github.com/en/actions/reference/security/secure-use)
