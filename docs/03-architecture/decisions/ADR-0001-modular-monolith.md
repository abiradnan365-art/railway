# ADR-0001: Modular API Application

- **Status:** Accepted as the API's internal design; frontend/API are separate deployables
- **Date:** 4 December 2026
- **Decision owners:** Project owner

## Context

The approved MVP is a guest-facing web flow over static fictional sample data. The project owner selected a Next.js frontend and a separate TypeScript API, each deployed as its own Vercel project. The MVP remains without persistent booking, authentication, payment, third-party railway integration, or Operator/Admin access. No microservice boundaries or independent business services are required inside the API.

## Decision

Keep the API as a **modular application** with explicit internal modules for journey search, sample-data access, validation, and cross-cutting API policies. The Next.js frontend is a separate deployable and owns presentation/localization/final-review UX. Do not decompose the API into microservices.

## Rationale

- Matches the owner-approved independent frontend/API deployment boundary.
- Keeps API domain logic in one TypeScript service without adding microservices.
- Keeps the small MVP search flow independently deployable from the frontend.
- Allows future data-source replacement and multi-leg modeling without adopting distributed systems prematurely.
- Does not prevent extraction if future load, team ownership, or reliability boundaries justify it.

## Alternatives considered

- **Microservices:** rejected for MVP; there are no independently scalable or owned business capabilities, and distributed deployment would add failure modes and operational cost.
- **Unstructured single module:** rejected; it makes the required future data-source and multi-leg extension harder to evolve safely.

## Consequences

- The frontend and API deploy and roll back independently; the API modules deploy as one unit.
- Frontend-to-API origin, routing, CORS, preview environment, and API framework/runtime remain unresolved and must be designed before implementation.
- Module boundaries must be maintained through dependency direction and tests.
- No microservice mesh, service discovery, Redis, or background-job infrastructure is part of the MVP.
