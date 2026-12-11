# MVP Scope

## Status

Updated after project-owner approval dated 4 December 2026. Updated 6–7 December 2026 for Steps 1–3 authentication. Updated 11 December 2026 for a temporary dashboard shell and role-assignment demo. Updated 12 December 2026 for a separate, limited non-MVP Operator train create/list demo (ADR-0022). None of these authorizations approve the remaining passenger MVP or production train management.

## MVP objective

Let a passenger create a sample account and search realistic Bangladesh Railway corridors using fictional sample schedules, fares, and availability; inspect train/class details; enter only the passenger details needed for the demo; and reach a final review. The application ends with the exact non-booking notice approved by the project owner. It does not create a reservation, issue a ticket, process payment, or simulate payment success.

## Approved MVP boundary

- Passenger journey search remains available; account signup, email/password sign-in, persistent sessions, and sign-out are added in Steps 1–3.
- Email/password signup with full name, email, password, and confirmation; the server assigns the `passenger` role and never accepts a client-supplied role. The `operator` and `admin` roles are assignable only server-side; `admin` is supported for a protected demonstration route.
- `/account` requires a session; `/admin` requires the server-side `admin` role; `/signin` and `/signup` are guest-only. Email verification, password reset, and social login are not part of Steps 1–3.
- A separate temporary dashboard demo is authorized outside the MVP boundary: `/dashboard` is a public preview shell and `/dashboard/roles` requires any signed-in session, not the `admin` role. Role changes are validated server-side and saved to the Better Auth `user` collection. This is recorded in DEC-MVP-016.
- A separate, non-MVP Operator exception is authorized by DEC-MVP-017 / ADR-0022: `/dashboard/trains` can create fictional train records and list records created by the current Operator only. The web BFF checks the Better Auth session/role; the API derives ownership from a short-lived signed server assertion. Edit/delete and operational management are not included.
- The three route corridors: Dhaka–Chattogram, Dhaka–Sylhet, and Dhaka–Rajshahi.
- Static, fictional schedules, fares, and per-class seat availability, labeled as demonstration data and never represented as live Bangladesh Railway information.
- Single-train journeys only in the MVP; preserve a design path for future multi-train journeys and a replaceable real-data source.
- Results show train name/number, departure/arrival stations and times, duration, available seat classes, and a sample fare and availability per class.
- Passenger selects journey date, train, and class; supplies the yet-to-be-approved minimum passenger-detail fields; and reaches a final review.
- No payment step, payment-success simulation, actual booking, ticket generation, or claim of confirmed reservation.
- Bangla and English UI, English default, visible language switcher.
- Mobile-first responsive layout for mobile, tablet, laptop, and desktop.
- Semantic HTML, keyboard support, accessible labels, and sufficient color contrast.
- Mobile Lighthouse Performance target ≥90, measured under the proposed repeatable configuration below.

The decisions above are approved direction. The exact passenger-detail field list, route directions/intermediate stops, train identity strategy, date range, data-clearing behavior, Bangla wording, browser matrix, and pinned Lighthouse configuration remain unresolved.

## MVP features and measurable acceptance criteria

Every feature below has acceptance criteria. A feature is not MVP-ready until its criteria are testable and its open decisions are resolved.

| ID | Feature | Priority | Measurable acceptance criteria |
|---|---|---|---|
| MVP-01 | Independent demo disclosure | Must | On 100% of core-flow screens, a visible statement identifies the product as an independent demonstration and not Bangladesh Railway's official booking service. Verify every screen/state in a release checklist. |
| MVP-02 | Approved corridor coverage | Must | Static fixtures include all three corridors: Dhaka–Chattogram, Dhaka–Sylhet, and Dhaka–Rajshahi. Each corridor is searchable for each date configured in the fixture. Both directions and intermediate-stop coverage remain to be decided; no unapproved direction is represented as supported. |
| MVP-03 | Search and validation | Must | Passenger can enter origin, destination, and date; each missing required field is identified; same origin/destination is rejected; matching fixtures are returned only when date and ordered stops match. Positive, reversed-order, date-mismatch, and no-result tests all pass. |
| MVP-04 | Train and class details | Must | For every result, display train name/number, departure and arrival stations, departure and arrival times, elapsed travel duration, available sample classes, and a sample fare and availability value for every class. Every schedule/fare/availability value is explicitly labeled demo data; class options are labeled as sample choices and do not imply actual Railway availability. Values match fixture exactly; no missing value is invented. Train identity strategy is unresolved. |
| MVP-05 | Journey/class selection and passenger details | Must | Passenger can select date, one listed train, and one available class, then enter only the owner-approved passenger-detail fields. An unlisted class cannot be submitted. Validate every approved required field and reject an empty/invalid value with an associated error. Exact field list and validation rules are blockers. |
| MVP-06 | Final booking review | Must | Review shows the selected date, train identity, stations/times/duration, class, sample fare/availability labels, and passenger details. All fields match the chosen result/input exactly. No payment step or payment-success state appears. |
| MVP-07 | Exact final-review notice | Must | After final review, display exactly: “Demo booking review completed. No ticket has been booked, no payment has been processed, and no reservation has been made with Bangladesh Railway.” In English, copy must match exactly. In Bangla, display the owner-approved translation; translation is pending review. |
| MVP-08 | Non-transactional and privacy-safe flow | Must | No payment credential fields, real payment requests, payment-success simulation, ticket generation, reservation claim, or confirmed-booking claim exist. No third-party calls occur. Only approved passenger details are collected; a storage audit confirms they are not retained beyond the approved lifecycle. |
| MVP-09 | English/Bangla language switcher | Must | English loads by default. Switcher is available on every core-flow screen. 100% of fixed UI text, labels, validation errors, disclosures, and final notice switch to the chosen language; entered search/passenger data remains unchanged. |
| MVP-10 | Accessibility | Must | Semantic HTML is used for controls/landmarks; all controls have accessible labels; all core tasks are keyboard-operable; validation errors are programmatically associated. WCAG 2.2 AA contrast: normal text ≥4.5:1, large text ≥3:1, meaningful UI components/states ≥3:1. Automated scans report zero critical/serious issues on agreed pages. |
| MVP-11 | Responsive mobile-first design | Must | At proposed viewports 320×568, 375×812, 768×1024, 1024×768, and 1440×900 CSS px, every core screen has no page-level horizontal overflow and all inputs/actions are usable. Confirm viewport set and browser matrix before design. |
| MVP-12 | Mobile Lighthouse Performance | Must | For each agreed route/template, run five cold-cache mobile Lighthouse navigation audits with pinned Lighthouse/Chrome versions, default mobile emulation and simulated throttling. Median Performance score per route/template is ≥90. Save versions, configuration, URLs, and all five scores; pin versions and test host before release. |
| MVP-13 | Static fictional data and no live integration | Must | All schedule, fare, and availability fixtures are fictional and marked demo in every user-facing result/review. With external network disabled, all core flow steps work and network inspection records zero calls to Railway, Rail Sheba, or payment services. |
| MVP-14 | Extensibility for later multi-train and real data | Must | Before implementation approval, architecture review shows ordered multi-leg itineraries can be represented and the data-source boundary can be replaced without redesigning the passenger flow. MVP still uses static fixtures and single-train journeys. Record the extension path and trade-offs. |
| MVP-15 | Account authentication (Steps 1–3) | Must | `/signup` collects full name, email, password, and password confirmation. Name is required and password minimum is 8 characters. The server assigns `passenger` and rejects or ignores any client-supplied role; `operator` and `admin` are server-assigned only. `/signin` authenticates an existing account and redirects to a sanitized same-origin `next` path or `/account` on success. Invalid credentials use a generic message. Both forms provide accessible validation and errors. Sessions persist in MongoDB; the header reflects session state and provides sign-out. `/account` requires a session; `/admin` requires the server-side `admin` role; `/signin` and `/signup` are guest-only. No email verification, password reset, or social login is present. The dashboard demos remain outside MVP-15 (DEC-MVP-016/017). |

## Owner-authorized non-MVP exception

This limited exception does not change MVP priorities or approve broader Operator functionality.

| ID | Capability | Owner authorization | Measurable acceptance criteria |
|---|---|---|---|
| EX-OP-01 | Fictional train create/list demo | 12 December 2026; ADR-0022 | A signed-in `operator` can create a fictional record and see it in their list. Anonymous, passenger, and admin users cannot use the BFF capability. Creator identity is derived server-side, never accepted from the browser. Listing returns only the authenticated creator's records, including when another Operator has records. Records are stored with creator and timestamps. Request validation rejects unknown/oversized input, and errors do not expose secrets or internal details. No edit, delete, individual-record read, booking, or live Railway integration is present. Field requiredness and railway business rules remain unresolved. |

## MoSCoW summary

### Must

- MVP-01 through MVP-15: disclosures, three corridors, search, complete train/class details, passenger details, final review, exact notice, privacy, localization, accessibility, responsive design, performance, static fixtures, future extensibility, and Steps 1–3 account authentication.
- No real payment, simulated payment success, real reservation, ticket issuance, or claim that a booking is confirmed.
- No sample schedule, fare, or availability presented as live Bangladesh Railway information.

### Should

- None in the currently approved MVP; approved user-visible and quality goals are Must requirements. Reclassify only with project-owner approval.

### Could

- Additional demo corridors after separate approval and fixture review.
- Journey comparison or sorting after passenger need is confirmed.
- An expanded data provenance view for demo samples.

### Won't in MVP

- Official Railway or Rail Sheba API integration, live train status, live seat inventory, or real-time route/schedule synchronization in the MVP.
- Multi-train/transfer journeys in MVP (architecture extension remains required).
- Real reservations, seat holds, ticket issuance, payment collection, payment credentials, payment reconciliation, or simulated payment success.
- Railway identity checks, booking limits, guaranteed seat assignments, segment-based seat reuse, or official operational rules.
- Cancellation, rescheduling, refund, no-show, or support-case processing.
- Admin console, operational control panel, or nationwide completeness.
- International train booking.
- Email verification, password reset, social login, Operator functionality or operator-specific access, and production management dashboards. The temporary dashboard/role-assignment demo is a separate non-MVP exception (DEC-MVP-016); it does not make management dashboards part of the MVP.
- Broader Operator operations, including editing/deleting train records, operational schedule/fare/availability management, and access to another Operator's data. The separate fictional train create/list demo is the limited non-MVP exception in DEC-MVP-017 / ADR-0022.

## Business and technical constraints

- This is an independent project, not an official Bangladesh Railway system.
- No official API, ticketing system, or payment provider access is assumed.
- The reviewed schedule pages link timetable no. 54 effective 10 March 2025; its current validity is unconfirmed.
- Current official station identifiers, class catalogue, fare rules, seat-allocation algorithm, booking limits, identity rules, and cancellation/refund policy remain unverified; they are not implemented as live rules.
- Collect only owner-approved passenger fields; do not collect real payment credentials; minimize and review data retention.
- Technology stack, hosting, supported browsers, language presentation for station/train names, passenger-data retention, and pinned Lighthouse versions remain open.

## Dependencies and risks

| Item | Impact | Mitigation / decision needed |
|---|---|---|
| Passenger fields and retention | Undefined details could collect excessive personal information or persist it too long. | Approve minimal field list, validation, and exact clearing/retention lifecycle before design/build. |
| Train identity and fictional schedule mix | Real names/numbers with fictional times may imply an actual service. | Decide whether to use synthetic train names/numbers or actual identities with prominent fictional-schedule labeling. |
| Corridor directions and intermediate stops | Search behavior and sample route detail may not match the owner's intent. | Approve directional coverage and stop lists. |
| Date range and overnight schedules | Search-validity and duration behavior depend on date fixtures and arrival-day handling. | Define supported date range and how next-day arrivals appear. |
| Bangla copy and station/train labels | Translation or transliteration may be inconsistent or misleading. | Approve final notice translation and localization convention. |
| Lighthouse variability | Scores vary with versions and test environment. | Pin Lighthouse/Chrome versions, audit URLs, mobile config, and run count; keep all results. |
| Static schedule data freshness | Underlying real railway timetable may be outdated. | Keep schedule times fictional; never expose as current official data. |

## Decision record

| ID | Decision | Status / rationale |
|---|---|---|
| DEC-MVP-001 | Guest-only passenger access for the initial MVP. | Approved 4 December 2026; superseded for Step 1 by DEC-MVP-012 (passenger signup). |
| DEC-MVP-002 | Use Dhaka–Chattogram, Dhaka–Sylhet, and Dhaka–Rajshahi sample corridors. | Approved 4 December 2026; route direction and intermediate stops remain open. |
| DEC-MVP-003 | Use static fictional schedules, fares, and availability with clear demo labels. | Approved 4 December 2026; avoid false live/official claims. |
| DEC-MVP-004 | Support single-train journeys in MVP and design for later multi-train journeys. | Approved 4 December 2026; no transfers in current MVP. |
| DEC-MVP-005 | Display train identity, station/time endpoints, duration, classes, sample fare, and sample seat availability per class. | Approved 4 December 2026; train names/numbers strategy remains open. |
| DEC-MVP-006 | Collect only passenger details needed for the demo; never collect payment credentials. | Approved 4 December 2026; field list and retention lifecycle are not yet specified. |
| DEC-MVP-007 | Stop at final booking review; no real payment, payment-success simulation, ticket, reservation, or confirmed-booking claim. | Approved 4 December 2026. |
| DEC-MVP-008 | Display the exact English final-review notice supplied by the owner. | Approved 4 December 2026; Bangla translation needs review. |
| DEC-MVP-009 | Provide Bangla and English; English is default; include a language switcher. | Approved 4 December 2026; localized train/station labels remain open. |
| DEC-MVP-010 | Mobile-first responsive support across mobile, tablet, laptop, and desktop; include semantic HTML, keyboard operation, labels, and sufficient contrast. | Approved 4 December 2026; proposed viewport matrix and WCAG 2.2 AA contrast target documented for review. |
| DEC-MVP-011 | Target Lighthouse Performance ≥90 on mobile under a defined configuration. | Approved 4 December 2026; pinned versions, test pages, and environment remain to be finalized. |
| DEC-MVP-012 | Add Better Auth + MongoDB passenger signup for Step 1; new accounts default to `passenger` server-side; no sign-in or role-management UI yet. | Approved 6 December 2026; role naming superseded by DEC-MVP-014 and then DEC-MVP-015. |
| DEC-MVP-013 | Add Better Auth email/password sign-in for Step 2; generic invalid-credential errors; redirect to `/`; no session-aware header, recovery, verification, social login, or role-management UI. | Approved 7 December 2026; superseded for session behavior by DEC-MVP-014. |
| DEC-MVP-014 | Complete session authentication for Step 3: signup/sign-in/sign-out, persistent MongoDB sessions, guest-only auth pages, protected `/account`, admin-only `/admin`, sanitized `next` redirects, session-aware header, server-assigned `user` default, and server-side `admin` enforcement. | Approved and implemented 7 December 2026; role naming superseded by DEC-MVP-015; no Operator functionality or management UI. |
| DEC-MVP-015 | Use application roles `passenger` (default), `operator`, and `admin`. New accounts receive `passenger`; `operator` and `admin` are assigned only server-side. Legacy `user` records are treated as `passenger`. | Approved and implemented 9 December 2026. A narrow Operator train create/list route was separately authorized by DEC-MVP-017; no broader Operator role capability is implied. The temporary role-assignment demo is recorded in DEC-MVP-016. |
| DEC-MVP-016 | Add a temporary dashboard shell and role-assignment demo outside the MVP boundary. `/dashboard` is a public preview; `/dashboard/roles` requires any signed-in session, is not administrator-only, validates submitted roles server-side, and writes the Better Auth `user.role` in MongoDB. Other dashboard modules stay inert. | Authorized and implemented 11 December 2026 per ADR-0021; demonstration only. Not authorization for the remaining MVP, production management UI, audit logging, or Operator functionality. |
| DEC-MVP-017 | Add a non-MVP Operator train demo: create fictional records and list only those created by the signed-in Operator, through a Better Auth-protected BFF and a separate API that derives owner identity from a short-lived signed assertion. | Owner-authorized 12 December 2026 per ADR-0022. Does not authorize edit/delete, operational train management, real schedules, or the remaining MVP. Train-field business rules remain open. |

## Remaining blockers before the next stage

1. Approve the minimum passenger-detail field list, validation, and retention/clearing behavior.
2. Decide whether train names/numbers are fictional or whether real identities may accompany fictional schedules.
3. Confirm whether each corridor is supported in both directions and select intermediate stops.
4. Define supported travel dates and overnight-arrival/duration presentation.
5. Define seat-availability format and how zero availability affects class selection.
6. Approve the Bangla translation of the exact final-review notice and rules for station/train labels.
7. Pin Lighthouse and Chrome versions, test URLs/templates, device calibration, and responsive viewport/browser matrix.
8. Assign an owner to review the static fictional data.
9. Choose the technology stack, deployment target, and passenger-data storage location/lifecycle.
10. Before treating the temporary dashboard as shared or production-ready, replace session-only role access with an administrator guard, add audited role changes, prevent self-escalation and removal of the last administrator, and complete CSRF/rate-limit review. The remaining dashboard modules also require separate requirements, wireframes, and authorization.

The revised documents are presented for review. They do not authorize application-code implementation or progression to another stage.

## Traceability

- Requirements and priorities: [REQUIREMENTS.md](REQUIREMENTS.md)
- Stories and story acceptance criteria: [USER_STORIES.md](USER_STORIES.md)
- Discovery basis: [Project overview](../01-discovery/PROJECT_OVERVIEW.md), [Domain research](../01-discovery/DOMAIN_RESEARCH.md), [Business rules](../01-discovery/BUSINESS_RULES.md)
- [W3C WCAG 2.2 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) — contrast thresholds; accessed 4 December 2026.
- [Chrome Lighthouse performance scoring](https://developer.chrome.com/docs/lighthouse/performance/performance-scoring/) — 90–100 “good” score range; accessed 4 December 2026.
- [Lighthouse throttling reference](https://github.com/GoogleChrome/lighthouse/blob/main/docs/throttling.md) — default mobile emulation/simulated throttling reference; pin actual tool versions for release testing.
