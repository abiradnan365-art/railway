# Business Rules

## Status and interpretation

This is the discovery register, updated after the project owner's Stage 2 MVP approval on 4 December 2026. It separates:

- **Confirmed project direction:** explicitly provided by the project owner.
- **Verified domain fact:** stated by a cited official source, with source date/limitations.
- **Approved MVP decision:** an approved project-specific rule; it is not Bangladesh Railway policy.
- **Open:** evidence or a product decision is still required.

No operational rule below should be construed as an official Bangladesh Railway policy unless explicitly identified as a sourced fact. This project is independent and has no confirmed official railway or payment integration.

## Confirmed project direction

| ID | Rule / decision | Status | Basis |
|---|---|---|---|
| P-01 | The initial release is a booking-flow prototype without real transactions. | Confirmed | Project owner, 3 December 2026. |
| P-02 | Passengers are the initial user group. | Confirmed | Project owner, 3 December 2026. |
| P-03 | The product is independent and must not assume official Bangladesh Railway APIs or payment integrations. | Confirmed | Project owner, 3 December 2026. |
| P-04 | Bangladesh railway booking workflows are the initial domain context. | Confirmed | Project owner, 3 December 2026. |
| P-05 | Initial MVP is guest-only, uses the three specified corridors, static fictional schedules/fares/availability, and supports single-train journeys. | Approved for MVP | Project owner, 4 December 2026. |
| P-06 | Display sample train details, classes, fares, and availability with explicit demo labels; do not present them as live Railway information. | Approved for MVP | Project owner, 4 December 2026. |
| P-07 | Collect only passenger details needed for the demo; never collect real payment credentials. | Approved principle; fields and retention open | Project owner, 4 December 2026. |
| P-08 | End at a final booking review; no real or simulated payment success, ticket generation, reservation, or confirmed-booking claim. | Approved for MVP | Project owner, 4 December 2026. |
| P-09 | Use Bangla and English, English default, with a language switcher. | Approved for MVP | Project owner, 4 December 2026. |
| P-10 | Mobile-first responsive interface across mobile/tablet/laptop/desktop; semantic HTML, keyboard navigation, accessible labels, and sufficient contrast. | Approved for MVP | Project owner, 4 December 2026. |
| P-11 | Target Lighthouse Performance score 90+ on mobile under a defined test configuration. | Approved target; exact test environment open | Project owner, 4 December 2026. |

## Verified domain facts from official sources

| ID | Fact | Source and qualification |
|---|---|---|
| D-01 | Bangladesh Railway publishes separate eastern and western train schedules. | [Official schedule index](https://railway.gov.bd/pages/static-pages/691997d5933eb65569ddf8e2). |
| D-02 | The linked eastern and western schedule pages identify timetable no. 54, effective 10 March 2025. | [Eastern](https://railway.gov.bd/pages/static-pages/691997bf933eb65569ddec51), [western](https://railway.gov.bd/pages/static-pages/691997b8933eb65569dde71d). Current validity is not confirmed. |
| D-03 | The official e-ticket portal describes a search/select/pay flow and identifies CCSRTS as ticket issuer. | [Official portal](https://eticket.railway.gov.bd/en). |
| D-04 | An official Railway e-ticket instruction page describes search inputs including date, origin, destination, train, class, and ticket count, followed by availability/fare display. | [Instructions](https://railway.gov.bd/pages/static-pages/691997d2933eb65569ddf747), last updated 27 March 2022; its payment and ticket-print instructions may be stale. |
| D-05 | The official Railway site links customers to Rail Sheba and the official e-ticket website. | [Bangladesh Railway home](https://railway.gov.bd/). |

## Approved MVP decisions

These decisions define this project's MVP only. They are not official Bangladesh Railway rules and do not authorize implementation.

| ID | Decision | Rationale / trade-off |
|---|---|---|
| DEC-MVP-001 | Guest-only passenger access; no account registration. | Approved 4 December 2026. |
| DEC-MVP-002 | Include Dhaka–Chattogram, Dhaka–Sylhet, and Dhaka–Rajshahi corridors. | Approved 4 December 2026; reverse directions and intermediate stops remain open. |
| DEC-MVP-003 | Use static fictional schedules, fares, and availability with clear demo labeling. | Approved 4 December 2026; prevents misleading live-data claims. |
| DEC-MVP-004 | Offer single-train journeys only; preserve architecture extensibility for future multi-train journeys and real railway-data integration. | Approved 4 December 2026; no live integration or multi-train journey in MVP. |
| DEC-MVP-005 | Display train name/number, departure/arrival stations and times, duration, available classes, and a sample fare/availability value for each class. | Approved 4 December 2026; train identity and class label source remain open. |
| DEC-MVP-006 | Collect only passenger details needed for the demonstration; no real payment credentials. | Approved principle 4 December 2026; field list and retention lifecycle remain open. |
| DEC-MVP-007 | End at final booking review; do not process or simulate payment success, create a booking/reservation, or generate a ticket. | Approved 4 December 2026. |
| DEC-MVP-008 | Display the exact English final-review notice provided by the owner. | Approved 4 December 2026; Bangla translation remains to be approved. |
| DEC-MVP-009 | Provide Bangla and English; default to English and offer a language switcher. | Approved 4 December 2026; station/train-name localization remains open. |
| DEC-MVP-010 | Mobile-first responsive experience; semantic HTML, keyboard navigation, accessible labels, and sufficient color contrast. | Approved 4 December 2026; WCAG 2.2 AA contrast thresholds are documented as measurable baseline. |
| DEC-MVP-011 | Target Lighthouse Performance ≥90 on mobile using a defined, repeatable configuration. | Approved 4 December 2026; versions, test pages, and environment remain open. |

## Open business rules

| ID | Question requiring a decision or authoritative evidence | Why it matters |
|---|---|---|
| O-01 | Which passenger-detail fields are necessary, how are they validated, and when are they cleared? | Prevents excess collection and defines privacy-safe form behavior. |
| O-02 | Should train names/numbers be fictional or may real identities be paired with fictional schedules? | Avoids implying an actual service is operating on invented times. |
| O-03 | Are the three corridors available in both directions, and which intermediate stops should be shown? | Defines route search and stop sequences. |
| O-04 | Which travel dates/date range do the fictional schedules support? How are overnight arrival and duration shown? | Needed for date search and meaningful duration. |
| O-05 | Which sample classes are offered, how is availability represented, and what happens when availability is zero? | Needed for selection and result behavior; official class/seat rules are unverified. |
| O-06 | What is the approved Bangla translation of the exact English final-review notice? | Required for correct bilingual safety messaging. |
| O-07 | Should station/train names be shown in Bangla, English, or both? How is user-entered content handled when switching language? | Defines localization and data presentation. |
| O-08 | Which Lighthouse/Chrome versions, page templates, viewport set, and browser matrix form the release test configuration? | Makes the 90+ score and responsive acceptance reproducible. |
| O-09 | Who owns review of the static fictional data? | Establishes responsibility for consistency and labeling. |
| O-10 | What technology stack, deployment target, and passenger-data storage location/lifecycle are approved? | Needed for architecture and privacy review. |

## Policy rules explicitly not adopted

The following remain **unverified and must not be implemented as Railway policy** based on Stage 1 research:

- Ticket-purchase advance window and maximum number of tickets per passenger/account.
- NID, birth-registration, passport, phone, or other identity/verification requirements.
- Train-specific operating days, holiday exceptions, or real-time status.
- Class catalogue, coach layouts, seat numbers, seat selection, or capacity.
- Segment-based seat reuse, seat holds, release timing, or concurrency behavior.
- Current payment methods, payment fees, payment failure handling, or settlement rules.
- Cancellation eligibility, cutoff times, deductions, refund timing/channels, service-charge treatment, and no-show rules.

## Source references

- Bangladesh Railway official home: https://railway.gov.bd/
- Official schedule index: https://railway.gov.bd/pages/static-pages/691997d5933eb65569ddf8e2
- Eastern timetable page: https://railway.gov.bd/pages/static-pages/691997bf933eb65569ddec51
- Western timetable page: https://railway.gov.bd/pages/static-pages/691997b8933eb65569dde71d
- Official e-ticket portal: https://eticket.railway.gov.bd/en
- Official e-ticketing instructions, last updated 27 March 2022: https://railway.gov.bd/pages/static-pages/691997d2933eb65569ddf747

## Rules explicitly not adopted

The following remain unverified and are not MVP rules: current official station identifiers/aliases, operating days and exceptions, official train schedules, saleable class catalogue, fare policy, real seat availability, seat allocation/segment reuse, booking holds, ticket eligibility, identity rules, ticket limits, payment methods, cancellations, refunds, no-show handling, and real-time status. Do not reproduce these as official behavior based on Stage 1 research.

## Review gate

The project owner has approved the Stage 2 MVP direction, not implementation. The updated requirements, user stories, and MVP scope are presented for review. Do not begin application-code implementation or proceed to the next development stage until the project owner approves the updated documents and later explicitly authorizes implementation.
