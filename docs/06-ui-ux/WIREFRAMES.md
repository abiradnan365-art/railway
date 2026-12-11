# Low-Fidelity Wireframes

## Status and interpretation

These structural wireframes describe proposed MVP screens and states. The three-role model and access boundaries are approved as of 4 December 2026; the remaining wireframe details are proposals, not implementation instructions or pixel-perfect visual designs. Mermaid flow diagrams and responsive ASCII sketches are used as actual visual wireframes supported by this documentation environment.

Only the guest Passenger search-to-final-review flow is in scope. Passenger, Operator, and Admin are defined as system roles; Steps 1–3 add the account, session, and minimal `/admin` role-enforcement screens. A temporary, non-MVP dashboard preview and session-required role-assignment page are recorded in ADR-0021. Operator experiences and production Admin management screens remain future scope. There is no seat map, seat number selection, checkout/payment, ticket confirmation, Operator UI, or production Admin management UI in the approved MVP.

## Shared responsive shell

### Mobile (320–767 CSS px)

```text
+--------------------------------------+
| Railway Demo                 [EN | বাং]|
| INDEPENDENT DEMONSTRATION            |
| Not Bangladesh Railway's official   |
| booking service.                     |
+--------------------------------------+
| Main content                         |
|                                      |
| Single-column forms/cards            |
| Full-width primary action            |
|                                      |
+--------------------------------------+
| Fictional schedules, fares and       |
| availability · No ticket/payment     |
+--------------------------------------+
```

### Tablet / desktop (>=768 CSS px)

```text
+------------------------------------------------------------------+
| Railway Demo     INDEPENDENT DEMONSTRATION       [English | বাংলা]|
| Not Bangladesh Railway's official booking service.               |
+------------------------------------------------------------------+
| Main content, max width ~72rem, centered                         |
|                                                                  |
| Forms: single column until fields comfortably fit side by side.  |
| Result/review: one main column; optional summary rail on wide     |
| desktop only when it does not duplicate or obscure key details.  |
+------------------------------------------------------------------+
| Fictional schedules, fares and availability · No ticket/payment  |
+------------------------------------------------------------------+
```

The shared disclosure and language control remain visible at every flow step. Do not use a fixed/sticky footer that obscures content, focus, or mobile keyboard input.

## Search

```mermaid
flowchart TB
    subgraph Search["SEARCH — mobile first"]
      direction TB
      Header["Product title · DEMO badge · Language switch"]
      Disclosure["Independent demonstration; not official Bangladesh Railway"]
      Title["Find a sample train"]
      Origin["Origin station [select]"]
      Destination["Destination station [select]"]
      Date["Travel date [date input]"]
      Hint["Schedules, fares and availability are fictional"]
      Error["Inline validation summary / field errors"]
      Submit["[Search sample trains]"]
      Header --> Disclosure --> Title --> Origin --> Destination --> Date --> Hint --> Error --> Submit
    end
```

## Operator and production Admin management screens (future scope only)

No production management screens or dashboards are specified for these roles in this MVP. The minimal `/admin` route is a server-side role-enforcement demonstration and manages nothing. Future Operator views may manage schedules, fares, and availability only within that Operator's assigned scope and an approved review/publication workflow. Future Admin views may manage users, Operators, and an allowlist of system configuration. These capabilities require approved workflows, server-enforced access boundaries, audit requirements, and separate wireframes before design or implementation. Neither role receives passenger/payment data or cross-operator access by default.

### Temporary dashboard and role-assignment demo (implemented 11 December 2026)

This is a non-MVP demonstration, not an approved management console:

1. `/dashboard`: public preview shell with a dark desktop sidebar, mobile navigation, account role totals, temporary-access status, and disabled planned modules.
2. `/dashboard/roles` for guests: sign-in prompt and no role data. `/dashboard/roles` for any signed-in account: temporary-access warning, role totals, demo-account list, per-account role selector, save action, and success/error feedback.
3. `/dashboard/roles` is not administrator-only yet. The server re-checks the session and validates the submitted role before writing.
4. `Operators`, `Schedules`, `Fares`, `Availability`, and `Settings` are labelled as planned and have no pages.
5. `/admin` remains administrator-only and is linked from the dashboard only for administrators.

Before production, replace the session-only guard with administrator-only access, add audited changes and self-escalation/last-administrator safeguards, and design the remaining modules through separate approval.

### Page hierarchy

1. Shared header and persistent demo disclosure.
2. Page heading and one-sentence explanation.
3. Origin, destination, and date fields in logical keyboard order.
4. Inline validation and optional error summary.
5. Primary search action.
6. Short sample-data/no-live-inventory note.

On wide viewports, origin and destination may share a row; date and submit may share a second row. At mobile widths the order is a single column. Do not introduce passenger count, class, seat, account, or payment fields in search.

## Results

```mermaid
flowchart TB
    subgraph Results["RESULTS — journey and class are sample data"]
      direction TB
      Header["Shared header + disclosure + language switch"]
      SearchSummary["Dhaka → Chattogram · Selected date · [Edit search]"]
      DemoLabel["DEMONSTRATION DATA · Not live"]
      Card1["Train name + sample number"]
      Route1["Origin · departure time → destination · arrival time"]
      Duration1["Duration · schedule label"]
      Classes1["Sample classes: class · ৳ sample fare · sample seats"]
      Choose1["( ) Select available class"]
      Zero1["Unavailable class · 0 sample seats · disabled"]
      CardAction1["[Continue with selected train/class]"]
      Empty["No matching sample journeys? Edit route/date."]
      Header --> SearchSummary --> DemoLabel --> Card1 --> Route1 --> Duration1 --> Classes1 --> Choose1 --> Zero1 --> CardAction1
      SearchSummary -. no results .-> Empty
    end
```

### Result-card behavior

- Display train name and number, selected origin/destination, local times, overnight indicator if applicable, and duration.
- Mark each result and every fare/availability as demonstration data.
- Group classes under the train; display BDT as `৳` and sample seat count.
- A class with zero sample availability remains visible and explicitly unavailable, but is not focusable as a selectable option. Its status must still be understandable to screen readers.
- The continue action stays disabled until the user chooses one positive-sample class.
- A result with all classes unavailable remains in the list and is not selectable.
- There is no seat map, coach selector, seat-number field, or reservation claim.

## Passenger details

```mermaid
flowchart TB
    subgraph Passenger["PASSENGER DETAILS — fields pending owner approval"]
      direction TB
      Header["Shared header + disclosure + language switch"]
      Progress["1 Search  →  2 Choose  →  3 Details  →  4 Review"]
      Summary["Selected sample train/class · date · [Change]"]
      Notice["Demo only · No reservation is being made"]
      Fields["Approved minimum passenger fields only"]
      Errors["Inline errors linked to fields"]
      Privacy["Values stay in this temporary demo flow"]
      Back["[Back to results]"]
      Continue["[Review details]"]
      Header --> Progress --> Summary --> Notice --> Fields --> Errors --> Privacy --> Back
      Privacy --> Continue
    end
```

Exact field labels, count, input types, and validation are intentionally placeholders until the owner approves the minimum field set. Never infer NID/passport, date of birth, address, gender, phone, or email fields from real railway workflows.

## Final review

```mermaid
flowchart TB
    subgraph Review["FINAL REVIEW — not checkout"]
      direction TB
      Header["Shared header + disclosure + language switch"]
      Title["Review your demo journey"]
      Journey["Travel date · train name/number · stations · times · duration"]
      Class["Selected sample class · BDT (৳) sample fare"]
      Availability["Sample availability · clearly not live/reservable"]
      Passenger["Entered approved demo details"]
      Edit["[Edit details]"]
      Finish["[Complete demo review]"]
      NoPayment["No payment step · no ticket · no reservation"]
      Header --> Title --> Journey --> Class --> Availability --> Passenger --> Edit
      Passenger --> Finish --> NoPayment
    end
```

“Checkout” is not a screen or label in this MVP. The primary action must not read “Book,” “Pay,” “Confirm ticket,” or imply a reservation.

## Demo review completion

```text
+----------------------------------------------------+
| Railway Demo                 [English | বাংলা]     |
| INDEPENDENT DEMONSTRATION                          |
+----------------------------------------------------+
| Demo booking review completed                      |
|                                                    |
| No ticket has been booked, no payment has been     |
| processed, and no reservation has been made with  |
| Bangladesh Railway.                                |
|                                                    |
| [Start a new demo search]                          |
+----------------------------------------------------+
```

The exact English notice must match the approved requirement. Bangla completion text must use the owner-approved translation. The screen must not display a booking reference, seat number, ticket QR code, payment receipt, success checkmark styled as a confirmed booking, or “Your ticket is confirmed.”

## No-results and error wireframe

```text
+--------------------------------------+
| Search results                       |
| Dhaka → Sylhet · selected date       |
+--------------------------------------+
| No matching sample journeys         |
|                                      |
| No fictional fixture matches this   |
| route/date. This is not live train   |
| availability.                        |
|                                      |
| [Edit search]                        |
+--------------------------------------+
```

For service errors, keep the same context and values, use a localized alert with a retry action, and avoid showing stale results as if refreshed. Validation errors appear next to fields and in a focused/announced summary.

## Responsive layout rules

| Viewport category | Layout |
|---|---|
| Mobile, 320–767 px | One-column flow; full-width controls and actions; result cards stack; no horizontal scrolling; preserve visible focus when virtual keyboard opens. |
| Tablet, 768–1023 px | Centered content with readable max width; search endpoints may share a row; results remain stacked unless comparison is clear. |
| Laptop/desktop, 1024 px and wider | Centered bounded content; search fields may use a grid; result cards may show key schedule data side by side while retaining clear reading order. |
| 1440 px and wider | Do not stretch text/card lines to viewport edges; retain a comfortable measure and whitespace. |

Verify at the approved proposed test sizes: 320×568, 375×812, 768×1024, 1024×768, 1440×900 CSS px. No core action may be hidden below an overlay or require horizontal page scrolling.
