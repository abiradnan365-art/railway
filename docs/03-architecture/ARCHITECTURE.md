# System Architecture

## Status

Architecture updated to reflect the owner-approved technology baseline. Steps 1–3 authentication and the temporary dashboard/role-assignment demo are implemented. On 12 December 2026, the owner separately authorized a limited non-MVP Operator train create/list demo. Its Next.js BFF validates the Better Auth session/role and signs a short-lived internal assertion; the separate API derives creator identity and filters by owner (ADR-0022). This exception does not authorize train edit/delete, operational train management, the remaining passenger MVP, production management UI, or payment/email integration. The API scaffold currently uses Express and MongoDB; Vercel deployment adaptation, production secrets, network access, and broader API routing remain unresolved.

## Architecture summary

| Area | MVP recommendation |
|---|---|
| Application shape | Next.js + TypeScript + shadcn/ui frontend and a separate TypeScript API, deployed as two Vercel projects |
| User access | Guest journey search plus Steps 1–3 auth; temporary dashboard role-assignment demo; limited Operator-only train create/list with owner isolation outside MVP. No production management UI |
| Search data | Static, fictional fixtures served by the API for the three approved corridors |
| Persistence | MongoDB stores Better Auth records and fictional owner-scoped train demo records; no journey/passenger/booking persistence. Atlas deployment remains unverified |
| Passenger details | Keep only in browser memory during the flow; do not send to the app server, logs, analytics, cookies, or browser storage |
| Authentication and email | Better Auth and MongoDB support Steps 1–3 and web-side role checks. The train BFF verifies `operator` and signs a scoped service assertion. Transactional email remains future |
| Payments and Railway | No MVP integration or payment flow; SSLCOMMERZ Hosted Checkout is the approved future gateway direction |
| Caching | CDN/browser caching for immutable versioned assets; no application caching for search or passenger data |
| File storage | None for the MVP |
| Deployment | Separate frontend and API Vercel projects; domains, regions, API routing, CORS, and project configuration remain open |
| MVP infrastructure | No Redis, queue, or background-job infrastructure |
| Future extension | Isolate journey-data access behind a narrow source boundary; model an itinerary as ordered legs so later sources and multi-train journeys can be added without implementing them now |

This architecture deliberately does not create booking, seat-inventory, payment, or ticket services. The passenger journey remains non-transactional. The train exception persists only fictional train demo records and does not change journey fixtures, inventory, or the passenger flow.

## Approved system roles and access boundaries

The project recognizes three application roles. Steps 1–3 add account authentication with a server-assigned `passenger` default, server-side `operator`/`admin` role records, and `admin` route enforcement. The temporary dashboard role page remains a non-admin-only demo. Separately, `/dashboard/trains` and the API support only Operator train create/list with creator ownership; this non-MVP exception is not operational management. The journey flow remains available without an account.

| Role | MVP status | Responsibilities and approved future permissions | Explicit boundary |
|---|---|---|---|
| **Passenger (application role `passenger`)** | Steps 1–3 account signup/sign-in/sign-out and `/account`, plus guest journey search. | Create a sample account; sign in with email/password; manage the session; search supported sample journeys, compare train/class details, choose a listed available sample class, enter only approved demo fields, and review the journey. | Roles are not self-assigned at signup or sign-in. The temporary dashboard demo can change roles after a server-validated session; this is not production authorization. No real seat assignment, reservation, payment, ticket, cancellation, refund, or Operator/management controls. Sample availability is not live or reservable. |
| **Operator (application role `operator`)** | Server-assigned role; owner-authorized non-MVP demo permits creating fictional train records and listing only records created by the current Operator. | Future: edit/delete and operational train schedule/fare/availability management under separately approved requirements. | Cannot set creator identity, read another Operator's records, manage users/operators/configuration, or access passenger/payment/booking data. Cannot imply official affiliation or live Railway integration. |
| **Admin (application role `admin`)** | Server-side role check protects `/admin`; temporary dashboard role assignment is not admin-only. No production management UI or privilege operations. | Future: manage user and Operator accounts, role assignment/deactivation, operator-to-user scope, and explicitly allowlisted system configuration. | No implicit access to passenger PII, payment credentials, booking/seat inventory, or editing operator schedules/fares; these require separate, explicit permissions and audit controls. No self-granted privilege escalation in production. |

Future authorization should default to deny and least privilege. Operator writes must be scoped server-side to the assigned operator, not trusted from a submitted operator ID. Admin identity/role changes and configuration changes should be auditable, protected against self-escalation, and require stronger authentication appropriate to the eventual threat model. The exact approval/publishing workflow, admin configuration allowlist, delegation, and exceptional access remain future requirements; these are not silently assumed by the MVP. The temporary dashboard role page is an explicit non-MVP exception: any signed-in account can change roles, including its own, and there is no audit log. It must be replaced with an administrator-only guard, audited changes, and self-escalation/last-admin safeguards before shared or production use.

Operator/Admin-managed production data is distinct from the current static fictional fixtures. The owner-authorized public catalog exception may publish station names from the fictional Operator demo collection and route-matched train summaries; it does not expose the owner-scoped management API or other stored fields. Search suggestions are not restrictive: users can submit any typed station names, matched case-insensitively. Future management capability must not make the MVP appear connected to Bangladesh Railway, convert demo values into live data, or relax the project's independent-product disclosure.

## Future booking/inventory design recommendation

The following is a proposed future-state baseline for owner approval, not a Bangladesh Railway policy and not part of MVP implementation:

- **Inventory scope:** reserve a physical seat for the entire dated train run. Do not reuse the seat for non-overlapping journey segments until a reliable, authorized source and approved policy establish segment reuse. This is conservative and may understate availability, but avoids introducing undocumented seat-reuse behavior.
- **Seat assignment:** the application/service assigns a seat from the selected class; the passenger does not select a coach/seat in the first transactional design. If an authorized operator integration later owns allocation, that source is authoritative and this service must not maintain competing inventory.
- **Availability:** count in-service seats in the selected class whose service-run occupancy is unclaimed. The result is a momentary estimate; the hold transaction rechecks and claims inventory atomically.
- **Concurrency:** one active occupancy claim per `(serviceRunId, seatId)`, enforced with a MongoDB unique index. Create the booking hold and all selected-seat claims in one transaction. Duplicate claim is a conflict, not a success or a reason for unbounded retries.
- **Hold:** proposed initial duration is 10 minutes from successful hold commit, with no silent extension on retries. This is an engineering proposal only; confirm it against an eventual payment-provider deadline and approve before implementation. Expiry is enforced by conditional state transition and claim release, not by TTL deletion.
- **Lifecycle:** keep booking state separate from payment-attempt state. A verified payment can confirm only a live hold. A late successful payment after expiry enters reconciliation; it must not reclaim or confirm a seat already released.
- **Identifiers:** use immutable internal IDs as primary identifiers. Keep source-scoped external station/service IDs as optional mappings with provenance and effective dates. Do not use station labels or train numbers alone as database keys; no stable current official identifier catalogue/API was verified.
- **Passenger data:** MVP persists none. For a future real booking, propose per-passenger name only if required by the authorized provider; add passenger category only if fare/eligibility requires it; collect one booking-level contact method only if required for delivery/notifications. Do not collect NID/passport, birth date, address, gender, or payment credentials by default. Exact mandatory fields must come from an authorized current contract and privacy/legal review.
- **Retention:** no retention period is invented. Keep passenger details separate/restricted and delete or anonymize after the approved operational/legal need ends; retain booking/payment evidence only for a documented legal, accounting, or dispute purpose. Define backup expiry and deletion behavior before persistence.

These recommendations favor fail-closed inventory correctness and data minimization over maximum seat utilization or convenience. They remain pending approval because official Bangladesh Railway seat reuse, passenger-field, payment, and retention policies are not established in the research record.

## C4 system context

The independent demonstration is used by a guest passenger. Bangladesh Railway and payment services are shown as relevant external systems but have **no connection** to the MVP. All schedule, fare, and availability values are static fictional demonstration data.

```mermaid
C4Context
    title System Context - Railway Booking Demonstration
    Person(passenger, "Guest passenger", "Searches a sample corridor, enters approved demo details, and reviews the journey.")
    System(demo, "Independent Railway Booking Demonstration", "Displays fictional schedules, fares, and availability; ends at final review.")
    System_Ext(railway, "Bangladesh Railway", "Real-world operator and reference domain; not affiliated or integrated.")
    System_Ext(payment, "SSLCOMMERZ", "Approved preferred future gateway direction; no MVP connection.")
    Rel(passenger, demo, "Uses", "HTTPS")
```

Bangladesh Railway and SSLCOMMERZ have no relationships/flows to the demonstration system in the diagram because the MVP must not call them.

## C4 container diagram

The frontend and API are separate deployables and separate Vercel projects. The Next.js frontend owns presentation, Better Auth sessions/role checks, and the same-origin train BFF. The TypeScript API owns read-only journey search and its fixtures, plus the narrow owner-scoped train persistence exception. The current API scaffold uses Express; its production Vercel adapter and origin remain unresolved. MongoDB stores auth records and fictional train demo records; journey/passenger/booking data remains unpersisted.

```mermaid
C4Container
    title Container Diagram - Railway Booking Demonstration
    Person(passenger, "Guest passenger", "Uses the journey search and final-review flow.")
    System_Boundary(demo, "Independent Railway Booking Demonstration") {
        Container(browser, "Passenger web UI", "Browser", "Search, journey/class selection, bilingual forms, passenger-detail state, and final review.")
        Container(frontend, "Frontend", "Next.js + TypeScript + shadcn/ui; Vercel Project 1", "Passenger UI and rendering; does not own journey-search business logic.")
        Container(api, "API", "TypeScript API; Vercel Project 2", "Public read-only search contract and fixtures; internal BFF-only train create/list.")
        ContainerDb(fixtures, "Static fictional journey fixtures", "Read-only data bundled with the API project", "Three approved corridors; fictional schedules, fares, classes, and availability.")
    }
    ContainerDb(atlas, "MongoDB", "MongoDB", "Better Auth records and fictional owner-scoped train demo records; Atlas deployment TBD.")
    System_Ext(email, "Transactional email provider", "Future only; provider not selected.")
    System_Ext(payment, "SSLCOMMERZ Hosted Checkout", "Approved preferred future payment direction; no MVP connection.")
    Rel(passenger, browser, "Uses", "Browser")
    Rel(browser, frontend, "Loads UI", "HTTPS")
    Rel(frontend, api, "Submits public route/date search; internal train BFF calls carry a short-lived signed assertion", "HTTPS")
    Rel(api, fixtures, "Reads matching fixtures", "In-process, read-only")
    Rel(frontend, atlas, "Reads/writes Better Auth account and session records", "TLS")
    Rel(api, atlas, "Reads/writes owner-scoped fictional train demo records", "TLS")
    Rel_D(api, email, "Future transactional messages only", "HTTPS")
    Rel_D(api, payment, "Future hosted checkout only", "HTTPS")
```

The fixture catalog is packaged with the API project, not an independently deployed database. Passenger details remain in browser memory and are not sent to the API. Better Auth runs in the web application; broader production session topology remains subject to deployment review.

## Component responsibilities

| Component/module | Responsibility | MVP boundary |
|---|---|---|
| Passenger UI | Accessible, mobile-first screens; journey search; selection; approved passenger fields; final review; demo disclosures. | Next.js frontend using shadcn/ui components where appropriate. Components still require project-level accessibility and localization review. |
| Localization | English default, Bangla/English message catalogs, language switcher, preserving current form state during a language change. | Fixed UI strings are translated. Train/station names and the reviewed Bangla final notice remain content decisions. |
| Journey search API | Validate origin, destination, and date; call the search module; return matching sample results. | Separate TypeScript API project; read-only, receives no passenger details, and never calls Railway. Public origin and frontend routing are unresolved. |
| Operator train BFF | Verify Better Auth session and `operator` role; enforce same-origin POST; sign a short-lived route-scoped assertion and proxy create/list. | Non-MVP exception only; no browser-visible service assertion or shared secret. |
| Operator train API | Verify the internal assertion, derive creator, validate train input, persist timestamps, and list only the verified owner's records. | Non-MVP fictional-data exception; edit/delete and operational rules remain unimplemented. |
| Journey search module | Apply the approved single-train matching rules to a date and ordered stop list; return zero or more results. | No seat allocation, booking hold, availability guarantee, or multi-train routing. |
| Journey data-source boundary | Narrow read-only contract for retrieving candidate journeys. | Implemented by the static fixture catalog only. Future external adapters are not implemented. |
| Static fixture catalog | Hold versioned, fictional route, train labels, schedule times, classes, sample fares, and sample availability. | Bundled with the API project; changes require review and demo labels; no scraping or live synchronization. |
| Final-review state | Keep selected journey and the approved passenger-detail fields in temporary browser memory; render the exact notice. | No booking command, database write, payment request, ticket generation, or server-side persistence. |
| Shared cross-cutting policies | Demo labeling, input validation, locale handling, privacy-safe logging, response/cache behavior. | No sensitive passenger or payment details in logs, telemetry, cookies, or persistent browser storage. |
| Authentication | Better Auth provides current session and role checks in the web application; API calls for the train exception use a signed service assertion. | Steps 1–3 auth are implemented. Broader production identity/session/API topology remains unresolved. |

The future data-source boundary is intentionally narrow. It is not a generic plugin framework and does not authorize or imply access to an official railway API.

## Major data flows

### Journey search

```mermaid
sequenceDiagram
    actor Passenger
    participant Browser as Passenger browser
    participant Frontend as Next.js frontend
    participant API as TypeScript API
    participant Search as Journey search module
    participant Fixtures as Static fictional fixtures
    Passenger->>Browser: Select corridor/date and submit search
    Browser->>Frontend: Load UI
    Frontend->>API: Search request (route/date only; origin/proxy TBD)
    API->>Search: Validate and normalize search
    Search->>Fixtures: Read matching fixture journeys
    Fixtures-->>Search: Ordered stops, fictional schedule/class/fare/availability
    Search-->>API: Matching single-train results
    API-->>Frontend: Search results with demo labels
    Frontend-->>Browser: Render results
    Browser-->>Passenger: Display results or no-results state
```

The app must return only fixture matches. Search responses are not treated as live inventory and must not be cached in a way that can return a different route/date result.

### Selection and final review

1. The passenger selects a result and a sample class in the browser.
2. The browser keeps the journey selection and approved passenger-detail values in memory only. They are not submitted to the server.
3. The final review repeats those values and displays the exact English notice, or the approved Bangla translation when the passenger has selected Bangla.
4. No payment, reservation, ticket, confirmation identifier, or persistent booking record is created.
5. Clearing passenger values on completion/navigation/tab close is the recommended privacy behavior; exact lifecycle is still a decision blocker.

### Future data and transaction flows

Future multi-train searches, real Railway data, user accounts, and payment are separate capabilities requiring explicit requirements, authoritative access agreements, security/privacy review, and new ADRs. SSLCOMMERZ Hosted Checkout is the approved preferred future payment direction recorded in ADR-0015; it is not an approved integration or implicit in the current container diagram.

For a future independently operated booking service, the proposed whole-run model treats each physical seat as one exclusive resource per dated train run. A service-run/class availability read is advisory; the hold command performs an atomic claim protected by a unique `(serviceRunId, seatId)` index. Payment is an external side effect and never runs inside the database transaction. A late payment success after hold expiry is reconciled without restoring a released seat.

### Future SSLCOMMERZ payment flow (not MVP)

The following is a provider-informed design proposal only. It depends on a separately approved booking/hold service, persistence, API contract, merchant onboarding, and current SSLCOMMERZ contract review.

1. The server creates a local payment attempt for a valid booking/hold, computes the exact amount in BDT from trusted server data, persists a unique merchant transaction ID, then requests a hosted checkout session server-to-server.
2. The browser redirects to SSLCOMMERZ's hosted payment page. The application does not collect card, wallet, PIN, CVV, or OTP credentials.
3. SSLCOMMERZ may send an IPN to the configured listener and redirect the passenger to a success, failure, or cancellation return. These are untrusted notifications/navigation paths, not proof of payment.
4. The server validates the transaction with SSLCOMMERZ's Order/Transaction Validation API and matches the verified transaction ID, merchant/store, booking reference, amount, and currency to the local attempt.
5. Apply one idempotent state transition. A verified success confirms only a still-valid booking hold; definitive verified failure/cancellation follows the separately approved hold policy. Unknown or late outcomes remain pending/reconciliation-required and never restore released inventory.
6. Refund requests require a separately approved cancellation/refund decision and server-side authorization. Persist a unique refund identity; treat a refund API acceptance/processing response as pending, then verify its terminal status through the provider's refund-query flow.

The public SSLCOMMERZ Integration API guide documents an IPN POST followed by a server-side transaction-validation call. The reviewed guide does not document an IPN signature scheme. Before integration, obtain the current merchant-specific callback-authentication contract. Do not invent a signature format or rely on IP allowlisting as the sole verification; if the selected API documents a signature, validate it in addition to the server-side transaction lookup. See accepted future direction [ADR-0015](decisions/ADR-0015-sslcommerz-future-payment-gateway.md) for record, failure, refund, and reconciliation requirements.

## Caching, storage, and privacy

- Package fictional fixtures with the application as immutable, versioned data. Do not cache request-specific search responses at a shared CDN.
- Cache hashed static assets and non-personal public UI resources at the CDN/browser layer. Do not put passenger details or final-review state into shared caches.
- Do not use cookies, local storage, session storage, server sessions, database rows, logs, or analytics for passenger details in the MVP.
- If an API response ever contains personal data in a later stage, require explicit retention and access rules and disable shared caching (for example, `Cache-Control: no-store`).
- No user file upload or downloadable ticket exists in the MVP; therefore no object/file-storage service is needed.
- Future private document storage would require separate approval of document types, encryption, access controls, retention, deletion, and data residency.

The separate API must return `Cache-Control: no-store` for search and owner-scoped train responses and must not enable shared caching. Do not rely on Next.js Route Handler cache defaults: journey search is owned by the separate API project, not the frontend.

## Deployment and scalability

### MVP deployment baseline

- Deploy the Next.js + TypeScript + shadcn/ui frontend and the separate TypeScript API as two independent Vercel projects. This topology is selected; project accounts, repository roots, domains, regions, and project settings are not configured.
- Keep the passenger journey flow stateless: the API reads bundled fixtures and journey selection/passenger details remain in browser memory. Steps 1–3 auth and the separately authorized train demo are documented persistence exceptions.
- The current API scaffold uses Express; validate the Vercel deployment adapter, public API base URL, direct-search routing/CORS, preview-origin behavior, and health-check strategy before deployment. Train create/list already uses the same-origin web BFF.
- Configure TLS, security headers, request-size limits, and environment-specific variables separately for each project. No secret belongs in the frontend build or browser bundle.
- MongoDB is used for Better Auth records and the train demo. MongoDB Atlas remains unconfigured and unverified; no Atlas cluster or production database infrastructure is authorized by this decision.
- Do not add Redis, queues, cron-based work, or other background-job infrastructure to the MVP.

### Growth path

- Add stateless application instances behind a load balancer when observed traffic or availability goals require it.
- If future server-side Next.js caching/ISR is introduced across multiple instances, configure and test a shared cache handler or disable shared page/data caching; default per-instance disk caches can diverge.
- Before deploying current MongoDB persistence to Atlas, decide region/tier, Vercel-to-Atlas network access, database users/least privilege, connection lifecycle/pooling, backups, restore procedures, and data residency. This does not authorize journey or booking persistence.
- Scale the modular monolith as one unit until measured load, team boundaries, deployment independence, or fault isolation justify extracting a service.
- No request-volume, availability, recovery-time, or recovery-point objective has been approved; do not claim a capacity or uptime target.

## Security and failure considerations

- Search is public and read-only; validate route/date values against the fixture, bound request size, and rate-limit at the edge if abuse is observed or the host requires it.
- Passenger details are sensitive user-provided data even in a demo. Keep them out of network requests, URLs, logs, telemetry, browser persistence, and shared caches.
- The final-review message is informational and must never be treated as a state transition to a real booking.
- Static data may be stale or fictional; label each relevant value at point of use and identify the experience as independent.
- No official timetable, class, fare, availability, seat allocation, identity, cancellation, or refund rule is implemented.
- Future authentication, payment, or railway-data integration requires threat modeling and provider/source-specific security review.

## Architecture decision records

| ADR | Recommendation |
|---|---|
| [ADR-0001](decisions/ADR-0001-modular-monolith.md) | Keep the API internally modular; the frontend and API are separate deployables, not microservices. |
| [ADR-0002](decisions/ADR-0002-nextjs-typescript.md) | Use Next.js App Router, TypeScript, and shadcn/ui for the frontend; use a separate TypeScript API. |
| [ADR-0003](decisions/ADR-0003-no-database-mvp-mongodb-later.md) | No journey/booking database; MongoDB is used for Steps 1–3 auth and the separately authorized fictional train demo. |
| [ADR-0004](decisions/ADR-0004-guest-authentication.md) | Superseded for Steps 1–3 by ADR-0017/ADR-0018/ADR-0019/ADR-0020: account signup, sign-in, sign-out, sessions, and role enforcement with Better Auth. The original guest-only decision is historical. |
| [ADR-0005](decisions/ADR-0005-no-external-integrations.md) | No Railway or payment integration in MVP. |
| [ADR-0006](decisions/ADR-0006-caching-and-file-storage.md) | Cache immutable assets only; no passenger-data/file storage. |
| [ADR-0007](decisions/ADR-0007-deployment-and-scaling.md) | Deploy the frontend and API as two Vercel projects; deployment topology accepted, operational details open. |
| [ADR-0008](decisions/ADR-0008-extensible-journey-model.md) | Keep ordered journey legs and a replaceable read-only data-source boundary. |
| [ADR-0009](decisions/ADR-0009-whole-run-seat-inventory.md) | Prefer whole-run exclusive seat inventory and server assignment until segment reuse is verified and approved. |
| [ADR-0010](decisions/ADR-0010-booking-hold-payment-lifecycle.md) | Separate booking and payment states; use bounded holds, idempotency, and reconciliation. |
| [ADR-0011](decisions/ADR-0011-internal-and-source-identifiers.md) | Use immutable internal IDs and provenance-aware optional external identifier mappings. |
| [ADR-0012](decisions/ADR-0012-passenger-data-minimization-retention.md) | Minimize and isolate future passenger data; leave retention periods unset until verified obligations are known. |
| [ADR-0013](decisions/ADR-0013-system-roles-and-access-boundaries.md) | **Accepted:** Passenger, Operator, and Admin boundaries. Steps 1–3 assign `passenger` by default and support server-side `operator`/`admin` role records; only the narrow train create/list demo is separately authorized. |
| [ADR-0014](decisions/ADR-0014-future-authentication-token-strategy.md) | **Accepted future architecture:** BFF, opaque session cookie, server-side sessions, and RBAC. Steps 1–3 use Better Auth in the web app; broader token/API topology remains open. |
| [ADR-0015](decisions/ADR-0015-sslcommerz-future-payment-gateway.md) | **Accepted future direction:** SSLCOMMERZ Hosted Checkout; verification/webhook details and all payment implementation remain future-only. |
| [ADR-0016](decisions/ADR-0016-separate-vercel-projects.md) | **Accepted:** Separate Vercel projects for the Next.js frontend and TypeScript API. |
| [ADR-0017](decisions/ADR-0017-passenger-account-signup-step-1.md) | **Accepted and implemented:** Step 1 passenger signup with Better Auth and MongoDB. The default role was changed to `user` in Step 3 and restored to `passenger` by ADR-0020. |
| [ADR-0018](decisions/ADR-0018-passenger-sign-in-step-2.md) | **Accepted and implemented:** Step 2 email/password sign-in; accessible validation; generic invalid-credential errors. Session-aware header, sign-out, protected routes, and role enforcement were superseded by ADR-0019; role names were updated by ADR-0020. |
| [ADR-0019](decisions/ADR-0019-session-auth-and-role-enforcement.md) | **Accepted and implemented:** Step 3 signup/sign-in/sign-out, persistent sessions, guest-only pages, `/account` and `/admin` guards, and auth-collection initialization. Its role names are updated by ADR-0020. |
| [ADR-0020](decisions/ADR-0020-passenger-operator-admin-roles.md) | **Accepted and implemented:** application roles `passenger` (default), `operator`, and `admin`; server-only role assignment at signup/sign-in; legacy `user` treated as `passenger`. Its “no role-management UI” statement is narrowed only by ADR-0021's temporary demo. |
| [ADR-0021](decisions/ADR-0021-temporary-dashboard-and-role-assignment-demo.md) | **Accepted and implemented as a temporary non-MVP demo:** public `/dashboard` preview; session-required, non-admin-only `/dashboard/roles`; server-validated role assignment to Better Auth. |
| [ADR-0022](decisions/ADR-0022-owner-scoped-operator-train-demo.md) | **Accepted and implemented as a limited non-MVP exception:** fictional train create/list through a Better Auth-protected BFF, with API-derived creator identity and owner-filtered listing. Edit/delete and operational management remain out of scope. |

ADR status indicates whether a design decision is accepted or proposed; no ADR by itself authorizes implementation. Future payment remains outside the approved MVP.

## Architecture-stage blockers

1. Passenger-detail fields, validation, and exact in-memory clearing lifecycle.
2. Whether train names/numbers are fictional or actual identifiers paired with fictional schedules.
3. Corridor directions, intermediate stops, supported dates, and overnight-arrival rules.
4. Sample class vocabulary and zero-availability behavior.
5. Approved Bangla final-review text and localization behavior for station/train labels.
6. Vercel project configuration, regions, domains, repository roots, API framework/runtime, API origin/routing, CORS, data residency, expected traffic, availability and recovery goals.
7. Supported browsers, viewport matrix, and pinned Lighthouse/Chrome configuration.
8. Production MongoDB Atlas connectivity, auth data retention, and transactional email remain open; Steps 1–3 auth are implemented but not production-approved.
9. Whether the proposed whole-run, server-assigned seat model is acceptable for any future first transactional release.
10. Whether the proposed hold duration and late-payment handling fit SSLCOMMERZ's current contract and approved product policy; confirm IPN authentication, validation, refund, and reconciliation behavior.
11. Which current authorized source, if any, defines station/service identifiers and mandatory passenger fields.
12. Applicable jurisdictional, provider, accounting, and dispute retention requirements before future persistence.
13. Better Auth production session persistence, opaque-cookie behavior, BFF/API interaction, and cookie/CSRF/CORS policy for two project origins. Steps 1–3 run the handler in the web app.
14. Transactional email provider, sender domain, templates/locales, delivery/retry handling, and privacy/retention rules.
15. SSLCOMMERZ merchant-specific callback authentication, signature (if any), server-side validation, retry/acknowledgement behavior, and reconciliation ownership.
16. Before the temporary dashboard is shared or productionized: administrator-only role access, audited role changes, self-escalation and last-administrator safeguards, CSRF/rate-limit review, and separate approval/design for the remaining modules.

## References

- [Next.js Route Handlers](https://nextjs.org/docs/app/getting-started/route-handlers)
- [Next.js self-hosting](https://nextjs.org/docs/app/guides/self-hosting)
- [shadcn/ui Next.js installation](https://ui.shadcn.com/docs/installation/next)
- [Vercel Node.js Functions](https://vercel.com/docs/functions/runtimes/node-js)
- [Vercel CORS guidance](https://vercel.com/kb/guide/how-to-enable-cors)
- [Better Auth session management](https://better-auth.com/docs/concepts/session-management)
- [Better Auth MongoDB adapter](https://better-auth.com/docs/adapters/mongo)
- [MongoDB Atlas cluster security](https://www.mongodb.com/docs/atlas/setup-cluster-security/)
- [Vercel Projects and Services](https://vercel.com/docs/services)
- [C4 model diagrams](https://c4model.com/diagrams)
- [MongoDB data modeling](https://www.mongodb.com/docs/manual/data-modeling/)
- [MongoDB schema validation](https://www.mongodb.com/docs/manual/core/schema-validation/)
- [MongoDB atomicity and transactions](https://www.mongodb.com/docs/manual/core/write-operations-atomicity/)
- [MongoDB transactions](https://www.mongodb.com/docs/manual/core/transactions/)
- [IETF RFC 9700: OAuth 2.0 Security Best Current Practice](https://www.rfc-editor.org/rfc/rfc9700.html)
- [OWASP Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)
- [WCAG 2.2 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)
