# Implementation Readiness Report

## Decision

**Status: STEPS 1–3 AUTHENTICATION AND A TEMPORARY DASHBOARD DEMO IMPLEMENTED; FULL MVP NOT READY.**

Engineering standards are updated for the owner-approved baseline: Next.js + TypeScript + shadcn/ui frontend; separate TypeScript API; two Vercel projects; MongoDB Atlas; Better Auth; SSLCOMMERZ Hosted Checkout; and transactional email. On 6 December 2026 the owner authorized and the project implemented Step 1 passenger account signup with Better Auth and MongoDB. On 7 December 2026 the owner authorized Step 2 email/password sign-in and then Step 3 complete session authentication, sign-out, protected routes, guest-only auth pages, and server-side role enforcement. On 9 December 2026 the role model was set to `passenger` by default with server-assigned `operator` and `admin` roles. On 11 December 2026 the owner authorized a temporary dashboard shell and session-required, non-admin-only role-assignment demo (ADR-0021). This does not authorize the remaining MVP, Operator interfaces, production management UI, booking, payment, or production infrastructure. The journey flow remains fictional and non-transactional.

## Approved direction

- The MVP is an independent passenger-facing demonstration with fictional static schedule/fare/availability data and single-train search.
- Step 1 adds passenger account signup with name, email, password, and confirmation. Step 2 adds email/password sign-in with accessible validation, generic invalid-credential errors, and a sanitized post-login redirect. Step 3 adds persistent sessions, sign-out, a session-aware header, guest-only auth pages, protected `/account`, and admin-only `/admin`. The server assigns `passenger` by default; `operator` and `admin` are server-assigned roles. The journey flow remains non-transactional. A temporary dashboard demo adds `/dashboard` and session-required, non-admin-only `/dashboard/roles` role assignment. Recovery, verification, social login, Operator functionality, and production management UI remain excluded.
- The final flow ends at the approved review notice; no ticket, payment, reservation, or Bangladesh Railway booking is created.
- The journey flow has no journey/booking database, payment integration, live railway source, or external user-data integration. MongoDB stores Steps 1–3 auth user/session records only.
- Next.js + TypeScript + shadcn/ui, a separate TypeScript API, two Vercel projects, MongoDB Atlas, Better Auth, SSLCOMMERZ Hosted Checkout, and transactional email are approved technology directions.
- Better Auth and MongoDB are now implemented for Steps 1–3 signup/sign-in/sign-out and role enforcement in the web application. Transactional email and SSLCOMMERZ remain future-only. No Vercel project or production environment has been created; the Atlas URI and network configuration remain deployment inputs.
- Passenger, Operator, and Admin responsibilities are documented. Auth assigns `passenger` by default and supports server-side `operator` and `admin` role records; the temporary dashboard can display and assign roles for a signed-in demo account. Operator functionality and production management UI remain future scope.

The approval state of future MongoDB inventory decisions, whole-run/segment booking policy, identity-provider details, and payment integrations remains separate and unresolved where relevant.

## Readiness by area

| Area | Status | Notes |
|---|---|---|
| Product boundaries | Approved; Steps 1–3 and temporary dashboard scope recorded | MVP exclusions, final review wording, the Steps 1–3 authentication boundary, and the non-MVP dashboard exception are established. |
| Frontend stack | Approved and in use | Next.js 16.4.6, React 19, TypeScript, Tailwind 4, and shadcn/base-ui primitives are in the web application. Exact API-side versions and workspace policy remain open. |
| Backend/API | Partially approved | Separate TypeScript API and Vercel project approved; API framework/runtime, public origin, and routing/CORS remain blocked. Steps 1–3 Better Auth handlers run in the web application. |
| Deployment topology | Partially approved | Two Vercel projects approved; repository roots, domains, regions, environment configuration, project access, monitoring, and rollback pairing remain blocked. |
| Database | Steps 1–3 auth only | MongoDB is used for Better Auth user, session, account, and verification records. Journey/booking persistence remains excluded. Atlas region/tier/network/credentials and production retention decisions remain open. |
| Authentication | Steps 1–3 signup/sign-in/sign-out/role enforcement implemented; temporary dashboard role assignment implemented | Better Auth email/password signup, sign-in, and sign-out use persistent MongoDB sessions with a server-assigned `passenger` default and server-assigned `operator`/`admin` roles. `/account` requires a session; `/admin` requires the server-side `admin` role; `/signin` and `/signup` are guest-only. The temporary `/dashboard/roles` page requires any session, not the admin role, and validates submitted roles server-side. Email verification, password reset, social login, Operator functionality, audited/admin-only role management, and production management UI remain blocked. |
| Payments and email | Future directions selected; MVP excluded | SSLCOMMERZ Hosted Checkout preferred; callback authentication/verification unresolved. Transactional email provider and delivery/retry design unresolved. |
| Repository and source control | Partially configured | Local Git repositories exist; repository host, remote, owner, branch rules, and release workflow are not selected/configured. |
| Runtime and package manager | Partially configured | Local Node.js/npm and the web lockfile are in use. Pin supported Node ranges, select API framework/runtime, and confirm workspace/lockfile policy. |
| Hosting and environments | Blocked | Vercel selected, but project roots/regions/domains/origins, API routing/CORS, environment configuration, project access, and operational owners are not decided. |
| CI/CD | Blocked | GitHub Actions is only a candidate pending repository/CI-provider selection; separate frontend/API build/deploy sequence and contract compatibility checks must be configured. |
| Test tooling and measurable thresholds | Partially available | `lint`, `typecheck`, and `build` scripts run for the web app. Test-runner/tool versions, supported browser matrix, Lighthouse configuration, and numeric load/latency/error thresholds remain open. |
| MVP content and privacy inputs | Blocked | Passenger fields/validation/clearing, fixture identity/directions/date coverage/curator, Bangla final notice, and localized names require owner decisions recorded in Stage 8 planning inputs. |
| API abuse controls | Blocked | Proposed rate/proxy policy and trust boundary need confirmation before implementation; Steps 1–3 auth rate limiting and production abuse controls remain open. |
| Implementation authorization | Steps 1–3 auth and temporary dashboard demo granted; remaining MVP not granted | Step 1 signup was authorized 6 December 2026; Step 2 sign-in and Step 3 session/role enforcement were authorized 7 December 2026; the `passenger`/`operator`/`admin` role model was updated 9 December 2026; the temporary dashboard/role-assignment demo was authorized 11 December 2026. The remaining MVP requires separate explicit approval. |

## Required gates before implementation

1. Resolve or explicitly gate the applicable Stage 8 planning inputs in their source documents. Do not invent passenger policy, fixture identity, localized legal/booking wording, or operational thresholds.
2. Select compatible Node.js/Next.js and API framework/runtime versions, package manager/repository layout, CI provider, test toolchain, browser matrix, Vercel project roots/regions/domains, and API routing/CORS/rollback design.
3. Assign owners for sample fixture review, localization review, release approval, CI, operations, incident handling, and privacy/security decisions. Confirm production Better Auth secret/session/cookie configuration, account retention, auth rate limits, email provider, Atlas connectivity, and SSLCOMMERZ verification before those capabilities are enabled.
4. Confirm the Stage 8 traceability and quality gates still match the approved requirements and API contract.
5. Obtain explicit owner authorization before the remaining MVP. Steps 1–3 signup/sign-in/sign-out and role enforcement are implemented, along with the temporary dashboard/role-assignment demo; do not extend authentication, the dashboard modules, or the journey flow without separate approval.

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
- Did not implement Operator functionality, production management UI, email verification, password recovery, social login, booking, payment, or production infrastructure. The temporary dashboard/role-assignment demo is non-MVP and is not a production administration surface. Atlas network access, production secrets, domains, and rate limits remain deployment inputs.

## Research references

- [Next.js project structure](https://nextjs.org/docs/app/getting-started/project-structure)
- [Next.js environment variables](https://nextjs.org/docs/app/guides/environment-variables)
- [Next.js ESLint configuration](https://nextjs.org/docs/app/api-reference/config/eslint)
- [Node.js release schedule](https://nodejs.org/en/about/previous-releases)
- [npm `ci`](https://docs.npmjs.com/cli/v11/commands/npm-ci)
- [GitHub Actions Node.js workflows](https://docs.github.com/en/actions/tutorials/build-and-test-code/nodejs)
- [GitHub Actions environments](https://docs.github.com/en/actions/reference/deployments-and-environments)
- [GitHub Actions secure use](https://docs.github.com/en/actions/reference/security/secure-use)
