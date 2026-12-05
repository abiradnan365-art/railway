# Project Overview

## Status

Stage 1 discovery record, updated after the project owner's Stage 2 MVP decisions on 4 December 2026. Those decisions approve requirements and scope only; they do not authorize application-code implementation.

## Project vision

Explore a full-stack railway ticket booking system for Bangladesh-facing passenger journeys. The approved MVP is a **guest-only, static-data journey search and final-review prototype**, with no real transaction or booking. It covers Dhaka–Chattogram, Dhaka–Sylhet, and Dhaka–Rajshahi with fictional schedules, fares, and availability. The project is independent and is not affiliated with Bangladesh Railway.

No access to official railway APIs, operational systems, or payment integrations is assumed. The prototype must not imply that a displayed journey, fare, seat, booking, or payment is an official Bangladesh Railway offer or reservation.

## Confirmed direction

| Topic | Confirmed |
|---|---|
| Initial release goal | Booking-flow prototype without real transactions |
| Initial user group | Passengers |
| Domain context | Bangladesh railway booking workflows |
| Affiliation / integrations | Independent project; no official API or payment integration is assumed |
| MVP access | Guest-only |
| MVP corridors | Dhaka–Chattogram, Dhaka–Sylhet, Dhaka–Rajshahi |
| MVP journey type | Single train; architecture extensible to future multi-train journeys |
| MVP data | Static, fictional schedules, fares, and seat availability, labeled as demonstration data |
| Final outcome | Final booking review only; no real booking, ticket, payment, or simulated payment success |
| Languages | Bangla and English; English default with a language switcher |
| Devices/accessibility | Mobile-first responsive across mobile/tablet/laptop/desktop; semantic HTML, keyboard support, accessible labels, sufficient contrast |
| Performance goal | Lighthouse Performance 90+ on mobile under a defined, repeatable configuration |

## Stakeholders and users

### Confirmed

- **Passenger / prospective passenger:** the initial user who should be able to explore a journey and its booking flow.
- **Project owner:** the requester is setting the product direction. Their operational role and any other decision-makers have not been identified.

### Domain stakeholders to validate

- Bangladesh Railway as the real-world railway operator and publisher of reference information. This project has no stated relationship with it.
- Railway station and train operations, ticketing, customer support, and payment providers are relevant domain actors, but no participation or integration with them is confirmed.

## Approved first-release boundary

- Guests search only the three approved city-pair corridors and select a travel date, train, and class from static sample fixtures.
- Results show train name/number, departure/arrival stations and times, duration, available sample classes, and a sample fare and seat-availability value per class. Schedule, fare, and availability values are fictional and must never be represented as live Bangladesh Railway information.
- Passengers enter only the minimum details approved as necessary for the demonstration. The exact field set and retention/clearing behavior remain open.
- The flow ends at a final booking review and displays the exact notice recorded in `docs/02-requirements/REQUIREMENTS.md`. It does not create a reservation, issue a ticket, process payment, simulate payment success, or claim a confirmed booking.
- No official railway/payment integration, account registration, cancellation, refund, or after-sales flow is included in the MVP.
- Preserve an architectural extension path for future multi-train journeys and real railway-data integration; neither is implemented in this MVP.

## Product goals

1. Make the passenger search, selection, and final-review flow understandable and usable.
2. Demonstrate realistic corridor structure without presenting fictional schedule/fare/availability values as current or official.
3. Keep the system's independent, non-affiliated status clear on every core-flow screen.
4. Support both Bangla and English and meet approved accessibility, responsive-design, and mobile performance acceptance criteria.

Success measures, expected users/testers, exact supported browser versions, and the passenger-data lifecycle have not yet been defined.

## Key risks and dependencies

- **Data freshness:** Bangladesh Railway's timetable landing page was updated on 11 June 2026, but the linked eastern and western schedule pages identify their PDFs as timetable no. 54, effective 10 March 2025. Those files may not be sufficient to assert current operations.
- **Inventory correctness:** the public sources reviewed do not describe the official seat-allocation algorithm or expose a supported API for this independent project.
- **Misrepresentation:** demo inventory, prices, reservations, payments, and refunds could be mistaken for official services unless clearly labeled and kept separate from official channels.
- **Operational policy:** cancellation, refund, ticket eligibility, passenger identification, booking limits, and payment rules must not be copied from stale or unofficial web pages without authoritative confirmation.
- **Scope growth:** nationwide routes, international services, commuter/local services, and administrative workflows substantially expand data and policy needs.

## Remaining MVP questions

The following details were not settled by the approved direction and must not be invented:

- Which passenger-detail fields are necessary, how are they validated, and when are they cleared?
- Are train names/numbers fictional, or may real train identities be paired with fictional schedules?
- Are the three corridors bidirectional, and which intermediate stops are shown?
- Which travel dates are supported, and how are overnight arrivals and duration represented?
- Which sample classes are offered, how is availability shown, and what happens at zero availability?
- What is the approved Bangla translation of the final-review notice, and how are station/train names localized?
- Which exact Lighthouse/Chrome versions, test pages, viewports, and browser matrix are release criteria?
- Who owns sample fixture review, and what technology/deployment/data-retention choices apply?

The MVP proposal and decision log are maintained in [MVP scope](../02-requirements/MVP_SCOPE.md) and [Business rules](BUSINESS_RULES.md). Approval of those requirements is not implementation approval.

## Sources

- [Bangladesh Railway official home](https://railway.gov.bd/) — links to its e-ticket portal and Rail Sheba app; accessed 3 December 2026.
- [Bangladesh Railway official e-ticket portal](https://eticket.railway.gov.bd/en) — page identifies Bangladesh Railway and describes search, select, and pay; accessed 3 December 2026.
- [Bangladesh Railway official train schedules landing page](https://railway.gov.bd/pages/static-pages/691997d5933eb65569ddf8e2) — lists separate eastern and western schedules; page states last content update 11 June 2026.
- [Bangladesh Railway eastern schedule page](https://railway.gov.bd/pages/static-pages/691997bf933eb65569ddec51) and [western schedule page](https://railway.gov.bd/pages/static-pages/691997b8933eb65569dde71d) — both identify timetable no. 54, effective 10 March 2025.
