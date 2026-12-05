# ADR-0002: Next.js, TypeScript, and shadcn/ui Frontend

- **Status:** Accepted
- **Date:** 4 December 2026
- **Decision owners:** Project owner

The project owner approved a Next.js + TypeScript + shadcn/ui frontend, a separate TypeScript API, and two Vercel projects in the technology-baseline request. This ADR records the frontend choice. Exact versions, package manager, shadcn component primitives/styling details, API framework/runtime, project configuration, and CI service remain undecided. No implementation is authorized.

## Context

The MVP needs a bilingual, accessible, mobile-first passenger web experience with a separate read-only API over static fixtures. The project owner selected separate frontend and API deployments; no authentication, persistence, transaction, or railway-data integration is in MVP scope.

## Decision

Use **Next.js App Router with React and TypeScript** for the frontend, using **shadcn/ui** as the selected component approach. Deploy it separately from the TypeScript API. The API owns the read-only search operation; do not put search-domain logic in Next.js route handlers. Use server-rendered/static page content where useful and client components for interactive search/form state.

Use the approved UI/UX design system and keep components accessible/localizable. shadcn/ui components are project-owned source after addition; review and test each used component for keyboard, screen-reader, contrast, responsive, and Bangla requirements. The styling framework and exact component primitives are not separately approved here.

## Rationale

- TypeScript across frontend and API supports shared contract vocabulary without requiring one deployable.
- Next.js supports the selected App Router frontend and its server/client composition.
- shadcn/ui provides a reusable component approach aligned with the approved design-system direction.
- The framework supports Node.js hosting and self-hosted deployment behind a reverse proxy.
- Server rendering and restrained client components are compatible with mobile performance goals.

## Alternatives considered

- **React/Vite static SPA:** remains a valid alternative, but Next.js is the owner-approved frontend.
- **Next.js Route Handlers as the business API:** not selected; the API is a separate TypeScript project.
- **Other SSR frameworks:** potentially valid; no team skill, provider, or existing codebase constraint currently favors them.

## Consequences

- Frontend and API are separate Vercel projects with independent deployment and rollback.
- The frontend-to-API origin, routing/proxy model, CORS policy, API framework/runtime, and preview configuration remain open.
- Exact package versions and styling/component primitives must be chosen before implementation.
- No authentication, persistence, external integrations, Redis, or background jobs are introduced by this choice.
