# Project Context

> **Status:** Review snapshot updated 11 December 2026. Steps 1–3 authentication (signup, sign-in, sign-out, persistent sessions, protected routes, and `passenger`/`operator`/`admin` role records with server-side enforcement) and a temporary dashboard/role-assignment demo are implemented; the remaining MVP is not.
> **Authority:** The source documents under `docs/` remain authoritative. This file is a navigation and decision summary only; it does not replace, extend, or approve any requirement.
> **Implementation:** Steps 1–3 authentication were authorized and implemented in `web/`. A temporary, non-MVP dashboard shell and role-assignment demo were authorized and implemented on 11 December 2026 (ADR-0021). The remaining MVP, Operator interfaces, production management UI, booking, payment, and production infrastructure are not authorized.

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
| Architecture and decisions | `03-architecture/ARCHITECTURE.md`, `TECH_STACK.md`, `decisions/ADR-0001`–`ADR-0021` |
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
| Passenger, Operator, Admin role boundaries | Accepted; app roles `passenger`, `operator`, and `admin` with server-side enforcement. No Operator functionality. A temporary dashboard/role-assignment demo exists outside the MVP; production management UI remains future scope |
| Temporary dashboard and role-assignment demo | Authorized non-MVP exception (ADR-0021): public `/dashboard`; session-required, non-admin-only `/dashboard/roles`; server-validated role writes; no audit log. Must be tightened before shared/production use |
| BFF with opaque `HttpOnly` session cookie and server-side RBAC | Future privileged-auth architecture; Steps 1–3 use Better Auth session in web |
| Whole-run exclusive seat inventory; server-assigned seats; 10-minute hold; booking/payment state separation | Proposed future design, not approved policy |
| Passenger field list, clearing lifecycle, train identity strategy, corridor direction/stops, date range, Bangla notice, fixture owner, toolchain details | Open/blocked |

## 4. Target users and use cases

| User | MVP status | Main use cases |
|---|---|---|
| Passenger | Primary; account signup, sign-in, session, and sign-out in Steps 1–3 | Create a sample account; sign in with email/password; access `/account`; sign out; search a corridor/date; compare fictional train and class details; select an available sample class; enter approved demo details; review; read the exact non-booking notice; switch English/Bangla; recover from no-results and errors; use the flow by keyboard and on mobile |
| Sample-data curator | Internal responsibility; not an application role | Prepare and review fictional schedules, fares, availability, labels, and provenance |
| Operator | App role `operator` stored and displayed; no operator functionality or MVP access. The temporary role page can display or assign the role but grants no operator capability | Manage only assigned operator schedules/fares/availability under a future approval/audit workflow |
| Admin | App role `admin` with a server-protected demonstration route and access to a temporary dashboard preview | Access `/admin` only when the role is assigned server-side. `/dashboard` is public and `/dashboard/roles` is temporarily available to any signed-in session; no production user, operator, or configuration management is implemented |

Excluded experiences include profiles, saved travellers, email verification, password reset, social login, seat maps, real inventory, booking, payment, ticket issuance, cancellation, refunds, Operator consoles, production management consoles, and support workflows. The temporary dashboard/role-assignment demo is a separate non-MVP exception (ADR-0021).

## 5. Confirmed MVP scope

### Included (all Must)

- Three corridors: Dhaka–Chattogram, Dhaka–Sylhet, Dhaka–Rajshahi.
- Steps 1–3 account signup with full name, email, password, and confirmation; email/password sign-in; persistent sessions; sign-out; the server assigns the `passenger` role; `operator` and `admin` are assignable only server-side; sign-in redirects to a sanitized `next` path or `/account`; `/account` requires a session and `/admin` requires the server-side `admin` role.
- Temporary non-MVP dashboard preview at `/dashboard` and session-required role assignment at `/dashboard/roles`; the server validates each role before updating the Better Auth `user` collection. Planned modules are inert.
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

Official Railway/Rail Sheba integration, live status/inventory, multi-train journeys, real or simulated payment success, payment credentials, real reservations, seat holds, ticket issuance, booking history, cancellation, rescheduling, refunds, identity checks, booking limits, seat maps/seat selection, Operator interfaces, production management interfaces, nationwide completeness, international booking, journey/booking database persistence, authentication flows outside Steps 1–3, email, Redis, and background jobs. The temporary dashboard/role-assignment demo is a separate non-MVP exception, not an included management capability.

## 6. Architecture overview

**Shape:** a modular-monolith TypeScript API plus a separate Next.js frontend, deployed as two independent Vercel projects. This is not a microservice architecture.

**MVP containers and flow:**

1. Browser loads the Next.js frontend.
2. Frontend presents the search, results, passenger-details, review, and completion screens.
3. Frontend calls the separate API's single public read-only search operation.
4. API validates the route/date request, queries bundled fictional fixtures through a narrow journey-data-source boundary, and returns demo-labelled results.
5. Browser keeps the selected journey and approved passenger values in memory only.
6. Final review is informational; no booking command, database write, payment, or ticket is created.

**Steps 1–3 auth:** Better Auth and MongoDB run in the web application for account signup, sign-in, sign-out, persistent sessions, and server-side role checks. `/account` requires a session and `/admin` requires `admin`. A temporary dashboard demo exposes a public `/dashboard` preview and a session-required, non-admin-only `/dashboard/roles` page that validates and writes application roles; it is outside the MVP. **Explicitly disconnected from the journey flow:** transactional email, SSLCOMMERZ, Bangladesh Railway, analytics/session replay, Redis/queues/background jobs.

**Future extension path:** represent a journey as ordered legs (one leg in MVP), use immutable internal IDs for stations/services/runs, keep external source identifiers as provenance-aware mappings, and isolate fixture access behind a replaceable read-only source boundary.

**Deployment detail still open:** API framework/runtime, API origin, direct browser-to-API CORS vs same-origin proxy, preview-origin policy, regions, domains, repository roots, health checks, and operational ownership.

## 7. Technology baseline and rationale

| Layer | Selected / proposed | MVP use and rationale |
|---|---|---|
| Language | TypeScript | Type safety across frontend, API, and shared contract vocabulary |
| Frontend | Next.js App Router + React + shadcn/ui | Server-rendered/static shell, focused client components, accessible component ownership, performance fit |
| API | Separate TypeScript API on Vercel | Sole owner of the search contract and fixtures; independently deployable; no Next.js Route Handler business logic |
| Deployment | Two Vercel projects | Independent build, deploy, and rollback while avoiding microservices |
| Data | Bundled version-controlled fictional fixtures | No persistence, no live source, deterministic demonstration |
| Auth database | MongoDB | Steps 1–3 auth user/session records only; no journey/booking persistence |
| Future database | MongoDB Atlas | Future journey/booking persistence; not implemented |
| Auth | Better Auth | Steps 1–3 signup/sign-in/sign-out, persistent MongoDB sessions, server-assigned `passenger` default, server-side `operator`/`admin` roles. A temporary dashboard/role-assignment demo can change roles; no Operator functionality or production management UI |
| Future payment | SSLCOMMERZ Hosted Checkout | Preferred future gateway; no MVP calls, UI, callbacks, or simulation |
| Future email | Provider-neutral transactional email | Future only; provider not selected |
| Caching | CDN/browser cache for immutable assets only; search `no-store` | Avoid caching request-specific or personal data |
| Infrastructure | No Redis, queue, scheduler, worker, or file storage | Not required by static read-only MVP |

Exact Node.js/Next.js/API versions, API framework/runtime, package manager, repository/workspace layout, CI provider, test-tool versions, and shadcn primitives remain unselected.

## 8. Data and booking transaction understanding

**Journey flow:** there is no journey/booking database and no transaction. Availability is a static fixture value, explicitly not live inventory and not reservable. No booking, passenger, or payment data is persisted. Passenger details are browser-memory only, with the exact clearing lifecycle still open. Steps 1–3 auth stores Better Auth user/session records in MongoDB; journey and passenger form values are not stored with the account.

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

**API contract:** one endpoint, `POST /api/v1/journeys/search`.

- Public, read-only, no auth, no cookies, no passenger or payment data.
- Request: `originStationId`, `destinationStationId`, `travelDate`; unknown properties rejected; JSON only; 4 KiB maximum.
- Success: `200` with all matching fictional single-train results, or an empty array.
- Every result identifies `dataMode: DEMONSTRATION`, `Asia/Dhaka`, and bilingual display names.
- Results include train identity, stations/times, duration, classes, BDT sample fare, and sample availability.
- Zero-availability classes and journeys remain visible but marked `UNAVAILABLE` and are not selectable.
- Errors follow RFC 9457 Problem Details with stable codes; search responses use `Cache-Control: no-store`.
- Proposed abuse limit: 60 requests/minute per trusted source IP, burst 20; not yet validated.
- No booking, hold, payment, ticket, cancellation, refund, admin, or station-list endpoint exists.

**Frontend responsibilities:** search/result/detail/review/completion UX; station choices using the same opaque fixture IDs; validation; bilingual catalogs; in-memory flow state; persistent demo disclosure; exact completion notice; accessible and responsive behavior. Passenger values must not be sent to the API, placed in URLs, cookies, storage, logs, analytics, or shared caches.

**Still open:** frontend-to-API origin/routing (direct CORS or same-origin proxy), preview policy, and the station-choice catalog source/parity method.

## 10. Security and payment understanding

**MVP security boundary:**

- Steps 1–3 auth covers signup, sign-in, sign-out, persistent sessions, guest-only auth pages, protected `/account`, admin-only `/admin`, and server-side `passenger`/`operator`/`admin` checks. The temporary dashboard demo adds a public `/dashboard` preview and session-required, non-admin-only `/dashboard/roles` role assignment; it has no audit log and is not production management UI. No Operator functionality, journey/booking database, payment, webhook, ticket, or Railway integration.
- Only approved demonstration passenger fields; never payment credentials or government identifiers.
- Passenger values stay in browser memory; no API transmission or persistence.
- Server-side validation, body-size limits, safe encoding, no-store, HTTPS, security headers/CSP review, dependency/secret scanning, and safe generic errors.
- Rate limiting and global overload controls; trust client IP only from configured ingress.
- Logs exclude passenger values, request/response bodies, credentials, cookies, and tokens.
- Demo labels must remain visible at point of use; missing/corrupt fixtures fail closed.

**Payment is not in the MVP.** No payment step, success simulation, card field, callback route, or provider credential exists. Future SSLCOMMERZ Hosted Checkout is only a preferred direction: server initiates checkout with a server-computed BDT amount; the passenger pays on the hosted page; IPNs and browser returns are untrusted; the server validates the transaction through the provider API; state transitions are idempotent; booking and payment states remain separate; refunds require a separately approved policy. Merchant onboarding, API version, callback authentication/signature, settlement, refund, and reconciliation remain unresolved.

## 11. Current development progress

- **Documentation:** Stages 1–9 are present: discovery, requirements, architecture/ADRs, conceptual database, API/OpenAPI, UI/UX, security/threat model, planning/tests, and engineering standards.
- **Application code:** the homepage, Steps 1–3 authentication, the protected `/account` page, the admin-only `/admin` demonstration page, and the temporary `/dashboard` and `/dashboard/roles` demo are implemented in `web/`; `api/` remains a placeholder.
- **Root configuration:** AGENTS instructions, a web package manifest/lockfile, `.env.example`, and local Git repositories exist. `.env.local` is ignored.
- **Infrastructure:** no Vercel project, email provider, or payment merchant account has been created by the repository. Better Auth and MongoDB configuration exist for Steps 1–3 auth; the current `.env.local` points to local MongoDB, and no Atlas URI was available in the repository or environment. Atlas network access and production configuration remain external.
- **Fixtures:** no approved fictional fixture set or station catalog has been produced.
- **Readiness:** `09-engineering/IMPLEMENTATION_READINESS.md` records Steps 1–3 auth and the temporary dashboard/role-assignment demo as implemented and runtime-verified; the full MVP remains not ready.
- **Authorization:** Step 1 passenger signup was authorized 6 December 2026; Step 2 sign-in and Step 3 session/role enforcement were authorized 7 December 2026; the `passenger`/`operator`/`admin` role model was set 9 December 2026; a temporary dashboard/role-assignment demo was authorized 11 December 2026 (ADR-0021, DEC-MVP-016). The remaining MVP requires separate explicit owner approval.
- **Plan:** M0 decisions/toolchain → M1 foundation → M2 search contract → M3 complete guest flow → M4 quality gates → M5 release candidate. Planning estimate is roughly 36.5 / 62 / 105 person-days (low/likely/high), about 13–15 working weeks for one engineer after decisions and authorization, excluding decision latency.

## 12. Documentation conflicts, outdated text, and gaps

These are review findings, not approved changes. This summary does not resolve them; the Steps 1–3 auth updates were recorded separately in the canonical documents and ADR-0019/ADR-0020, and the temporary dashboard exception is recorded in ADR-0021/DEC-MVP-016.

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
14. Explicit authorization for the remaining MVP (`PL-01`); Steps 1–3 auth and the temporary dashboard/role-assignment demo are authorized.
15. Git remotes, branch/release policy, and production environment ownership are still missing.
16. Before the dashboard is shared or treated as production-ready: administrator-only role access, audited role changes, self-escalation and last-administrator safeguards, CSRF/rate-limit review, and separate approval for the remaining dashboard modules.

### Key risks

- **Misrepresentation:** fictional schedules/fares/availability or completion wording mistaken for official Railway information.
- **Data freshness:** reviewed timetables are dated; no live or authorized source exists.
- **Privacy:** passenger data could leak through client storage, URLs, logs, analytics, or third-party scripts if controls drift.
- **Transaction correctness (future):** double allocation, hold/payment races, late success, duplicate callbacks, or ambiguous inventory semantics.
- **Documentation drift:** implementation starting from stale requirements instead of the latest approved decisions.
- **Performance variability:** Lighthouse results vary with versions, host, and configuration.
- **Scope growth:** session-aware auth UX, Operator/Admin access, dashboard modules, payments, live data, or multi-train journeys entering without approval.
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

- Requirements and MVP direction: **approved for the MVP; Step 1 auth scope added 6 December 2026; Step 2 sign-in and Step 3 session/role scopes added 7 December 2026; `passenger`/`operator`/`admin` role model added 9 December 2026**.
- Technology baseline and future directions: **approved; Better Auth and MongoDB are implemented for Steps 1–3 signup/sign-in/sign-out and server-side role enforcement**.
- Proposed future inventory/transaction designs: **not approved**.
- Application implementation: **Steps 1–3 auth authorized and implemented; the remaining MVP not authorized**.
- This summary: **updated for Step 3 session/role review and the ADR-0020 role model**.
