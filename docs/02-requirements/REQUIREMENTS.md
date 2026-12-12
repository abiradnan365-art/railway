# Requirements

## Status

Stage 2 requirements revised from the project owner's decisions dated 4 December 2026. Updated 6–9 December 2026 for Steps 1–3 authentication and roles. Updated 12 December 2026: the owner separately authorized a non-MVP Operator demo that creates fictional train records and lists only records created by the current Operator (ADR-0022). This exception does not authorize production train management or the remaining passenger MVP; unresolved train-field business rules remain open.

## Scope basis and assumptions

### Approved MVP decisions

- Guest journey search remains available; passenger account signup is added in Step 1.
- Static, clearly labeled demonstration data for Dhaka-Chattogram, Dhaka-Sylhet, and Dhaka-Rajshahi.
- Single-train journeys only in the MVP; keep the architecture extensible to multi-train journeys and future real railway-data integration.
- Display train name/number, departure/arrival stations and times, duration, available classes, and a sample fare and availability value per class.
- Collect passenger details necessary for the demonstration flow; the exact field set is not yet approved.
- Proceed through a final booking review only. No real payment, simulated payment success, actual ticket, or claim of a confirmed booking.
- Display the project owner's exact English final-review notice (see R-F-009); provide Bangla and English UI with English as the default and a language switcher.
- Mobile-first responsive experience; support mobile, tablet, laptop, and desktop.
- Accessibility requirements include semantic HTML, keyboard navigation, accessible labels, and sufficient contrast.
- Target a mobile Lighthouse Performance score of 90 or higher using an agreed, repeatable test configuration.

The prototype remains independent and must not present any sample information as live Bangladesh Railway information. It must not connect to railway or payment services in the MVP.

## MoSCoW definitions

- **Must:** required for the approved MVP to demonstrate its core purpose safely.
- **Should:** important, but the prototype can be reviewed without it.
- **Could:** optional if time and confirmed requirements permit.
- **Won't (MVP):** explicitly excluded from this release; may be reconsidered later.

## User roles and permissions

| Role | Status | Permissions in approved MVP | Not permitted / not in scope |
|---|---|---|---|
| Passenger (application role `passenger`) | Approved; default role for account signup, sign-in, and session in Steps 1–3 | Create a passenger account with name, email, and password; sign in and out; access `/account`; search the three sample corridors, select a travel date and class, enter only the approved passenger-detail fields, and review the journey. | Roles are not self-assigned at signup or sign-in. The temporary dashboard demo can change roles after a server-validated session and form submission; this is not production authorization. No real reservation, payment, ticket issuance, confirmed-booking claim, cancellation, or refund. |
| Operator (application role `operator`) | Server-side role; separately authorized non-MVP demo at `/dashboard/trains` can create fictional records and list only those created by the signed-in Operator. | Future: edit/delete and operational schedule/fare/availability management under separately approved requirements. | Cannot access another Operator's train records, set the creator identity, manage users/operators/configuration, or access passenger/payment/booking data. |
| Sample-data curator | Internal responsibility; named owner TBD; not an app role | Prepare/review static fictional schedule, fare, and availability fixtures and their demo labels. | No live-data claims or user-facing admin permissions in the MVP. |
| System administrator/support agent (application role `admin`) | Server-side role enforcement in Step 3; temporary dashboard demo is not administrator-only | Access the protected `/admin` demonstration route when the role is assigned server-side. | No production admin console, production role management, user management, support workflow, or operational booking override. `/dashboard/roles` is temporarily session-required only; it must be administrator-only before production. |

Permissions for passenger details, including exact fields and retention, remain subject to the open decisions below.

**Temporary dashboard exceptions:** the 11 December 2026 preview and role-assignment demo are governed by ADR-0021/DEC-MVP-016. The 12 December 2026 `/dashboard/trains` create/list capability is governed by ADR-0022; it persists fictional demo records and enforces creator ownership through a Better Auth-verified BFF and the separate API. Both remain outside the passenger MVP. The role-assignment demo is still not administrator-only and has no audit log; the train demo does not include editing, deletion, or operational management.

## Functional requirements

| ID | Requirement | Priority | Status / notes |
|---|---|---|---|
| R-F-001 | Every core-flow screen shall identify the application as an independent demonstration and clearly state it is not Bangladesh Railway's official booking service. | Must | Approved project independence; no official branding without authorization. |
| R-F-002 | A guest passenger shall search by origin, destination, and travel date within the Dhaka–Chattogram, Dhaka–Sylhet, and Dhaka–Rajshahi sample corridors. | Must | Approved corridors; support for reverse-direction searches and date range needs clarification. |
| R-F-003 | The search shall reject missing required values and identical origin/destination values with an accessible correction message. | Must | Validation rule for the prototype, not a Railway policy. |
| R-F-004 | Results shall come exclusively from static demonstration fixtures and represent single-train journeys; a destination must follow its origin in the selected fixture's ordered stops. | Must | Approved data and journey scope. No live Railway calls. |
| R-F-005 | Each result shall show train name and number, departure and arrival stations, departure and arrival times, and travel duration from the matching fixture. | Must | Sample values are fictional; whether train identities should also be fictional is open. |
| R-F-006 | Each result shall show its available sample seat classes and a sample fare and sample seat-availability value for each class. Every such value shall be labeled demonstration data. | Must | Approved display scope. Do not imply real inventory or current fares. |
| R-F-007 | A passenger shall be able to select a journey date, one listed train, and one available sample class, then enter the approved passenger-detail fields. | Must | Owner authorized display and page-only selection of one public train summary on 12 December 2026. Class selection and passenger entry remain unimplemented; passenger detail field names, count, and validation are open. |
| R-F-008 | The final review shall show the selected date, journey, train details, class, sample fare/availability labels, and entered passenger details without changing their values. | Must | Fare and availability remain explicitly illustrative. |
| R-F-009 | After final review, the application shall display exactly: “Demo booking review completed. No ticket has been booked, no payment has been processed, and no reservation has been made with Bangladesh Railway.” | Must | Exact English copy approved by project owner. A reviewed Bangla translation is required when Bangla is selected; exact localized copy needs approval. |
| R-F-010 | The flow shall end at final review and the notice in R-F-009; it shall not create a reservation, claim a booking is confirmed, generate a railway ticket, or show payment success. | Must | Explicitly approved; no payment simulation. |
| R-F-011 | The system shall collect only passenger details approved as necessary for the demonstration and shall not collect real payment credentials. | Must | Approved privacy direction; exact fields and lifecycle remain open. |
| R-F-012 | The system shall avoid unnecessary persistent storage of passenger details and shall disclose that the flow is a demonstration. | Must | Approved principle; retention/clearing behavior must be confirmed. |
| R-F-013 | The UI shall support Bangla and English, default to English, and provide a language switcher. | Must | Approved. Coverage of train/station names and user-entered content needs clarification. |
| R-F-014 | The app shall support the three approved city-pair corridors using only fictional sample schedules, fares, and availability, never represented as live Bangladesh Railway information. | Must | Fictional data required; curation and route direction remain open. |
| R-F-015 | The journey/domain representation shall permit future multi-train itineraries and a replaceable source for future real railway data without requiring the passenger-facing MVP flow to be redesigned. | Must | Approved extensibility constraint; architecture to be reviewed before implementation. |
| R-F-016 | The MVP shall not offer cancellation, rescheduling, refund, or after-sales support actions. | Must | Deferred; official policy was not verified. |
| R-F-017 | When no static fixture matches a search, the UI shall show a no-results state and allow the passenger to revise the route/date search. | Must | Empty-result behavior; no live-availability implication. |
| R-F-018 | A passenger shall be able to create an account with full name, email address, password, and password confirmation. | Must | Step 1, owner-approved 6 December 2026. Name is required; password minimum is 8 characters; confirmation is client-side validation. |
| R-F-019 | The server shall assign every new account the `passenger` role and shall not accept a client-supplied role during signup. | Must | Enforced by the Better Auth admin plugin with `defaultRole: "passenger"` and a non-input role field. No client may self-assign `operator` or `admin`; those roles require a server-side change. |
| R-F-020 | A successful signup shall create the account, establish a persistent session, and redirect to `/account`; validation and server errors shall be announced accessibly. | Must | Step 1 behavior updated by Step 3. Email verification is not required in this step. |
| R-F-021 | The site header shall expose Sign in and Sign up for guests and a session-aware account and Sign out action for authenticated users. `/signin` shall authenticate an existing account and redirect to a sanitized same-origin `next` path or `/account` on success. | Must | Step 2 behavior updated by Step 3, owner-approved 7 December 2026. Client validation and accessible errors are required; invalid credentials shall use a generic message to limit account enumeration. Email verification, password reset, and social login are not included. |
| R-F-022 | Authentication secrets and database credentials shall not be committed; `.env.local` shall be ignored and `.env.example` shall contain placeholders only. | Must | Step 1 security and repository hygiene. Real MongoDB/Better Auth values are supplied locally or by the deployment environment. |
| R-F-023 | Protected routes shall require a valid server-side session. `/admin` shall additionally require the server-side `admin` role; an authenticated non-admin, including an `operator`, shall be redirected without receiving admin content. `/signin` and `/signup` shall redirect authenticated users to `/account`. Sign-out shall invalidate the session. | Must | Step 3, owner-approved 7 December 2026; role set updated 9 December 2026. Route decisions use the Better Auth session and MongoDB role, never a client-supplied role. |
| R-F-024 | Outside the passenger MVP, the authorized Operator demo shall allow an authenticated `operator` to create fictional train records and list only records created by that Operator. | Owner-authorized non-MVP exception | 12 December 2026; API and UI behavior is limited to create/list. Empty fields remain allowed pending field-level approval; no edit/delete or operational schedule behavior is implied. |

## Non-functional requirements

The owner-approved goals below use measurable proposed test conditions. Tool versions and final viewport set must be fixed in the test plan before implementation.

| ID | Requirement | Priority | Measurable acceptance / verification |
|---|---|---|---|
| R-NF-001 | The interface shall use semantic HTML, keyboard-operable controls, and programmatically associated labels and errors. | Must | All MVP actions are completable by keyboard; every form control has an accessible name; each validation error is associated with its field. Verify manually and with automated accessibility checks. |
| R-NF-002 | Text and meaningful non-text controls shall have sufficient contrast. | Must | WCAG 2.2 AA baseline: normal text ≥4.5:1; large text ≥3:1; meaningful UI components/states ≥3:1. Verify all text, focus, selected, disabled, and error states with a contrast analyzer. |
| R-NF-003 | The interface shall be mobile-first, responsive, and readable on mobile, tablet, laptop, and desktop. | Must | Proposed test viewports: 320×568, 375×812, 768×1024, 1024×768, and 1440×900 CSS pixels. At every viewport, all core actions are usable and no page-level horizontal overflow occurs. Confirm/update this matrix before design. |
| R-NF-004 | The mobile Lighthouse Performance score shall be at least 90. | Must | Per route/template, run five cold-cache mobile Lighthouse navigation audits using the same pinned Lighthouse/Chrome versions, default mobile emulation and simulated throttling; median Performance score must be ≥90. Record versions, configuration, URLs, and all five scores. Exact versions and test host/device calibration must be fixed before release. |
| R-NF-005 | Search and review shall use only static fictional demonstration data, without calls to Bangladesh Railway, Rail Sheba, or a payment provider. | Must | Complete search and final review with external network disabled; network inspection shows zero requests to Railway or payment domains. Fixture output matches the entered search exactly. |
| R-NF-006 | Passenger details shall be limited to the approved necessary field list and avoid unnecessary retention. | Must | Form contains no unapproved field and no payment credentials. Before release, a storage/network audit verifies only approved fields are kept, only for the approved duration, and no third-party transmission occurs. Field list and retention duration are blockers. |
| R-NF-007 | All passenger-facing interface text shall be available in Bangla and English, with English as the initial default. | Must | Language switcher is present on every core-flow screen; all fixed labels, instructions, errors, disclosure text, and final notice switch to the chosen language without losing entered form values. Bilingual content checklist has 100% coverage. |
| R-NF-008 | All displayed schedule, fare, and availability values shall remain explicitly fictional demonstration data; class options shall not imply actual Railway availability. | Must | Audit every visible result/review value; schedules, fares, and availability are labeled demo data, and class options are identified as sample choices. Zero claims of live/official/current values are allowed. |
| R-NF-009 | The architecture shall support a future multi-leg itinerary and replaceable real-data source. | Must | Before implementation approval, architecture review verifies ordered itinerary legs are representable, data access is isolated behind a replaceable boundary, and current MVP remains static/single-train. The design review records the extension path and trade-offs. |
| R-NF-010 | The final review outcome shall not be persisted or represented as a real booking. | Must | The exact R-F-009 notice appears after final review; no ticket/booking identifier is generated and no completed booking is found after reload/new session. |
| R-NF-011 | The Operator train demo shall derive immutable creator identity from a server-verified Operator session and enforce owner isolation on every train list/read/write query. | Owner-authorized non-MVP exception | BFF verifies Better Auth session and role; API accepts only a short-lived signed server assertion; create ignores/rejects client ownership fields; list query filters by authenticated creator; tests confirm one Operator cannot list another's records. |

## Business rules and constraints

| ID | Rule / constraint | Status |
|---|---|---|
| R-BR-001 | The three sample corridors are Dhaka–Chattogram, Dhaka–Sylhet, and Dhaka–Rajshahi. | Owner-approved; journey direction and intermediate stops need confirmation. |
| R-BR-002 | Schedules, fares, and seat availability in the MVP are fictional and must be visibly labeled demonstration data. | Owner-approved. |
| R-BR-003 | A final-review notice is not a ticket, reservation, payment receipt, seat guarantee, or confirmed booking. | Owner-approved; exact English text in R-F-009. |
| R-BR-004 | No real or simulated payment success, ticket generation, reservation, cancellation, or refund occurs in the MVP. | Owner-approved or explicitly excluded. |
| R-BR-005 | Only single-train journeys are offered in the MVP; multi-train journeys are a future extension. | Owner-approved. |
| R-BR-006 | Passenger details are limited to what is necessary for the demo and approved by the owner; payment credentials are never collected. | Owner-approved principle; field list and retention are open. |
| R-BR-007 | Train records created by the temporary Operator demo are fictional and belong only to the Operator identity that created them; demo records are not official schedules or live availability. | Owner-approved 12 December 2026; editing/deletion and train-field business rules remain future/open. |

## Technical constraints

| ID | Constraint | Consequence |
|---|---|---|
| R-TC-001 | No official Railway API or operational-system integration is assumed or authorized. | Use only an approved sample-data mechanism for the MVP. |
| R-TC-002 | No real or simulated payment success is in scope. | End at final review; never claim payment success. |
| R-TC-003 | Official schedule material reviewed links timetable no. 54 effective 10 March 2025; continuing validity is unknown. | Record provenance and do not label it as current without verification. |
| R-TC-004 | Current official seat allocation, segment reuse, booking holds, cancellation, and refund rules were not established in Stage 1. | Do not implement those operational behaviors as Railway policy. |
| R-TC-005 | Use fictional sample schedules, fares, and availability for the approved three corridors. | No source values may be presented as live Railway information. |
| R-TC-006 | Preserve extension points for future multi-train itineraries and real-data integration. | Design review must show an extension path; no integration is implemented now. |
| R-TC-007 | Technology stack, deployment target, supported browsers, and data hosting location are not specified. | Architecture and test-environment requirements remain open. |
| R-TC-008 | Train demo create/list calls pass through the same-origin web BFF; the separate API trusts only a short-lived server-signed Operator assertion and must not accept creator identity from the browser. | Shared server secret and API URL are environment configuration; rotate/protect the secret and use HTTPS in deployed environments. |

## Missing information and decisions

| ID | Missing information / decision | Needed before |
|---|---|---|
| MI-001 | Which passenger-detail fields are necessary (e.g., passenger count, names, age/contact details), and how are they validated? | UI/requirements approval |
| MI-002 | How long should passenger details remain in memory, and should they be cleared on completion, route exit, or tab close? | Privacy acceptance and architecture |
| MI-003 | Should fictional train names/numbers also be invented, or may real train identities be paired with fictional schedules? | Sample-data approval; avoid misleading attribution |
| MI-004 | Are the three named corridors supported in both directions? Which intermediate stops should be shown? | Search and route-data acceptance |
| MI-005 | Which travel dates/date range should the fictional schedule fixtures support? | Search validation and fixture criteria |
| MI-006 | Should sample seat availability use counts, labels, or both, and what should zero availability do to selection? | Result and selection criteria |
| MI-007 | What is the approved Bangla translation of the exact English final-review notice? | Bilingual content approval |
| MI-008 | Should station and train names be shown in Bangla, English, or both, and should user-entered values persist when switching languages? | Localization and data presentation |
| MI-009 | Pin exact Lighthouse, Chrome, and mobile audit configuration/version; approve test host and page templates. | Performance release gate |
| MI-010 | Confirm the proposed responsive viewport matrix and supported browser versions. | UI/QA |
| MI-011 | Name the owner responsible for reviewing and maintaining the static fictional data. | Before data publication |
| MI-012 | Select technology stack, deployment target, and hosting/data-retention location. | Architecture |

## Stage 2 approval gate

The owner-approved MVP direction is recorded; MI-001 through MI-012 remain visible blockers or test-plan decisions. Step 1 authentication was separately authorized on 6 December 2026; Step 2 email/password sign-in and Step 3 session auth and role enforcement were authorized on 7 December 2026. Present these revised documents for review before proceeding to another stage. The Steps 1–3 authorization does not authorize the remaining MVP.

## Stage 1 references

- [Project overview](../01-discovery/PROJECT_OVERVIEW.md)
- [Domain research](../01-discovery/DOMAIN_RESEARCH.md)
- [Business rules](../01-discovery/BUSINESS_RULES.md)
- [W3C WCAG 2.2 contrast minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) — normal text 4.5:1, large text 3:1; accessed 4 December 2026.
- [Chrome Lighthouse performance scoring](https://developer.chrome.com/docs/lighthouse/performance/performance-scoring/) — score ranges and 90+ “good” threshold; accessed 4 December 2026.
- [Lighthouse throttling reference](https://github.com/GoogleChrome/lighthouse/blob/main/docs/throttling.md) — mobile emulation and simulated throttling; exact test versions/configuration remain to be pinned.
