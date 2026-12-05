# User Flows

## Status and scope

Stage 6 UI/UX design proposal for review. The three-role model and access boundaries are approved as of 4 December 2026; page flows and visual design remain proposals. The MVP remains guest-only, static fictional data, single-train journeys, class selection, minimum approved passenger details, final review, and a non-booking completion notice.

The Stage 2 MVP explicitly excludes seat-map/seat selection, checkout/payment, ticket confirmation/issuance, cancellations/refunds, and an admin console. The project defines three conceptual system roles, but Operator and Admin experiences are future scope only. The Stage 3/4 future inventory and payment proposals are not passenger-facing MVP workflows. This document does not add those excluded experiences.

## MVP sitemap and navigation

The passenger journey is linear with local navigation; no account or admin navigation is present.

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

### Navigation rules

- The top-level navigation contains only the product wordmark/title, a persistent `DEMO` indicator, and an English/Bangla language switcher.
- Keep the selected search and journey in in-memory flow state. Do not put passenger values in URLs, query strings, analytics, browser storage, or server requests.
- Search parameters may be represented in the route only if needed for navigation; prefer memory state and do not expose passenger data. On reload, reset to search and clear passenger values.
- A “Back” action returns to the preceding step without silently finalizing or submitting anything.
- The final screen offers “Start a new demo search”; it does not offer a ticket, booking number, payment, account, cancellation, or refund action.
- Operator and Admin are defined future roles, but have no MVP route or runtime access. Static fixture curation remains an offline engineering/review responsibility, not an MVP application experience.

## Approved system roles and experience boundaries

| Role | Approved MVP experience | Approved future responsibilities | Approved access boundary |
|---|---|---|---|
| **Passenger** | Guest flow: search sample journeys, compare travel options, choose one train and available sample class, enter only approved demo details, and review. No account is created. | Search and review travel options; any future authenticated features require separate requirements. | Read-only access to fictional samples in MVP. No real booking, seat assignment, payment, ticket, or Operator/Admin controls. |
| **Operator** | No sign-in, route, or management capability. Static sample-fixture curation remains an offline project responsibility. | Manage train schedules, fares, and availability within an explicitly assigned operator scope, under a future source/provenance and review workflow. | No other operator's records, user/operator administration, global configuration, passenger personal/payment details, or bookings by default. |
| **Admin** | No sign-in, dashboard, route, or runtime capability. | Manage users, operator accounts/assignments, and allowlisted system configuration. | No implicit access to passenger PII, payment credentials, bookings/inventory, or editing operator schedules/fares. Privileged changes need future server-side authorization and audit requirements. |

The role names define approved boundaries only; they do not imply authentication, database persistence, screens, or endpoints exist. The MVP has no role selector or role-based navigation.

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
- **Operator management:** no sign-in, schedule/fare/availability editor, publication workflow, or runtime access in the MVP.
- **Admin management:** no sign-in, user/operator/configuration management, admin dashboard, or role management in the MVP.

Any later addition requires separately approved requirements, policy evidence, API/architecture review, and privacy/security design.
