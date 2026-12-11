# Technology Stack Evaluation

## Status

The project owner approved this baseline: Next.js + TypeScript + shadcn/ui frontend; separate TypeScript API; MongoDB Atlas; Better Auth; SSLCOMMERZ Hosted Checkout; transactional email; and two Vercel projects. Updated 6 December 2026: the owner authorized Step 1 passenger account signup. Better Auth 1.7.29 and MongoDB 7.10.0 are now implemented in the web application for signup; the journey flow remains fictional and non-transactional. Updated 11 December 2026: a temporary non-MVP dashboard and role-assignment demo use the same Better Auth/MongoDB stack. Exact versions for the separate API, package manager, email provider, broader Better Auth session topology, Vercel project configuration, and CI service remain undecided. The full MVP is not authorized.

## Decision criteria

1. Fit the approved non-transactional journey flow while adding the owner-authorized Step 1 passenger account signup, without inventing booking or payment services.
2. Support Bangla/English, accessible semantic UI, mobile-first layouts, and the agreed Lighthouse target.
3. Keep passenger details in browser memory and avoid unnecessary persistence.
4. Preserve explicit boundaries for future multi-train journeys and a possible real-data adapter.
5. Minimize operational and deployment complexity while keeping future scale options open.

## Approved base and recommended stack

The approved frontend/API technology and deployment directions are Next.js + TypeScript + shadcn/ui frontend, a separate TypeScript API, and two Vercel projects. MongoDB and Better Auth are now used for Steps 1–3 authentication, including persistent sessions and server-side `passenger`/`operator`/`admin` role checks. A temporary dashboard/role-assignment demo reuses the same MongoDB database; transactional email and SSLCOMMERZ Hosted Checkout remain future technology directions only. The journey flow stays non-transactional. Exact API framework/runtime and configuration remain undecided; this approval does not authorize the remaining MVP.

| Layer | Recommendation | MVP use |
|---|---|---|
| Language | TypeScript | Type-safe frontend and separate API modules. |
| Web framework | Next.js App Router on React | Server-rendered page shell plus focused interactive client components. |
| API | Separate TypeScript API deployed to its own Vercel project | The sole read-only MVP search operation; exact API framework/runtime and frontend routing are open. |
| UI components | shadcn/ui | Selected frontend component approach; component primitives, styling setup, exact components, and accessibility verification remain implementation decisions. |
| Localization | Typed English/Bangla message catalogs; explicit locale state and switcher | English default; translation completeness tests. Add a dedicated library only if route-based localization or content volume warrants it. |
| Sample data | Version-controlled, schema-checked static fixture data bundled read-only with the API project | Fictional schedules/fares/availability for three corridors; no live source/API. Frontend station-choice catalog must share opaque fixture IDs; canonical source/synchronization remain undecided. |
| Database | MongoDB for Steps 1–3 auth only | Stores Better Auth user, session, account, and verification records. No journey, booking, passenger profile, or payment persistence. |
| Future database | MongoDB Atlas | Auth collections may use Atlas in deployed environments. Journey/booking persistence remains future and unapproved. |
| Authentication | Better Auth | Steps 1–3 implement email/password signup, sign-in, sign-out, MongoDB-backed persistent sessions, server-assigned `passenger` default, server-side `operator`/`admin` role records, and `admin` route checks. A temporary dashboard demo reads/writes the same `user` collection for role assignment; the role page is session-required but not administrator-only. No email verification, social login, password reset, Operator functionality, or production management UI. Better Auth is not itself an identity provider; broader session/API topology is unresolved. |
| Payment | SSLCOMMERZ Hosted Checkout | Selected preferred future gateway and checkout direction. No provider calls, payment step, or simulated success in MVP; verification/webhook design and implementation approval remain prerequisites. |
| Email | Transactional email | Provider-neutral future capability; no email provider or MVP email integration is selected. |
| File storage | None | No uploads, ticket files, or other user documents. |
| Hosting | Two separate Vercel projects: Next.js frontend and TypeScript API | Deployment platform and project separation are selected; regions, domains, roots, API origin/routing, CORS, and API framework/runtime remain open. |
| MVP infrastructure | No Redis or background-job infrastructure | No Redis, queue, scheduler, or worker is part of the MVP. |

Use the currently supported Node.js LTS and compatible framework/tool versions when implementation is explicitly approved. Pin exact versions in the later implementation plan; this architecture does not prescribe future versions.

## Technology alternatives and trade-offs

### Frontend and backend

| Option | Benefits | Trade-offs | Evaluation |
|---|---|---|---|
| Next.js App Router frontend + separate TypeScript API (selected) | Separates UI and API ownership and enables independent deployment/rollback while keeping both applications in TypeScript. | Two Vercel projects require explicit API routing, origin/CORS, build, and environment configuration. | Matches the approved topology. Keep journey-search logic in the API, not duplicated in the frontend. |
| React + Vite frontend + separate TypeScript API | Small static frontend; independently deployable and compatible with the selected API boundary. | Does not use the approved Next.js frontend direction and provides fewer integrated server-rendering conventions. | Technically viable but not selected; changing the approved frontend requires owner approval. |
| One TypeScript API framework deployed to Vercel | Can keep the API small and use Vercel's Node.js runtime. | The framework, routing strategy, and function organization still require selection and runtime validation. | Viable implementation choices within the approved separate API project; exact choice remains open. |

Recommended implementation shape: Next.js Server Components for mostly static page content; client components only for search/form state, language switching, and final review. Keep the search contract and domain logic in the separately deployed API; do not duplicate it in Next.js Route Handlers.

### Database

| Option | Benefits | Trade-offs | Evaluation |
|---|---|---|---|
| No database (recommended for MVP) | No passenger data or fake booking records to secure, back up, migrate, or retain; static fixtures match approved behavior. | Sample-data changes require an application release; no runtime admin editing or history. | Direct fit for MVP. |
| MongoDB Atlas | Managed MongoDB platform selected for future persistence; document model and single-document atomic updates can fit bounded aggregate data. | Still requires schema validation, access controls, index/migration strategy, network access, connection management, backup/restore, region, and cost decisions. Multi-document booking requires explicit transaction/concurrency design. | Selected future persistence platform. No Atlas cluster, connection, schema, or database integration is part of the approved MVP. |
| PostgreSQL | Relational constraints and transactions are strong for highly relational data and cross-entity invariants. | Would require a relational model and query shape; no such persistence is required in the MVP. | A viable alternative if future domain rules and access patterns favor relational constraints or multi-entity transactional workflows. |
| SQLite | Very low operational overhead and good for embedded/local or low-write single-node use. | Single-file/local-storage assumptions are awkward for horizontally scaled ephemeral app instances and concurrent booking writes. | Not needed for current MVP; not the preferred target for future multi-instance reservation workloads. |

If MongoDB is later approved, model documents around validated access patterns rather than translating hypothetical relational tables one-for-one. Bounded ordered stop lists may be embedded with a service when they are read and versioned together; shared station records may instead be referenced where independent updates and canonical identity matter. This is a future modeling decision, not an MVP schema. Enforce required fields, types, and ranges with MongoDB schema validation, and version document shapes so application releases can evolve safely.

MongoDB writes are atomic at the single-document level. Multi-document transactions are available, but should be introduced only if approved booking and seat-allocation invariants require them; the architecture does not assume that a document model removes the need for concurrency controls.

The proposed future inventory model now favors one server-assigned physical seat per passenger for the **whole dated train run**, with no reuse across non-overlapping journey segments until verified and approved. Availability reads are advisory; a short MongoDB transaction creates the hold and claims seats, with a unique `{ serviceRunId, seatId }` index as the race-safe guard. The proposed initial hold duration is 10 minutes, pending payment-provider and owner approval. Payment-provider calls remain outside database transactions, with idempotent callbacks and reconciliation for late success. These are candidate future product rules, not MVP behavior or official Railway policy; see ADR-0009 and ADR-0010.

Use immutable internal IDs for station, directional service, dated service run, and booking identity. Map source identifiers only when a current authoritative/authorized catalogue is available; display station names and train numbers are not canonical keys. For future passenger persistence, the minimum proposed fields are a passenger name when the authorized provider requires it, a passenger category only when fare/eligibility requires it, and one booking-level contact only when necessary for ticket delivery or required notices. No identity number, date of birth, address, gender, or payment credential is collected by default. Data-retention periods remain unset until provider, legal, accounting, and dispute requirements are documented.

### Future migration considerations

- **MVP fixtures to MongoDB:** if persistence is approved, treat migration as a controlled initial import from versioned fictional fixtures, not a live synchronization. Assign stable IDs, validate every imported record and relationship, verify result parity against fixture-based searches, and retain a reproducible seed/import procedure.
- **Document schema changes:** use versioned, idempotent migration/backfill scripts; deploy compatible readers/writers, add and verify indexes, validate transformed records, and define backup/restore and rollback or forward-fix procedures before production data exists.
- **If another database is introduced before MongoDB:** design a source-to-document mapping based on application access patterns. Preserve identifiers and uniqueness rules, explicitly map foreign-key relationships to embedded data or references, verify counts and representative queries, and plan cutover and rollback. Do not assume a generic converter preserves domain or transaction semantics.
- MongoDB Relational Migrator can assist with supported relational-source mapping and snapshot migrations, but a tool does not decide the domain model or replace validation, cutover, and rollback planning.

### Application architecture

| Option | Benefits | Trade-offs | Evaluation |
|---|---|---|---|
| Modular API application (selected internal design) | Keeps API domain/search boundaries explicit without introducing microservices. | The frontend and API still deploy independently; API modules scale/deploy together and require tests to maintain boundaries. | Appropriate for the separate TypeScript API and current search capability. |
| Microservices | Independent deploy and scale; separate team ownership possible. | Network failures, distributed tracing, data ownership, service security, and orchestration costs. | Not justified: no separate teams, high throughput, or independent business capabilities are confirmed. |

### Authentication and authorization

- **Steps 1–3 (implemented):** account signup, email/password sign-in, sign-out, persistent sessions, guest-only auth pages, protected `/account`, and admin-only `/admin` with Better Auth email/password and MongoDB. New accounts default to `passenger` server-side; clients cannot submit a role. `operator` and `admin` are server-assigned role records; no operator functionality exists yet. Sign-in validates credentials, uses a generic invalid-credential message, and redirects to a sanitized `next` path or `/account`. The route search remains public and read-only. Email verification, password reset, social login, Operator functionality, and production management UI are not implemented.
- **Temporary dashboard demo (11 December 2026):** `/dashboard` is a public preview shell; `/dashboard/roles` requires any signed-in session and is not administrator-only. The server action validates `passenger`/`operator`/`admin` and writes the Better Auth `user.role`. This is not a production role-management design. See ADR-0021.
- **Approved product roles:** Passenger (journey search and travel-option review; app role `passenger`), Operator (manage own scoped train schedules/fares/availability; app role `operator`), and Admin (manage users, operators, and allowlisted system configuration; app role `admin`). Operator functionality and production management UI remain future scope; `/admin` proves server-side role enforcement, and the temporary dashboard only demonstrates role assignment. See accepted ADR-0013, ADR-0019, ADR-0020, and ADR-0021.
- **Authentication library:** Better Auth is selected and used for Steps 1–3 signup, email/password sign-in, sign-out, persistent sessions, and server-side `passenger`/`operator`/`admin` enforcement. It is not an identity provider; sign-in methods beyond email/password, external providers, email verification, recovery, Operator functionality, and email delivery remain undecided.
- **Future session invariant:** preserve the approved BFF, opaque `Secure`/`HttpOnly` session-cookie, server-side session/token-management, refresh rotation/revocation, conditional JWT, and server-side RBAC design in ADR-0014 for future privileged flows. Steps 1–3 use Better Auth's session cookie in the web application; the final BFF/API topology and cookie/CORS/CSRF settings remain open.
- **Future authorization:** deny by default, enforce Operator scope server-side, separate Admin user/configuration privileges from operational data, audit privileged changes, and prevent self-escalation. Do not build unused Operator/Admin permission UI now. The temporary dashboard role page is an explicit exception and must be administrator-only, audited, and protected against self-escalation/last-admin removal before shared or production use.
- Any authentication addition requires explicit privacy, retention, recovery, abuse, and security requirements. RFC 9700 is the security baseline for OAuth integrations.

### External services and payment

- **MVP:** no Bangladesh Railway/Rail Sheba API, real-time source, payment processor, email/SMS service, analytics service, or authentication service.
- Search uses only the bundled static fixtures. No payment form or fake payment success state is permitted.
- **Future Railway source:** only after a lawful/authorized interface and data-quality contract are known; implement behind the journey-data-source boundary and retain the independent-product disclosure.
- **Future payment:** SSLCOMMERZ Hosted Checkout is the approved preferred direction, not an approved integration or merchant contract. Server-side initiation/transaction validation, webhook authentication, settlement/refund responsibilities, and compliance scope remain open. Never store raw credentials; hosted checkout does not itself establish PCI compliance.
- **Future email:** use a transactional email service, but do not select a vendor until deliverability, data handling, regional availability, sender-domain control, cost, and operational requirements are compared. No email is sent in the MVP.
- Operational observability may be provided by the hosting platform, but configure it to exclude passenger values and form/request bodies.

### Caching and file storage

- Use CDN/browser caching for hashed immutable JS/CSS/font/image assets.
- Keep route/date search responses uncached at the application/CDN layer in the MVP; do not place passenger details in URLs or cached responses.
- Use a read-only fixture catalog as the source for result data. No Redis or distributed cache is needed.
- No file upload, ticket PDF, image receipt, or passenger document exists in the MVP, so no object storage is selected.
- If future server-side caches or file storage are required, specify keys, invalidation, encryption, access controls, TTL, and retention before enabling them.

### Deployment and scaling

- Selected: two separate Vercel projects, one for the Next.js frontend and one for the TypeScript API, with independent deployment and rollback boundaries.
- Vercel project regions, domains, frontend/API origin and routing, repo roots, API framework/runtime, preview access, and cross-project environment configuration remain open. CI provider, repository host, and release owners also remain open.
- Begin with one stateless app instance or the managed provider's standard low-cost deployment. Scale horizontally only when measurements or availability goals require it.
- If running several Next.js instances with server-side caching/ISR, coordinate the cache across instances or avoid that cache; local disk caches are per-instance.
- Atlas region/tier, network allowlisting/private connectivity, database users, connection reuse/pooling, backups, and restore procedures are future concerns tied to approved persistence requirements, not MVP preconditions.
- No Redis or background-job system is part of the MVP. Future email retries, reconciliation, or other asynchronous work require a separately approved delivery/retry design and infrastructure decision.

## Performance and accessibility fit

- Use server-rendered/static UI where practical and keep browser JavaScript limited to interactive search and review flows.
- Prefer optimized local assets and avoid unnecessary third-party scripts; they complicate privacy, reliability, and Lighthouse scores.
- Validate the mobile Lighthouse score against the release configuration in the approved requirements, not an unrepeatable single manual run.
- Framework choice does not guarantee WCAG conformance; semantic markup, keyboard testing, contrast checks, and bilingual layout review remain required.

## Open stack decisions

1. Select the backend API framework/runtime, shared repository layout/build strategy, and exact Node.js/Next.js/shadcn setup.
2. Confirm deployed MongoDB Atlas connection/session settings and the auth data-retention policy. Transactional email remains future-only; the journey flow remains non-transactional.
3. Configure the two Vercel projects: repo roots, region, domains, preview access, API origin/routing, CORS allowlist, and health checks.
4. Decide the final Better Auth deployment/topology, session persistence, cookie behavior, BFF/API interaction, origin/CSRF protections, additional identity methods, and whether Operator/Admin accounts are needed.
5. Select the transactional email provider and define sender identity, templates/locales, delivery failure/retry behavior, data handling, and ownership.
6. Resolve SSLCOMMERZ merchant callback-authentication/signature behavior, server-side verification, idempotency, and reconciliation before any payment integration.
7. Decide Atlas region/tier, network access from Vercel, app-specific database roles, connection lifecycle, backup/restore, and whether persistence enters a later MVP revision.
8. Confirm passenger-detail fields/clear lifecycle, localization, browser matrix, package manager, CI, and test-tool versions before implementation planning.

## Sources

- [Next.js Route Handlers](https://nextjs.org/docs/app/getting-started/route-handlers) — route handlers and caching behavior.
- [Next.js self-hosting](https://nextjs.org/docs/app/guides/self-hosting) — Node/Docker deployment, reverse proxy, static assets, cache behavior, and multi-instance coordination.
- [MongoDB data modeling](https://www.mongodb.com/docs/manual/data-modeling/) — embedding, references, and modeling around access patterns.
- [MongoDB schema validation](https://www.mongodb.com/docs/manual/core/schema-validation/) — required fields, types, and value constraints for flexible-schema collections.
- [MongoDB atomicity and transactions](https://www.mongodb.com/docs/manual/core/write-operations-atomicity/) and [transactions](https://www.mongodb.com/docs/manual/core/transactions/) — single-document atomicity and multi-document transaction behavior.
- [MongoDB unique indexes](https://www.mongodb.com/docs/manual/core/index-unique/) — database-enforced uniqueness for concurrent whole-run seat claims and idempotency keys.
- [MongoDB Atlas cluster security](https://www.mongodb.com/docs/atlas/setup-cluster-security/) — TLS, network access, database authentication, and shared responsibility.
- [MongoDB TTL indexes](https://www.mongodb.com/docs/manual/core/index-ttl/) — delayed cleanup behavior; not suitable as the mechanism that releases an expiring hold.
- [MongoDB Relational Migrator](https://www.mongodb.com/docs/relational-migrator/) — optional assistance mapping supported relational sources; migration planning and validation remain application responsibilities.
- [SQLite: Appropriate Uses](https://www.sqlite.org/whentouse.html) — embedded/local storage strengths and client/server database trade-offs.
- [IETF RFC 9700](https://www.rfc-editor.org/rfc/rfc9700.html) — OAuth 2.0 security best current practice for any later identity integration.
- [shadcn/ui Next.js installation](https://ui.shadcn.com/docs/installation/next) — frontend component setup; component selection and dependencies remain implementation decisions.
- [Vercel Node.js Functions](https://vercel.com/docs/functions/runtimes/node-js) — TypeScript API deployment options; API framework/runtime not yet selected.
- [Vercel CORS guidance](https://vercel.com/kb/guide/how-to-enable-cors) — cross-origin behavior and exact-origin policy considerations.
- [Vercel Services](https://vercel.com/docs/services) — documented alternative to multiple projects; the owner selected separate projects.
- [Better Auth session management](https://better-auth.com/docs/concepts/session-management) and [MongoDB adapter](https://better-auth.com/docs/adapters/mongo) — session/database behavior to evaluate against the approved opaque-cookie architecture.
- [Better Auth Next.js integration](https://better-auth.com/docs/integrations/next) — framework integration reference, not a decision to host auth in the frontend.
- [Better Auth email](https://better-auth.com/docs/concepts/email) — provider-neutral transactional email integration; provider not selected.
- [OWASP Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) — secure handling, non-persistence, and cache/log considerations for future session data.
- [C4 model diagrams](https://c4model.com/diagrams) — context/container abstractions.
- [W3C WCAG 2.2 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) — contrast criterion referenced by approved accessibility requirements.
