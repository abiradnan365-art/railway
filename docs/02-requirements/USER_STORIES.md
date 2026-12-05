# User Stories and Acceptance Criteria

## Status

Revised Stage 2 stories based on the project owner's decisions dated 4 December 2026. Passenger details and exact localization/test configuration remain unresolved. These stories do not authorize implementation or establish official Bangladesh Railway policy.

## Passenger stories

### US-001 — Understand that this is a demonstration

**Priority:** Must  
**Related requirements:** R-F-001, R-F-009, R-NF-008, R-BR-003

As a passenger, I want to know that this is an independent prototype, so that I do not mistake it for an official railway service or a real booking.

**Acceptance criteria**

- Given any MVP screen in the search-to-final-review flow, when it is displayed, then an independent/demo-only disclosure is visible without requiring the passenger to open a separate help page.
- Given the passenger reaches the final review outcome, when the notice is shown in English, then it reads exactly: “Demo booking review completed. No ticket has been booked, no payment has been processed, and no reservation has been made with Bangladesh Railway.”
- Given the passenger selects Bangla, when the notice is shown, then it uses the owner-approved Bangla translation; the exact localized text is still to be approved.
- Given the prototype uses a Bangladesh Railway name, logo, or other official identity asset, then this criterion fails review; no such asset is permitted without explicit authorization.

### US-002 — Search sample journeys

**Priority:** Must  
**Related requirements:** R-F-002, R-F-003, R-F-004, R-F-017, R-BR-001

As a passenger, I want to search a travel date and one of the approved Bangladesh corridor pairs, so that I can see matching fictional single-train journeys.

**Acceptance criteria**

- Given a sample dataset with a journey that serves the selected origin before the destination on the selected date, when I submit those three values, then that journey appears in the results.
- Given the origin or destination is missing, when I submit the search, then no results are shown and the missing field is identified.
- Given origin and destination are the same, when I submit the search, then the search is rejected with a correction message.
- Given the destination precedes the origin in a service's ordered stops, when I search that pair, then that service is not returned as a valid journey.
- Given there is no fixture matching the selected date and ordered station pair, when the search completes, then a no-results state is displayed and I can revise the search.
- Given I select a corridor, when the search is available, then the sample domain includes Dhaka–Chattogram, Dhaka–Sylhet, and Dhaka–Rajshahi; reverse-direction support and intermediate stops remain to be confirmed.
- Given the selected date is outside a fixture's supported date range, when I search, then no matching service is shown and the result is not described as live availability.

### US-003 — Review available journey options

**Priority:** Must  
**Related requirements:** R-F-005, R-F-006, R-F-014, R-NF-008

As a passenger, I want to compare sample train and class details and know that all schedule, fare, and availability values are fictional, so that I can evaluate the flow without mistaking it for live information.

**Acceptance criteria**

- Given one or more matching fixture journeys, when results are shown, then each result identifies train name and number, departure and arrival stations and times, and travel duration.
- Given a matching result, when its class options are shown, then each class has a sample fare and sample seat-availability value.
- Given any schedule, time, duration, fare, or availability is displayed, then it is visibly labeled fictional demonstration data; class options are labeled sample choices.
- Given a fixture lacks a required display value, then the value is not invented and the affected result is not presented as complete.
- Given no result matches, when the result state is shown, then it does not display a fabricated train, schedule, fare, or availability value.

### US-004 — Select and review a journey

**Priority:** Must  
**Related requirements:** R-F-007, R-F-008, R-F-011, R-F-013

As a guest passenger, I want to select a journey date, train, and class and provide only the necessary passenger details, so that I can inspect a final review without booking or paying.

**Acceptance criteria**

- Given a result contains at least one selectable class/option, when I select one, then the review step opens for that result and option.
- Given a result has no selectable class/option in its fixture, then it cannot be selected or submitted for demo completion.
- Given I am on the review step, when I compare it with my selected result, then the origin, destination, date, service label, and class/option match exactly.
- Given a required option is not selected, when I try to continue, then the flow identifies the missing selection and does not complete.
- Given the passenger-details field set is approved, when I reach the review, then only those approved fields are requested and validated; field names and rules remain open.
- Given I switch languages while entering details, then entered values are preserved and no field is silently altered.
- Given I return to results from review, then I can choose a different result without the previous choice being silently retained as the final selection.

### US-005 — Finish at the final booking review

**Priority:** Must  
**Related requirements:** R-F-009, R-F-010, R-F-012, R-NF-005, R-NF-006, R-NF-010

As a passenger, I want to see a final review and a clear demo notice, so that I can check the information without an implied booking or payment.

**Acceptance criteria**

- Given I have entered the approved passenger details and reviewed a valid sample selection, when I finish the review, then the exact R-F-009 notice is displayed in the selected language.
- Given the final review outcome is displayed, then there is no subsequent payment step, simulated payment success, ticket, reservation, or confirmed-booking claim.
- Given any point in the flow, then there is no field for payment credentials.
- Given the flow is run with external network access disabled, then search and final review remain available and no Railway or payment-provider request is attempted.
- Given the flow is left or restarted, then no real or claimable booking is shown; passenger-detail clearing/retention follows the decision approved for R-F-012.
- Given an MVP screen offers cancellation, rescheduling, or refund, then the MVP fails scope review.

### US-006 — Switch between English and Bangla

**Priority:** Must  
**Related requirements:** R-F-013, R-NF-007

As a passenger, I want to switch between English and Bangla, so that I can use the flow in my preferred supported language.

**Acceptance criteria**

- Given a first visit, when the UI loads, then English is selected by default.
- Given any core-flow screen, when I activate the language switcher, then fixed labels, instructions, errors, disclosures, and final-review wording switch to the chosen language.
- Given entered search or passenger details, when I switch language, then all values remain unchanged.
- Given Bangla is selected, then every fixed user-facing string has an approved Bangla translation; train/station name transliteration and user-entered text follow the separately approved localization rule.

### US-007 — Use the journey flow accessibly

**Priority:** Must  
**Related requirements:** R-NF-001, R-NF-002

As a passenger, I want the core journey flow to work with a keyboard and accessible form labels, so that I can use it without relying only on a pointer.

**Acceptance criteria**

- Given keyboard-only input, when I complete search, selection, passenger details, and final review, then every interactive control is reachable and operable.
- Given a required value or invalid value, when validation runs, then the error is programmatically associated with the relevant control and is available to assistive technology.
- Given each MVP screen, then semantic HTML and accessible names are used for landmarks, controls, and status messages.
- Given normal text, large text, or meaningful UI controls/states, then contrast meets the proposed WCAG 2.2 AA ratios: 4.5:1 for normal text, 3:1 for large text and non-text UI.
- Before release review, automated accessibility checks report zero critical or serious findings on agreed MVP pages. Manual assistive-technology coverage remains to be confirmed.

### US-008 — Use the flow on supported screen sizes

**Priority:** Must  
**Related requirements:** R-NF-003

As a passenger, I want the mobile-first flow to remain readable and usable on mobile, tablet, laptop, and desktop screens.

**Acceptance criteria**

- Given each approved viewport, when each core-flow screen is rendered, then there is no page-level horizontal overflow and all required controls remain usable.
- The proposed viewport test matrix is 320×568, 375×812, 768×1024, 1024×768, and 1440×900 CSS pixels; confirm before implementation.

### US-009 — Meet the mobile performance target

**Priority:** Must  
**Related requirements:** R-NF-004

As a project owner, I want the core experience to reach a Lighthouse mobile Performance score of at least 90 under a repeatable configuration, so that performance is measured consistently.

**Acceptance criteria**

- For each agreed route/template, run five cold-cache mobile Lighthouse navigation audits using pinned Lighthouse and Chrome versions and the same mobile emulation/simulated throttling configuration.
- The median Performance score for each route/template is at least 90.
- The release record contains the versions, configuration, target URL, and all five scores; changing the environment invalidates direct comparison.

## Data curator story

### US-010 — Review fictional sample data before publication

**Priority:** Must  
**Related requirements:** R-F-014, R-NF-005, R-NF-008, R-TC-005

As the person preparing sample data, I want all fictional timetable, fare, and availability values clearly labeled, so that no value is mistaken for live Bangladesh Railway information.

**Acceptance criteria**

- Given a sample-data release, when it is reviewed, then every schedule, fare, and availability value used in the UI is marked fictional/demo and checked against the three approved corridors.
- Given a result or review screen, when sample values appear, then no label claims they are live, current, or official Bangladesh Railway information.
- Given a required fixture field is absent, then the release review fails rather than allowing the UI to fabricate a value.

## Deferred stories

These are not MVP stories and require later requirements, policy research, and explicit approval:

- Passenger registration, identity verification, profile, and saved travelers.
- Real or live schedule and inventory lookup; the MVP architecture must leave an extension path.
- Multi-train journeys/transfers; the MVP architecture must leave an extension path.
- Seat map or specific-seat selection.
- Real payment, payment failure/reconciliation, and ticket issuance.
- Booking history, cancellation, rescheduling, refunds, and support workflows.
- Administrative interfaces and operational reporting.

## Story-level missing decisions

1. Define the necessary passenger-detail field list, validation, and retention/clearing behavior.
2. Decide whether train names/numbers are fictional or may use real identities with fictional schedules.
3. Confirm whether each corridor supports both directions and which intermediate stops appear.
4. Define the sample schedule's supported travel date(s), including handling of overnight arrivals.
5. Decide how sample availability is represented, including zero availability and eligibility for class selection.
6. Approve the Bangla translation of the exact final-review notice and rules for station/train labels.
7. Pin Lighthouse and Chrome versions and confirm test route/templates and the viewport matrix.
8. Assign an owner to review the static fictional data.
