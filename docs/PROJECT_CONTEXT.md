# Project Context

> **Status:** Review snapshot updated 12 December 2026. Steps 1–3 authentication and temporary dashboard/role-assignment demo are implemented. The owner separately authorized and implemented a limited Operator train demo: create a fictional train record and list only the current Operator's records through a Better Auth-protected BFF and the separate API. The public journey catalog is additionally authorized to publish distinct station names from that demo collection and merge static fixtures with public summaries of case-insensitive route matches. `/search` uses those names as suggestions but accepts any typed station name; a visitor can select one displayed summary on-page only. The remaining passenger MVP and production Operator management remain out of scope.
> **Authority:** The source documents under `docs/` remain authoritative. This file is a navigation and decision summary only; it does not replace, extend, or approve any requirement.
> **Implementation:** Steps 1–3 authentication were authorized and implemented in `web/`. A temporary dashboard/role-assignment demo was authorized on 11 December 2026 (ADR-0021). A separate, non-MVP Operator train-record create/list demo was authorized on 12 December 2026 (ADR-0022); its route-matched public catalog projection was separately authorized on 12 December 2026. Operator editing/deletion, production management, the remaining passenger MVP, booking, payment, and production infrastructure remain unauthorized.

## 1. Product in one paragraph

An independent Bangladesh railway booking-flow demonstration with passenger account signup and sign-in. A passenger searches one of three sample corridors (Dhaka–Chattogram, Dhaka–Sylhet, Dhaka–Rajshahi), reviews fictional schedules, classes, fares, and availability, selects a train and class, enters only approved demonstration passenger details, and reaches a final review. The flow ends with an explicit notice that no ticket, payment, reservation, or Bangladesh Railway booking exists. The product is not affiliated with Bangladesh Railway and must never present sample data as live or official.

Business objectives:

1. Demonstrate an understandable search-to-final-review passenger flow.
2. Show realistic corridor and train/class structure without misrepresenting fictional values as current Railway information.
3. Keep the independent, non-affiliated status visible on every core screen.
4. Demonstrate bilingual, accessible, responsive, and mobile-performant delivery.

## 2. Source-of-truth map

| Area | Canonical documents |
|---|---|
| Discovery, domain evidence, business rules | `01-discovery/PROJECT_OVERVIEW.md`, `DOMAIN_RESEARCH.md`, `BUSINESS_RULES.md` |
| Requirements, stories, MVP boundary | `02-requirements/REQUIREMENTS.md`, `USER_STORIES.md`, `MVP_SCOPE.md` |
| Architecture and decisions | `03-architecture/ARCHITECTURE.md`, `TECH_STACK.md`, `decisions/ADR-0001`–`ADR-0022` |
| Future data model and transactions | `04-database/DATABASE_DESIGN.md`, `ER_DIAGRAM.md`, `TRANSACTION_STRATEGY.md` |
| API contract | `05-api/API_SPECIFICATION.md`, `05-api/openapi.yaml` |
| UX and design | `06-ui-ux/USER_FLOWS.md`, `WIREFRAMES.md`, `DESIGN_SYSTEM.md` |
| Security | `07-security/SECURITY_REQUIREMENTS.md`, `THREAT_MODEL.md` |
| Plan, tests, engineering readiness | `08-planning/DEVELOPMENT_ROADMAP.md`, `TESTING_STRATEGY.md`, `TEST_CASES.md`, `09-engineering/*` |

## 3. Decision-status vocabulary

Use these labels when reading the project:

- **Approved MVP decision:** confirmed by the project owner for this MVP; not a Bangladesh Railway policy.
- **Accepted technology direction:** selected for future use; it does not authorize implementation or change MVP scope.
- **Accepted future architecture:** architectural direction approved for a future capability that is not implemented now.
- **Proposed:** a recommendation awaiting owner approval.
- **Verified domain fact:** stated by a cited official source, subject to the source's date and limits.
- **Open / blocked:** a decision or evidence still required; must not be invented.
- **Out of MVP:** explicitly excluded; requires separate approval to add.

### Decision status at a glance

| Decision | Status |
|---|---|
| Static fictional data, three corridors, single-train search, final review only; account signup, sign-in, and sign-out in Steps 1–3 | Approved MVP / Steps 1–3 auth |
| No real payment, no simulated payment success, no ticket, no reservation, no confirmed booking | Approved MVP |
| Bangla and English, English default; mobile-first; WCAG 2.2 AA baseline; Lighthouse mobile ≥90 target | Approved MVP |
| Next.js + TypeScript + shadcn/ui frontend; separate TypeScript API; two Vercel projects | Approved technology baseline |
| No journey/booking database, payment, or live data in the journey flow; Steps 1–3 auth uses MongoDB | Approved MVP / Steps 1–3 auth |
| MongoDB and Better Auth used for Steps 1–3 auth; SSLCOMMERZ Hosted Checkout and transactional email future | Steps 1–3 implemented / future directions |
| Passenger, Operator, Admin role boundaries | Accepted; app roles `passenger`, `operator`, and `admin` with server-side enforcement. A limited owner-authorized Operator train create/list demo exists outside the MVP; broader Operator functionality remains future scope |
| Temporary dashboard and role-assignment demo | Authorized non-MVP exception (ADR-0021): public `/dashboard`; session-required, non-admin-only `/dashboard/roles`; server-validated role writes; no audit log. Must be tightened before shared/production use |
| BFF with opaque `HttpOnly` session cookie and server-side RBAC | Future privileged-auth architecture; Steps 1–3 use Better Auth session in web |
| Whole-run exclusive seat inventory; server-assigned seats; 10-minute hold; booking/payment state separation | Proposed future design, not approved policy |
| Passenger field list, clearing lifecycle, train identity strategy, corridor direction/stops, date range, Bangla notice, fixture owner, toolchain details | Open/blocked |

## 4. Target users and use cases

| User | MVP status | Main use cases |
|---|---|---|
| Passenger | Primary; account signup, sign-in, session, and sign-out in Steps 1–3 | Create a sample account; sign in with email/password; access `/account`; sign out; search a corridor/date; compare fictional train and class details; select an available sample class; enter approved demo details; review; read the exact non-booking notice; switch English/Bangla; recover from no-results and errors; use the flow by keyboard and on mobile |
| Sample-data curator | Internal responsibility; not an application role | Prepare and review fictional schedules, fares, availability, labels, and provenance |
| Operator | App role `operator`; owner-authorized non-MVP demo can create fictional train records and list only records created by the current Operator | Future: edit/delete and operational schedule/fare/availability management, subject to separate requirements and approval |
| Admin | App role `admin` with a server-protected demonstration route and access to a temporary dashboard preview | Access `/admin` only when the role is assigned server-side. `/dashboard` is public and `/dashboard/roles` is temporarily available to any signed-in session; no production user, operator, or configuration management is implemented |

Excluded experiences include profiles, saved travellers, email verification, password reset, social login, seat maps, real inventory, booking, payment, ticket issuance, cancellation, refunds, production Operator/Admin management, and support workflows. The temporary dashboard/role-assignment demo and limited fictional train create/list demo are separate non-MVP exceptions (ADR-0021/ADR-0022).

## 5. Confirmed MVP scope

### Included (all Must)

- Three corridors: Dhaka–Chattogram, Dhaka–Sylhet, Dhaka–Rajshahi.
- Steps 1–3 account signup with full name, email, password, and confirmation; email/password sign-in; persistent sessions; sign-out; the server assigns the `passenger` role; `operator` and `admin` are assignable only server-side; sign-in redirects to a sanitized `next` path or `/account`; `/account` requires a session and `/admin` requires the server-side `admin` role.
- Temporary non-MVP dashboard preview at `/dashboard` and session-required role assignment at `/dashboard/roles`; the server validates each role before updating the Better Auth `user` collection.
- Separately authorized non-MVP Operator demo at `/dashboard/trains`: create fictional train records and list only the signed-in Operator's own records. The API stores `createdBy` from a short-lived server-signed BFF identity; it never trusts client-supplied ownership. Edit/delete and operational train management remain future scope (ADR-0022).
- Search by origin, destination, and travel date; validation and no-results handling.
- Results with train name/number, stations, times, duration, sample classes, sample fare in BDT/৳, and sample availability.
- Single-train journeys only; ordered stops must place origin before destination.
- Selection of one listed train and one positive-availability class.
- Entry of only the owner-approved demonstration passenger fields.
- Final review showing the selected journey, class, fare/availability labels, and entered values.
- Exact English completion notice:

  > Demo booking review completed. No ticket has been booked, no payment has been processed, and no reservation has been made with Bangladesh Railway.

- Bangla/English UI, English default, language switcher preserving entered values.
- Persistent independent-demonstration disclosure and point-of-use demo labels.
- Mobile-first responsive layout; semantic HTML; keyboard operation; accessible labels/errors; WCAG 2.2 AA contrast.
- Five cold mobile Lighthouse audits per route/template, median ≥90 under a pinned configuration.
- No live Railway or payment calls; all sample data fictional and version-controlled.
- Architecture must allow future multi-leg itineraries and a replaceable journey-data source without redesigning the passenger flow.

### Excluded from MVP

Official Railway/Rail Sheba integration, live status/inventory, multi-train journeys, real or simulated payment success, payment credentials, real reservations, seat holds, ticket issuance, booking history, cancellation, rescheduling, refunds, identity checks, booking limits, seat maps/seat selection, production Operator management/edit/delete, production management interfaces, nationwide completeness, international booking, journey/booking database persistence, authentication flows outside Steps 1–3, email, Redis, and background jobs. The temporary dashboard/role-assignment demo and the limited fictional train-record create/list feature are separate non-MVP exceptions.

## 6. Architecture overview

**Shape:** a modular-monolith TypeScript API plus a separate Next.js frontend, deployed as two independent Vercel projects. The current API scaffold uses Express and MongoDB's TypeScript driver; Vercel deployment adaptation remains unresolved. This is not a microservice architecture.

**MVP containers and flow:**

1. Browser loads the Next.js frontend.
2. Frontend presents the search, results, passenger-details, review, and completion screens.
3. Frontend can request the public catalog for station suggestions and an initial matching count. Suggestions combine static fixture endpoints with distinct origins/destinations from fictional Operator records in MongoDB; free-form typed names are accepted and route matching is case-insensitive. Journey date is not applied.
4. The public catalog returns only `id`, `name`, `number`, `origin`, and `destination` for stored train matches, plus the distinct station names. It does not expose creator identity, schedules, fares, availability, status, or intermediate stops. A selected result remains in page state only; no journey, booking, passenger, or payment data is persisted.
5. Browser keeps the selected journey and approved passenger values in memory only.
6. Final review is informational; no booking command, database write, payment, or ticket is created.

**Steps 1–3 auth and temporary demos:** Better Auth and MongoDB run in the web application for account/session data and server-side role checks. `/account` requires a session and `/admin` requires `admin`. The temporary dashboard role page remains a non-admin-only demo. The separately authorized `/dashboard/trains` demo sends fictional train create/list requests through a session/Operator-verified BFF; the API accepts a short-lived signed identity, derives the owner, and scopes list queries to that creator (ADR-0022). Neither demo is part of the passenger MVP. **Explicitly disconnected from the journey flow:** transactional email, SSLCOMMERZ, Bangladesh Railway, analytics/session replay, Redis/queues/background jobs.

**Future extension path:** represent a journey as ordered legs (one leg in MVP), use immutable internal IDs for stations/services/runs, keep external source identifiers as provenance-aware mappings, and isolate fixture access behind a replaceable read-only source boundary.

**Deployment detail still open:** API framework/runtime, API origin, direct browser-to-API CORS vs same-origin proxy, preview-origin policy, regions, domains, repository roots, health checks, and operational ownership.

## 7. Technology baseline and rationale

| Layer | Selected / proposed | MVP use and rationale |
|---|---|---|
| Language | TypeScript | Type safety across frontend, API, and shared contract vocabulary |
| Frontend | Next.js App Router + React + shadcn/ui | Server-rendered/static shell, focused client components, accessible component ownership, performance fit |
| API | Separate TypeScript API on Vercel | Owns the public fixture-plus-demo-train catalog and the separately authorized owner-scoped train demo endpoints; existing scaffold uses Express and MongoDB |
| Deployment | Two Vercel projects | Independent build, deploy, and rollback while avoiding microservices |
| Data | Bundled fictional fixtures plus fictional train demo records | No live source; public catalog reads distinct station names and a bounded field projection from the existing train demo collection |
| Auth database | MongoDB | Steps 1–3 auth user/session records; no journey/booking persistence |
| Database | MongoDB | Better Auth user/session records and the authorized fictional train demo collection; no journey/booking persistence |
| Auth | Better Auth | Steps 1–3 signup/sign-in/sign-out, persistent MongoDB sessions, server-side `passenger` default, and role checks. Temporary role-assignment and owner-authorized Operator train create/list demos are non-MVP exceptions; no production management UI |
| Future payment | SSLCOMMERZ Hosted Checkout | Preferred future gateway; no MVP calls, UI, callbacks, or simulation |
| Future email | Provider-neutral transactional email | Future only; provider not selected |
| Caching | CDN/browser cache for immutable assets only; search `no-store` | Avoid caching request-specific or personal data |
| Infrastructure | No Redis, queue, scheduler, worker, or file storage | Not required by static read-only MVP |

Exact runtime versions, Vercel Express adapter, package-manager policy, repository/workspace layout, CI provider, test-tool versions, and shadcn primitives remain unselected.

## 8. Data and booking transaction understanding

**Journey flow:** there is no journey/booking database and no transaction. The public catalog supplies distinct station suggestions from fixture endpoints and fictional Operator train endpoints, and combines static fixtures with case-insensitive MongoDB route matches. Stored train results expose only `id`, `name`, `number`, `origin`, and `destination`. Availability remains fictional, not live inventory, and not reservable. No journey, booking, passenger, or payment data is persisted. Passenger details are browser-memory only, with the exact clearing lifecycle still open. Steps 1–3 auth stores Better Auth user/session records in MongoDB. Train records retain immutable `createdBy` derived from the verified Operator identity; that field is not public.

**Future conceptual model:** MongoDB collections/documents for stations; versioned train services with embedded ordered stops; dated service instances with immutable stop snapshots; coach layouts; optional fare rules and availability aggregates; bookings with embedded ordered legs and immutable fare/schedule snapshots; optional separated passenger details; payment attempts; and conditional seat occupancy claims. Internal IDs are canonical; station names and train numbers are display attributes.

**Proposed future transaction strategy:**

- A displayed availability count is advisory only.
- A hold rechecks and claims inventory atomically in a short MongoDB transaction.
- All seat claims for a booking commit or abort together.
- A unique active-claim constraint prevents double allocation.
- Booking state and payment-attempt state are separate.
- Payment-provider calls occur outside database transactions.
- Holds are bounded; 10 minutes from commit is proposed, not approved.
- Expiry uses conditional state transitions and explicit claim release, never TTL deletion as the correctness mechanism.
- Late or ambiguous payment success enters reconciliation and must not reclaim released inventory.
- Retries use idempotency keys and existing transaction identities.

**Unresolved design conflict:** the latest architecture/ADR direction prefers **whole-run exclusive seats** with a unique `(serviceRunId, seatId)` claim, while the database/transaction/ER documents still describe **segment-level claims** with `(serviceRunId, coachKey, seatKey, segmentSequence)`. Both are future-only and neither is approved policy. This must be reconciled before any booking implementation.

## 9. API and frontend responsibilities

**API contract:** public `GET /api/v1/journeys/catalog` returns distinct station suggestions and merges static fictional fixtures with public summaries of fictional MongoDB train records matching origin/destination case-insensitively; omitting both route filters returns suggestions only, and date is not applied. Public `POST /api/v1/journeys/search` remains defined over static fixtures for route/date-filtered results. Internal-BFF-only `GET` and `POST /api/v1/trains` support the owner-authorized non-MVP exception.

- Journey search is public and read-only, with no passenger or payment data.
- Train endpoints require a short-lived, HMAC-signed server-to-server assertion minted only after the web BFF verifies the Better Auth session and Operator role. The API derives `createdBy` from the assertion and filters every list by that owner.
- Request: `originStationId`, `destinationStationId`, `travelDate`; unknown properties rejected; JSON only; 4 KiB maximum.
- Success: `200` with all matching fictional single-train results, or an empty array.
- Every result identifies `dataMode: DEMONSTRATION`, `Asia/Dhaka`, and bilingual display names.
- Results include train identity, stations/times, duration, classes, BDT sample fare, and sample availability.
- Zero-availability classes and journeys remain visible but marked `UNAVAILABLE` and are not selectable.
- Errors follow RFC 9457 Problem Details with stable codes; search responses use `Cache-Control: no-store`.
- Proposed abuse limit: 60 requests/minute per trusted source IP, burst 20; not yet validated.
- No booking, hold, payment, ticket, cancellation, refund, admin, or station-list endpoint exists. Train edit/delete endpoints are not implemented.

**Frontend responsibilities:** search/result/detail/review/completion UX; station choices using the same opaque fixture IDs; validation; bilingual catalogs; in-memory flow state; persistent demo disclosure; exact completion notice; accessible and responsive behavior. Passenger values must not be sent to the API, placed in URLs, cookies, storage, logs, analytics, or shared caches.

**Still open:** API deployment adapter/origin and preview policy, API secret provisioning/rotation, train-field requiredness/business validation, and the station-choice catalog source/parity method.

## 10. Security and payment understanding

**MVP security boundary:**

- Steps 1–3 auth covers signup, sign-in, sign-out, persistent sessions, guest-only auth pages, protected `/account`, admin-only `/admin`, and server-side `passenger`/`operator`/`admin` checks. The temporary dashboard role-assignment demo remains non-admin-only and has no audit log. The separate train demo is limited to Operator create/list with owner isolation; no edit/delete, operational schedule management, journey/booking database, payment, webhook, ticket, or Railway integration is present.
- Only approved demonstration passenger fields; never payment credentials or government identifiers.
- Passenger values stay in browser memory; no API transmission or persistence.
- Server-side validation, body-size limits, safe encoding, no-store, HTTPS, security headers/CSP review, dependency/secret scanning, and safe generic errors.
- Rate limiting and global overload controls; trust client IP only from configured ingress.
- Logs exclude passenger values, request/response bodies, credentials, cookies, and tokens.
- Demo labels must remain visible at point of use; missing/corrupt fixtures or catalog storage failures fail closed.

**Payment is not in the MVP.** No payment step, success simulation, card field, callback route, or provider credential exists. Future SSLCOMMERZ Hosted Checkout is only a preferred direction: server initiates checkout with a server-computed BDT amount; the passenger pays on the hosted page; IPNs and browser returns are untrusted; the server validates the transaction through the provider API; state transitions are idempotent; booking and payment states remain separate; refunds require a separately approved policy. Merchant onboarding, API version, callback authentication/signature, settlement, refund, and reconciliation remain unresolved.

## 11. Current development progress

- **Documentation:** Stages 1–9 are present: discovery, requirements, architecture/ADRs, conceptual database, API/OpenAPI, UI/UX, security/threat model, planning/tests, and engineering standards.
- **Application code:** the homepage, Steps 1–3 authentication, protected `/account`, admin-only `/admin`, temporary dashboard/role assignment, and Operator train form/BFF are implemented in `web/`. The separate Express/MongoDB API implements authenticated owner-scoped train create/list operations and the public catalog's dynamic station list and minimal case-insensitive route lookup.
- **Root configuration:** AGENTS instructions, a web package manifest/lockfile, `.env.example`, and local Git repositories exist. `.env.local` is ignored.
- **Infrastructure:** no Vercel project, email provider, or payment merchant account has been created by the repository. Better Auth and MongoDB configuration exist for Steps 1–3 auth; the current `.env.local` points to local MongoDB, and no Atlas URI was available in the repository or environment. Atlas network access and production configuration remain external.
- **Fixtures:** no approved fictional fixture set or station catalog has been produced.
- **Readiness:** Steps 1–3 auth and the temporary dashboard/role-assignment demo were previously runtime-verified. The Operator train demo and public catalog extension pass API tests/typecheck/build and web lint/typecheck/build. MongoDB integration and Vercel deployment remain unverified; the remaining passenger MVP is not ready.
- **Authorization:** Step 1 passenger signup was authorized 6 December 2026; Step 2 sign-in and Step 3 session/role enforcement were authorized 7 December 2026; the three-role model was set 9 December 2026; the temporary dashboard demo was authorized 11 December 2026 (ADR-0021); fictional train create/list with creator ownership, public station suggestions, and a minimal route-match projection were authorized 12 December 2026 (ADR-0022). The remaining passenger MVP and broader Operator system require separate explicit owner approval.
- **Plan:** M0 decisions/toolchain → M1 foundation → M2 search contract → M3 complete guest flow → M4 quality gates → M5 release candidate. Planning estimate is roughly 36.5 / 62 / 105 person-days (low/likely/high), about 13–15 working weeks for one engineer after decisions and authorization, excluding decision latency.

## 12. Documentation conflicts, outdated text, and gaps

These are review findings, not approved changes. This summary does not resolve them; Steps 1–3 auth and both non-MVP dashboard exceptions are recorded in ADR-0019 through ADR-0022 and the canonical requirements/security documents.

| Finding | Classification |
|---|---|
| Technology baseline is approved in `TECH_STACK.md`, `ARCHITECTURE.md`, and later ADRs, but `BUSINESS_RULES.md` (O-10), `REQUIREMENTS.md` (R-TC-007, MI-012), `MVP_SCOPE.md` (constraints/blocker 9), and `PROJECT_OVERVIEW.md` still describe stack/deployment/hosting as undecided. | Outdated text in earlier-stage documents; later technology documents control |
| `API_SPECIFICATION.md` records BDT/৳, `Asia/Dhaka`, opaque station IDs, and zero-means-unavailable as owner-approved, while `MI-005`/`MI-006` and MVP blocker 5 still list date/availability decisions as open. | Decision-state drift; quietly treating theirs as approved is unsafe; reconcile explicitly |
| Whole-run inventory is recommended in `ARCHITECTURE.md`/`ADR-0009`, but `DATABASE_DESIGN.md`, `TRANSACTION_STRATEGY.md`, and `ER_DIAGRAM.md` model segment-level claims. | Unresolved future-design conflict; not MVP |
| `ADR-0006` and `ADR-0008` are marked “Proposed,” while the architecture document uses their policies as baseline recommendations; `ADR-0009`–`ADR-0012` are also proposed rather than accepted. | Status ambiguity |
| `ARCHITECTURE.md`'s ADR index omits ADR-0014 despite discussing and relying on it. | Minor index omission |
| `openapi.yaml` contains a Sinhala-script Bangla example (`ඩেমো এক্সপ্রেস`) while `API_SPECIFICATION.md` uses `ডেমো এক্সপ্রেস`. | Minor example defect |
| `THREAT_MODEL.md` repeats unresolved-blocker numbers 7 and 8. | Minor numbering defect |
| `REQUIREMENTS.md` defines `MI-001`–`MI-012`; the roadmap also references `MI-013`–`MI-021` and `TMI-001`–`TMI-003` that are not in the central requirements register. | Traceability gap |
| No approved fixture specification, station catalog, passenger-field list, or Bangla final-notice translation exists. | Content blockers |
| No root project instructions/configuration, repository, CI definition, or release owner exists. | Engineering blockers |
| ADR-0007 and ADR-0016 overlap on the two-Vercel-project decision; ADR-0004/0013/0014 overlap on roles/auth. | Redundancy, not contradiction |

## 13. Pending decisions, risks, and blockers

### Blocking MVP implementation

1. Passenger field list, validation rules, and clearing/retention lifecycle (`MI-001`, `MI-002`).
2. Train identity strategy: synthetic names/numbers or real identities paired with fictional schedules (`MI-003`).
3. Corridor directions and intermediate stops (`MI-004`).
4. Supported travel-date range and overnight-arrival presentation (`MI-005`).
5. Availability representation and zero-availability UI behavior; reconcile the API decision with the open requirements (`MI-006`).
6. Approved Bangla final notice and station/train localization policy (`MI-007`, `MI-008`).
7. Lighthouse/Chrome versions, test pages, host, viewport matrix, and browser support (`MI-009`, `MI-010`).
8. Named fixture curator/reviewer and approved fixture provenance (`MI-011`).
9. API framework/runtime, exact versions, package manager, repository layout, CI provider, and test toolchain (`MI-012`–`MI-014`, `MI-019`).
10. Frontend/API origins, routing, CORS/proxy, preview policy (`MI-015`).
11. Station-choice catalog source and API fixture parity (`MI-021`).
12. Rate-limit/proxy policy, load thresholds, and security exception authority (`TMI-001`–`TMI-003`).
13. Named release approver, CI owner, incident contact, monitoring, and rollback owner.
14. Explicit authorization for the remaining passenger MVP (`PL-01`); Steps 1–3 auth, the temporary dashboard, and limited Operator train create/list demo are separately authorized.
15. Git remotes, branch/release policy, and production environment ownership are still missing.
16. Before the dashboard is shared or treated as production-ready: administrator-only role access, audited role changes, self-escalation and last-administrator safeguards, CSRF/rate-limit review, and separate approval for the remaining dashboard modules.

### Key risks

- **Misrepresentation:** fictional schedules/fares/availability or completion wording mistaken for official Railway information.
- **Data freshness:** reviewed timetables are dated; no live or authorized source exists.
- **Privacy:** passenger data could leak through client storage, URLs, logs, analytics, or third-party scripts if controls drift.
- **Transaction correctness (future):** double allocation, hold/payment races, late success, duplicate callbacks, or ambiguous inventory semantics.
- **Documentation drift:** implementation starting from stale requirements instead of the latest approved decisions.
- **Performance variability:** Lighthouse results vary with versions, host, and configuration.
- **Scope growth:** production Operator/Admin operations, train edit/delete, dashboard modules beyond recorded exceptions, payments, live data, or multi-train journeys entering without approval.
- **Temporary privilege escalation:** any signed-in account can change roles, including its own, and there is no audit log. The dashboard must not be shared beyond the demo environment until administrator-only access, self-escalation/last-admin safeguards, and audit evidence exist.
- **Two-project operations:** origin/CORS/proxy misconfiguration, preview leakage, or incompatible frontend/API releases.
- **Future design rework:** whole-run vs segment inventory remains unresolved.

### Future-only decisions (not MVP blockers)

Better Auth production session/cookie topology and API integration; account retention and auth rate limits; transactional email provider; Atlas region/tier/network/credentials; SSLCOMMERZ merchant contract/callback authentication/refunds/reconciliation; inventory model approval; cancellation/refund policy; retention and legal obligations.

## 14. Recommended next steps

1. **Owner review and approval of this context summary**; correct any misstatement before it is used as an onboarding aid.
2. **Review the Steps 1–3 auth implementation and decide whether to authorize the remaining MVP.** Until then, do not extend authentication.
3. **Run the M0 decision gate for the remaining MVP:** resolve or explicitly gate all MVP inputs, especially passenger fields, train identity, corridor directions/stops, dates, availability, Bangla content, fixture curator, toolchain, origins/routing, and station-catalog parity.
4. **Reconcile remaining documentation drift through an approved documentation-maintenance task:** update earlier-stage documents to the approved technology baseline, resolve whole-run vs segment inventory, add missing ADR index entries and MI definitions, and correct minor OpenAPI/threat-model defects. Do not silently implement around contradictions.
5. **Freeze the remaining implementation baseline:** exact API versions/runtime, package/workspace policy, Vercel project roots/regions/domains, routing/CORS, CI provider, test tools, rate/load thresholds, and release/security ownership.
6. **Approve the fictional fixture specification and traceability matrix** before scaffolding the remaining flow; map every Must requirement to a test/evidence ID.
7. **Only after explicit authorization:** implement M1-M3, then execute M4 quality gates and the M5 release review.

## 15. Approval state

- Requirements and MVP direction: **approved for the MVP; Steps 1–3 auth and two limited non-MVP demos were separately authorized; remaining passenger MVP and production Operator/Admin management are not authorized**.
- Technology baseline and future directions: **approved; Better Auth and MongoDB are implemented for Steps 1–3 signup/sign-in/sign-out and server-side role enforcement**.
- Proposed future inventory/transaction designs: **not approved**.
- Application implementation: **Steps 1–3 auth and limited demos authorized and implemented; remaining passenger MVP not authorized; train database/deployment integration not verified**.
- This summary: **updated for the ADR-0022 train create/list exception**.
