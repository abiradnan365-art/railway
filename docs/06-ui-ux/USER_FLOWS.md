# User Flows

## Status and scope

Stage 6 UI/UX design proposal for review. The three-role model and access boundaries are approved as of 4 December 2026. Updated 9 December 2026: Steps 1–3 add account signup, email/password sign-in, persistent sessions, sign-out, protected `/account`, and admin-only `/admin` role enforcement, with application roles `passenger`, `operator`, and `admin`. Updated 11 December 2026: a temporary dashboard preview and session-required role-assignment demo were authorized outside the MVP (ADR-0021). The journey flow remains static fictional data, single-train journeys, class selection, minimum approved passenger details, final review, and a non-booking completion notice. Operator and production management experiences remain future scope.

The Stage 2 MVP explicitly excludes seat-map/seat selection, checkout/payment, ticket confirmation/issuance, cancellations/refunds, and a production management console. The project defines three application roles; the app stores and enforces `passenger`, `operator`, and `admin` role records. A temporary dashboard demo can display and assign those roles, but it provides no Operator functionality and is not a production management interface. The Stage 3/4 future inventory and payment proposals are not passenger-facing MVP workflows. This document does not add those excluded experiences.

## MVP sitemap and navigation

The passenger journey is linear with local navigation. The global header shows Sign in and Sign up to guests and an account/sign-out state to authenticated users. An Admin link appears only for sessions with the server-side `admin` role. The journey flow itself does not require an account.

```mermaid
flowchart TD
    Entry["/ — Search"] -->|Valid search| Results["/results — Sample results"]
    Results -->|Choose available train + class| Passenger["/passenger-details — Demo details"]
    Passenger -->|Valid details| Review["/review — Final review"]
    Review -->|Complete demo review| Done["/review-complete — Demo review completed"]
    Results -->|Edit search| Entry
    Passenger -->|Back to results| Results
    Review -->|Edit passenger details| Passenger
    Done -->|Start again| Entry

    Global["Persistent shell on every screen:<br/>independent-demo disclosure · language switcher · footer"] -.-> Entry
    Global -.-> Results
    Global -.-> Passenger
    Global -.-> Review
    Global -.-> Done
```

Steps 1–3 account routes are separate from the journey sitemap: `/signup` creates a sample account, `/signin` authenticates an existing account and redirects to a sanitized `next` path or `/account`, `/account` requires a session, and `/admin` requires the server-side `admin` role. `/signin` and `/signup` redirect authenticated users to their account. The temporary dashboard demo adds `/dashboard` as a public preview and `/dashboard/roles` as a session-required, non-admin-only role-assignment page. None of these routes is required to search or review a sample journey.

### Navigation rules

- The top-level navigation contains only the product wordmark/title, a persistent `DEMO` indicator, and an English/Bangla language switcher.
- Keep the selected search and journey in in-memory flow state. Do not put passenger values in URLs, query strings, analytics, browser storage, or server requests.
- Search parameters may be represented in the route only if needed for navigation; prefer memory state and do not expose passenger data. On reload, reset to search and clear passenger values.
- A “Back” action returns to the preceding step without silently finalizing or submitting anything.
- The final screen offers “Start a new demo search”; it does not offer a ticket, booking number, payment, account, cancellation, or refund action.
- Operator is a server-assigned role record with no MVP route or runtime access. The `admin` role has a server-protected demonstration route; the temporary dashboard role page is not administrator-only yet and grants no Operator capability. Static fixture curation remains an offline engineering/review responsibility, not an MVP application experience.

## Approved system roles and experience boundaries

| Role | Approved MVP experience | Approved future responsibilities | Approved access boundary |
|---|---|---|---|
| **Passenger (application role `passenger`)** | Guest journey: search sample journeys, compare travel options, choose one train and available sample class, enter only approved demo details, and review. Optional account signup, sign-in, session, sign-out, and `/account`. | Search and review travel options; any future authenticated journey features require separate requirements. | Read-only access to fictional samples in MVP. No real booking, seat assignment, payment, ticket, or Operator/Admin controls. |
| **Operator (application role `operator`)** | A passenger account may carry the `operator` role, but no operator route, operator dashboard, or operator management capability exists. The temporary role page can display the role but grants no operator capability. Static sample-fixture curation remains an offline project responsibility. | Manage train schedules, fares, and availability within an explicitly assigned operator scope, under a future source/provenance and review workflow. | No other operator's records, user/operator administration, global configuration, passenger personal/payment details, or bookings by default. |
| **Admin (application role `admin`)** | A minimal `/admin` demonstration route is accessible only when the role is assigned server-side. `/dashboard` is a public preview; `/dashboard/roles` is temporarily available to any signed-in session, not administrators only. | Manage users, operator accounts/assignments, and allowlisted system configuration. | No implicit access to passenger PII, payment credentials, bookings/inventory, or editing operator schedules/fares. Production privileged changes need server-side authorization and audit requirements. |

The role names define approved boundaries. Steps 1–3 implement `passenger`/`operator`/`admin` role records and server-side route checks. The temporary dashboard demo adds a role selector, but not Operator functionality or a production management interface.

## Primary guest journey

1. **Search:** choose an origin, destination, and travel date from the sample fixture choices. The UI shows the independent-demo disclosure before search.
2. **Results:** review all matching single-train samples, including name/number, route, departure/arrival, duration, available sample classes, sample fare in BDT/৳, and sample seat count. Every operational value is labeled demo data.
3. **Choose:** select one listed train and one class with positive sample availability. Classes with zero sample availability remain visible as `Unavailable` but cannot be selected. No coach or seat number is offered.
4. **Passenger details:** enter only the owner-approved minimum demo fields. The exact field set is still a requirements blocker; do not design additional collection fields by assumption.
5. **Final review:** confirm the selected demo journey and entered values. “Edit” returns to the appropriate earlier step. There is no checkout or payment.
6. **Demo review complete:** present the exact English notice, or approved Bangla translation, and an explicit “no ticket/no reservation/no payment” status. Offer only a new demo search.

```mermaid
sequenceDiagram
    actor Guest
    participant Search as Search screen
    participant API as Read-only sample search API
    participant Results as Results screen
    participant Details as Passenger-details screen
    participant Review as Final review
    participant Complete as Demo completion
    Guest->>Search: Choose origin, destination, travel date
    Search->>Search: Validate required values and distinct stations
    Search->>API: POST /api/v1/journeys/search
    API-->>Results: Fictional matches, BDT/৳, bilingual labels, sample availability
    Guest->>Results: Select one available train and class
    Results->>Details: Continue (no seat selection)
    Guest->>Details: Enter only approved demo fields
    Details->>Review: Review journey and entered fields
    Guest->>Review: Complete demo review
    Review->>Complete: Show exact no-booking/no-payment notice
    Note over API,Complete: No reservation, payment, ticket or persisted passenger data
```

## Temporary dashboard and role-assignment flow (11 December 2026)

This is a non-MVP demonstration flow. It is not required for the passenger journey.

1. A visitor opens `/dashboard`. The shell, role totals, preview-access status, and disabled planned modules are visible without an account.
2. A visitor opens `/dashboard/roles` without a session. The page shows a sign-in prompt and no account data. Signing in returns to the role page through the sanitized `next` path.
3. Any signed-in demo account sees the temporary-access warning, role totals, and the Better Auth demo-account list. The page is not administrator-only during the preview.
4. The user selects Passenger, Operator, or Administrator for an account and saves. The server action re-checks the session and validates the submitted role; invalid or tampered values are rejected.
5. A successful save writes the role to MongoDB, refreshes `/dashboard`, `/dashboard/roles`, and `/account`, and announces the result. A failed save leaves the prior role unchanged and shows a safe error.
6. Legacy `user` values display as Passenger with a “Legacy role” label.
7. `/admin` still requires the server-side `admin` role. Assigning `admin` in the dashboard makes the protected route available; assigning Passenger or Operator denies it.
8. Planned modules remain disabled. The other dashboard pages are not implemented.

Before shared or production use, the role page must become administrator-only, role changes must be audited and protected against self-escalation and last-administrator removal, and the temporary warning must be removed.

## Decision and exception branches

| Condition | User experience |
|---|---|
| Required search value missing | Keep the user on Search; associate an inline error with each missing field, focus the first invalid field, and announce the error summary. |
| Origin equals destination | Keep current values, identify both fields as needing a different station pair, and do not call the API. |
| Search request pending | Preserve selections; show a clearly announced loading state; prevent duplicate submission; provide a cancel/edit option if the request can be aborted. |
| No matching fixture | Show a calm no-results state stating that no sample journey matches the chosen date/route; keep values and offer “Edit search.” Do not imply live train unavailability. |
| Result has zero sample seats in every class | Show the matching train and details with an unavailable badge. Disable class selection and continue action; explain that sample availability is zero and this is not live inventory. |
| Some classes have zero sample seats | Show all fixture classes; disable only zero-count classes and retain positive-sample classes as selectable. |
| API returns invalid search (`422`) | Show a localized correction message tied to the relevant field. Do not expose implementation codes as user text. |
| Rate limited (`429`) | Explain that search is temporarily limited, preserve search values, and provide retry timing when safe from `Retry-After`. |
| Service unavailable (`503`) or unexpected failure | Preserve values and show a recoverable error with “Try again”; do not fabricate results or present old results as current. |
| Passenger field invalid | Keep entered values in memory, associate each error with its field, focus/announce errors, and do not advance. Exact fields and validation await approval. |
| Language changed mid-flow | Update fixed interface text and both display-name locale selection while preserving all entered values and current step. |
| User completes final review | Show “Demo review completed,” the exact disclaimer, and no booking/ticket/payment identifier. |
| Browser reloads or user starts again | Return to Search and clear in-memory passenger values; no persistent passenger details or completed booking exists. |

## Future experiences explicitly outside MVP

These are not to be added to MVP navigation or visual states:

- **Seat selection:** only class-level choice is approved. Whole-run future seat assignment is an architecture proposal, not an MVP feature.
- **Checkout/payment:** not present. There is no payment entry, payment pending/success/failure, or simulated payment result.
- **Ticket confirmation:** not present. The completion state is an informational demo review, not a confirmed booking.
- **Operator management:** no operator route, schedule/fare/availability editor, publication workflow, or runtime access in the MVP. An `operator`-role account can sign in but receives no operator capability. The temporary dashboard role page does not change this.
- **Admin management:** no production user/operator/configuration management, production role management, or privileged operational controls. `/admin` is a role-enforcement demonstration only. The temporary `/dashboard/roles` page is a non-MVP, session-only demo and must be locked down before production.

Any later addition requires separately approved requirements, policy evidence, API/architecture review, and privacy/security design.
