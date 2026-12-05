# Project Structure

## Status and scope

This is the proposed source layout for the approved two-project baseline: Next.js + TypeScript + shadcn/ui frontend and a separate TypeScript API, deployed to two Vercel projects. It documents boundaries for later implementation; it does not initialize a framework or authorize application code, dependencies, or infrastructure. The MVP remains a guest-only, database-free, no-payment demonstration using static fictional data.

## Proposed layout

```text
railway-demo/
├── docs/                              # Product and engineering documentation
├── apps/
│   ├── frontend/                      # Vercel Project 1 root (proposed)
│   │   ├── public/                    # Public, versioned static assets only
│   │   └── src/
│   │       ├── app/                   # Next.js routes, layouts, and error states
│   │       ├── components/
│   │       │   ├── layout/
│   │       │   └── ui/                # Project-owned shadcn/ui components
│   │       ├── features/
│   │       │   ├── journey-search/ui/
│   │       │   └── demo-review/ui/    # Review-only; no booking entity
│   │       ├── i18n/messages/         # English and Bangla catalogs
│   │       └── lib/                   # Frontend-safe helpers only
│   └── api/                           # Vercel Project 2 root (proposed)
│       ├── src/
│       │   ├── entrypoint/            # Adapter for selected Vercel API runtime/framework
│       │   ├── features/
│       │   │   └── journey-search/
│       │   │       ├── application/
│       │   │       ├── data/demo/     # Fictional, read-only fixtures
│       │   │       └── domain/
│       │   └── lib/                   # Validation, errors, safe logging, config
│       └── tests/                     # API unit and integration tests
├── tests/
│   ├── e2e/                           # Browser flow and frontend/API integration
│   └── fixtures/                      # Test-only inputs; not production journey data
├── .github/workflows/                 # CI workflows, once repository/CI are selected
└── package/workspace manifests        # Only after repository and package manager decisions
```

The tree is illustrative. Final Vercel root directories, workspace/lockfile arrangement, API framework entrypoint, and configuration files must be selected before implementation. The Vercel deployment projects are separate even if the source is held in one repository; a repository/monorepo strategy is not yet selected.

## Boundary rules

- **Frontend owns UI composition.** Next.js pages/layouts assemble feature components. Search domain logic and fixtures remain in the API project; the frontend calls the documented API contract.
- **API owns the MVP search capability.** Its selected runtime/framework adapter parses HTTP requests, invokes search modules, and maps to the documented contract. It must not contain booking or authentication behavior.
- **`features/journey-search/` owns the MVP search capability.** Fictional fixtures stay clearly labelled and read-only. Search logic must not imply live railway inventory or persistence.
- **`features/demo-review/` is deliberately not a booking module.** It may hold only approved in-memory review state and UI. It must not create booking IDs, reservations, payment records, tickets, or confirmation claims.
- **`components/ui/` contains project-owned shadcn/ui source for selected primitives.** Review any added or modified component for accessibility, localization, and security; do not assume generated defaults satisfy the product's requirements.
- **`lib/` contains only genuinely shared technical concerns.** Avoid a generic `utils/` dumping ground. Do not add a shared workspace/package until a concrete cross-project consumer justifies it.
- **Server/client boundary is explicit.** Prefer Server Components. Mark a component as client-side only when it needs browser interaction/state. Keep fixture access and server-only configuration out of client modules.
- **No MVP persistence or external adapter.** Do not add MongoDB Atlas, Better Auth, payment, email/SMS, analytics, Railway client, upload path, or admin/operator feature.
- **No MVP Redis or background-job infrastructure.** No queue, worker, scheduler, or cron task is part of the current scope.
- **No passenger information in URLs or storage.** User-entered demonstration details stay in browser memory only, subject to the approved field/clear lifecycle decisions. Do not write them to local/session storage, cookies, logs, or analytics.
- **Tests are separated by purpose.** Unit tests cover deterministic domain behavior; integration tests cover the API and module boundaries; E2E tests cover the approved guest flow. Every test should link to a requirement or `MVP-Txx` case.
- **Keep documentation canonical.** Continue updating the relevant existing files under `docs/`; do not copy requirement prose into source comments or create duplicate design documents.

## Framework conventions

Use Next.js App Router conventions for frontend `page`, `layout`, `loading`, `error`, and `not-found` files. Route groups such as `(passenger)` organize files without adding a URL segment. The API project implements the one documented API path, `POST /api/v1/journeys/search`; it does not belong to Next.js frontend route handlers.

## References

- [Next.js: Project structure and organization](https://nextjs.org/docs/app/getting-started/project-structure)
- [Next.js: Route Handlers](https://nextjs.org/docs/app/getting-started/route-handlers)
- [Next.js: Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)
- [Next.js: Environment variables](https://nextjs.org/docs/app/guides/environment-variables)
- [shadcn/ui Next.js installation](https://ui.shadcn.com/docs/installation/next)
- [Vercel Projects and Services](https://vercel.com/docs/services)
- [Vercel Node.js Functions](https://vercel.com/docs/functions/runtimes/node-js)
