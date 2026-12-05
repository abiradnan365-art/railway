# ADR-0016: Separate Vercel Projects for Frontend and API

- **Status:** Accepted
- **Date:** 4 December 2026
- **Decision owners:** Project owner

## Context

The approved technology baseline specifies a Next.js + TypeScript + shadcn/ui frontend and a separate TypeScript API, both deployed on Vercel. The MVP remains a guest-only, database-free demonstration with one read-only journey-search operation. No project accounts, repository layout, domains, regions, API framework, or API origin have been configured.

## Decision

Deploy the frontend and API as **two separate Vercel projects**. Keep the API internally modular and the frontend responsible for presentation. Use the API project as the sole owner of the journey-search contract and bundled fictional fixtures.

The following are explicitly not decided by this ADR:

- API framework and Vercel runtime/function layout.
- Repository root directories and shared build/contract tooling.
- Production and preview domains, regions, and deployment protection.
- Whether the browser calls the API project directly or reaches it through a same-origin server-side proxy.
- If direct browser calls are used, the exact CORS allowlist and preview-origin policy. Credentialed wildcard CORS is not permitted.
- Better Auth placement and session/cookie topology.

## Rationale

- Matches the owner-approved independent frontend/API deployment boundary.
- Allows independent releases and rollback while avoiding a microservice decomposition.
- Keeps the small public search API independently testable and reusable by future clients.

## Alternatives considered

- **One Vercel project with multiple Vercel Services:** not selected; Vercel documents these as multiple services sharing one deployment and public surface, while the owner requested separate projects.
- **One Next.js full-stack project:** not selected; it would collapse the approved separate API boundary.
- **Self-managed multi-service platform:** not selected; no operational need justifies this additional complexity.

## Consequences

- Frontend and API builds, previews, environment variables, deployment protection, and rollbacks must be configured independently.
- Cross-project HTTP communication, CORS/cookies, API origin, health checks, and preview behavior require explicit design before implementation.
- The MVP needs no database, authentication, payment, email integration, Redis, or background-job infrastructure.
- This ADR does not authorize creating Vercel projects or any other infrastructure.

## References

- [Vercel Services](https://vercel.com/docs/services) — multiple services within one project share a deployment; separate projects are the selected topology.
- [Vercel Node.js Functions](https://vercel.com/docs/functions/runtimes/node-js) — TypeScript API runtime options.
- [Vercel CORS guidance](https://vercel.com/kb/guide/how-to-enable-cors) — cross-origin behavior and server-side proxy alternative.
