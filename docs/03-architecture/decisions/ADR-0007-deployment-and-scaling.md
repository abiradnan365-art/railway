# ADR-0007: Two Vercel Projects for Frontend and API

- **Status:** Accepted deployment topology; configuration details open
- **Date:** 4 December 2026
- **Decision owners:** Project owner

## Context

The MVP has a Next.js frontend and a separate TypeScript API, static fixtures, no database, no integrations, and no server-side passenger state. The project owner selected Vercel and two separate projects. Project roots, domains, regions, API framework/runtime, API origin/routing, budget, expected load, and availability objectives have not been supplied.

## Decision

Deploy the **Next.js frontend and TypeScript API as two separate Vercel projects**, preserving independent deployment and rollback boundaries. Keep both stateless in the MVP. The API framework/runtime, public origins, frontend-to-API routing/proxy design, CORS policy, project roots, regions, and capacity settings require later decisions.

## Rationale

- Implements the selected frontend/API separation without introducing microservices or self-managed infrastructure.
- Vercel supports TypeScript in its Node.js Functions runtime; that is a documented option, not a selected API framework/runtime.
- Separate projects allow independent deployment and rollback boundaries.
- Region, domain, routing, budget, residency, latency, and operational support still require decisions.

## Alternatives considered

- **Kubernetes/microservice platform:** rejected for MVP due to operational complexity and no service decomposition.
- **One Vercel project with multiple Vercel Services:** not selected; the owner explicitly chose two separate projects.
- **Self-managed container/Kubernetes platform:** not selected; no requirement justifies added operational scope.

## Consequences

- The frontend and API require explicit origin/routing, CORS, environment, preview, and release configuration; no domain or API URL is assumed.
- Vercel project environment variables are managed separately; frontend-exposed values must not contain secrets.
- The database-free MVP needs no Atlas connection, Redis, or background jobs. Future Atlas connectivity needs a separate network and credential design.
- Scaling, uptime, backup, and disaster-recovery targets remain undefined until workload and service goals are agreed.

## References

- [Vercel Projects and Services](https://vercel.com/docs/services) — documents services in one project; the selected topology is two projects.
- [Vercel Node.js Functions](https://vercel.com/docs/functions/runtimes/node-js) — TypeScript API runtime options.
- [Vercel CORS guidance](https://vercel.com/kb/guide/how-to-enable-cors) — browser cross-origin requirements and proxy alternative.
