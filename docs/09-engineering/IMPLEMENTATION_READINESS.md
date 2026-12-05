# Implementation Readiness Report

## Decision

**Status: NOT READY FOR IMPLEMENTATION.**

Engineering standards are updated for the owner-approved baseline: Next.js + TypeScript + shadcn/ui frontend; separate TypeScript API; two Vercel projects; MongoDB Atlas; Better Auth; SSLCOMMERZ Hosted Checkout; and transactional email. This does not authorize framework initialization, dependency installation, infrastructure, application code, or test execution. The guest-only, database-free, no-payment MVP remains unchanged; implementation still requires separate explicit approval.

## Approved direction

- The MVP is an independent passenger-facing demonstration with guest access, fictional static schedule/fare/availability data, and single-train search.
- The final flow ends at the approved review notice; no ticket, payment, reservation, or Bangladesh Railway booking is created.
- The MVP has no database, authentication, roles, payment integration, live railway source, or external user-data integration.
- Next.js + TypeScript + shadcn/ui, a separate TypeScript API, two Vercel projects, MongoDB Atlas, Better Auth, SSLCOMMERZ Hosted Checkout, and transactional email are approved technology directions.
- The MVP remains guest-only, database-free, unauthenticated, without email or payment integration. Atlas, Better Auth, transactional email, and SSLCOMMERZ are future-only; no cluster or Vercel project has been created.
- Passenger, Operator, and Admin responsibilities are documented; only guest Passenger search/review behavior is in MVP scope.

The approval state of future MongoDB inventory decisions, whole-run/segment booking policy, identity-provider details, and payment integrations remains separate and unresolved where relevant.

## Readiness by area

| Area | Status | Notes |
|---|---|---|
| Product boundaries | Approved | MVP exclusions and final review wording are established. |
| Frontend stack | Approved | Next.js + TypeScript + shadcn/ui; exact versions, component primitives, styling setup, and package manager remain open. |
| Backend/API | Partially approved | Separate TypeScript API and Vercel project approved; API framework/runtime, public origin, and routing/CORS remain blocked. |
| Deployment topology | Partially approved | Two Vercel projects approved; repository roots, domains, regions, environment configuration, project access, monitoring, and rollback pairing remain blocked. |
| Database | Approved future platform; MVP excluded | MongoDB Atlas selected for future persistence. MVP remains database-free; Atlas region/tier/network/credentials/schema and whether any later release uses it remain open. |
| Authentication | Future direction selected; MVP excluded | Better Auth selected as future application auth library. Placement, session storage/cookie topology across projects, identity provider/method, CSRF/CORS, and account scope remain blocked. |
| Payments and email | Future directions selected; MVP excluded | SSLCOMMERZ Hosted Checkout preferred; callback authentication/verification unresolved. Transactional email provider and delivery/retry design unresolved. |
| Repository and source control | Blocked | Current folder is not a Git repository; repository host, owner, branch rules, and remote are not selected/configured. |
| Runtime and package manager | Blocked | Pin compatible Next.js/API Node.js versions and API framework/runtime; select package/workspace and lockfile policy. |
| Hosting and environments | Blocked | Vercel selected, but project roots/regions/domains/origins, API routing/CORS, environment configuration, project access, and operational owners are not decided. |
| CI/CD | Blocked | GitHub Actions is only a candidate pending repository/CI-provider selection; separate frontend/API build/deploy sequence and contract compatibility checks must be configured. |
| Test tooling and measurable thresholds | Blocked | Test-runner/tool versions, supported browser matrix, Lighthouse configuration, and numeric load/latency/error thresholds remain open. |
| MVP content and privacy inputs | Blocked | Passenger fields/validation/clearing, fixture identity/directions/date coverage/curator, Bangla final notice, and localized names require owner decisions recorded in Stage 8 planning inputs. |
| API abuse controls | Blocked | Proposed rate/proxy policy and trust boundary need confirmation before implementation. |
| Implementation authorization | Not granted | No implementation-stage approval is present in the current request. |

## Required gates before implementation

1. Resolve or explicitly gate the applicable Stage 8 planning inputs in their source documents. Do not invent passenger policy, fixture identity, localized legal/booking wording, or operational thresholds.
2. Select compatible Node.js/Next.js and API framework/runtime versions, package manager/repository layout, CI provider, test toolchain, browser matrix, Vercel project roots/regions/domains, and API routing/CORS/rollback design.
3. Assign owners for sample fixture review, localization review, release approval, CI, operations, incident handling, and privacy/security decisions. Separately decide Better Auth session design, email provider, Atlas connectivity, and SSLCOMMERZ verification before those future capabilities.
4. Confirm the Stage 8 traceability and quality gates still match the approved requirements and API contract.
5. Obtain explicit owner authorization to enter implementation. Only then initialize the application, add dependencies/configuration, or run the implementation test suite.

## Work performed for this stage

- Created the proposed structure, coding standards, local environment policy, CI/CD strategy, and this readiness report under `docs/09-engineering/`.
- Recorded the approved technology baseline in the architecture, ADRs, security, API, test, and deployment documents.
- Did not initialize Git, create an application scaffold, add configuration/workflow files, install dependencies, or execute tests.

## Research references

- [Next.js project structure](https://nextjs.org/docs/app/getting-started/project-structure)
- [Next.js environment variables](https://nextjs.org/docs/app/guides/environment-variables)
- [Next.js ESLint configuration](https://nextjs.org/docs/app/api-reference/config/eslint)
- [Node.js release schedule](https://nodejs.org/en/about/previous-releases)
- [npm `ci`](https://docs.npmjs.com/cli/v11/commands/npm-ci)
- [GitHub Actions Node.js workflows](https://docs.github.com/en/actions/tutorials/build-and-test-code/nodejs)
- [GitHub Actions environments](https://docs.github.com/en/actions/reference/deployments-and-environments)
- [GitHub Actions secure use](https://docs.github.com/en/actions/reference/security/secure-use)
