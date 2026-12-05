# Domain Research

## Purpose and evidence policy

This is Stage 1 research for an independent passenger booking-flow prototype, not a statement of affiliation with Bangladesh Railway. “Verified” below means that the cited source states the fact; it does not guarantee that the fact remains operationally current. Rules not confirmed in authoritative material are marked **unverified** or **open** rather than inferred as Bangladesh Railway policy.

Research accessed 3 December 2026. Official Bangladesh Railway sources are prioritized. Third-party search results were not treated as authoritative evidence for current fares, booking limits, seat availability, or cancellation/refund rules.

## Railway stations, routes, and intermediate stops

### Verified from official sources

- Bangladesh Railway's public timetable index separates train schedules into eastern and western regions.
- The published timetable is organized around train services and includes route/schedule information in downloadable regional PDFs.
- Bangladesh Railway lists a resource titled “Stations, train seats and reservation charges for additional coaches/seats” on its public site. The linked resource's detailed contents were not available from the retrieved page, so this research does not assert a complete station catalogue, coach allocation, or charge table.
- The official e-ticket portal is linked from Bangladesh Railway's official website.

### Not established

- A current, complete, downloadable station-and-station-code master list.
- Whether every published stopping point can be selected as an online origin/destination.
- How the official system handles stations with alternate names, Bangla/English spellings, junction aliases, closed stations, or temporary service changes.
- Whether every train stops at every intermediate station shown in its timetable, and how station arrival/departure times should be interpreted for a given service.

### Implication for the project

Representing a journey requires ordered stops for a particular train service/run, not only a pair of route endpoints. Stable station identifiers and alias/language handling are important data questions, but the authoritative identifiers and source feed remain to be found. Any prototype station set should be labeled as a sample and versioned with its source and effective date.

## Trains, schedules, and operating days

### Verified from official sources

- The official schedule landing page links to separate eastern and western schedules.
- The current official landing page says its content was last updated 11 June 2026. The linked regional schedule pages identify their documents as timetable no. 54, effective 10 March 2025.
- The official e-ticket portal offers journey search; the Railway's 2022 e-ticketing instructions describe entering travel date, origin, destination, train, class, and ticket count.

### Not established

- Whether the March 2025 timetable PDFs remain the authoritative operating schedules in December 2026.
- A current authoritative schedule API, machine-readable feed, or permitted way for this project to synchronize changes.
- Train-specific weekly rest days, holiday exceptions, short-term cancellations, late-running status, and time-zone conventions from a current source.
- The exact distinction and identifiers used for train, direction/service number, scheduled run, and travel date in official data.

### Implication for the project

Schedule content is date-sensitive. Do not treat a static published timetable as real-time availability or live operational status. Before using sample services, confirm the applicable timetable version and record its publication/effective dates; surface that data is illustrative if current validity cannot be verified.

## Coaches, classes, and seats

### Verified from official sources

- The official e-ticket portal describes a search/select/pay flow and says tickets are issued by Bangladesh Railway's Centrally Computerized Seat Reservation & Ticketing System (CCSRTS).
- Bangladesh Railway's e-ticketing instructions last updated 27 March 2022 describe searching by train and class and displaying requested seat availability and fare.
- The Railway site lists a resource about stations, train seats, and reservation charges for additional coaches/seats, but the retrieved official page did not expose its detailed data.

### Not established

- A current canonical list of saleable classes, class codes, and their meanings.
- Whether classes/coaches/seats differ by train, direction, date, service changes, or season.
- Official carriage composition, berth/seat layout, seat numbering, accessible seating, or coach changes.
- Whether a passenger may choose a specific seat or only receives an assignment.
- Whether a displayed count is a count of physical seats, saleable seats, or reservations available for the selected journey.

### Implication for the project

Keep train-specific class and coach information distinct from a generic class catalogue. Do not hard-code class names, capacity, layouts, or seat numbering as universal Bangladesh Railway rules until verified against a current official source.

## Journey segments and seat availability

### Verified from official sources

- The official portal supports a journey search in terms of origin, destination, date, train, and class. The 2022 Railway instructions describe the portal displaying availability and fare for that requested journey.
- This confirms that availability is queried for a requested origin-to-destination journey; it does **not** document the internal allocation algorithm.

### Not established

- Whether seats are allocated against the full train run or against individual journey segments.
- If segment-based, how overlapping reservations, release points, intermediate boarding/alighting, through passengers, quotas, and seat reuse are handled.
- How availability is reserved while a user is completing checkout, how long any hold lasts, or how concurrent purchases are protected.
- Whether availability shown before payment is guaranteed, advisory, or subject to a final recheck.

### Domain modeling recommendation (proposal, not an official rule)

Preserve the train's ordered stop sequence and each requested journey's boarding/alighting positions. This makes segment-based availability expressible if the product later needs it. Do not implement seat reuse across non-overlapping segments, holds, or reservation guarantees until the prototype's intended behavior and reliable data source are decided.

## Booking and payment

### Verified from official sources

- Bangladesh Railway's official homepage links users to the Rail Sheba app and the official e-ticket portal.
- The official portal metadata describes a “search, select and pay” flow and identifies CCSRTS as the ticket issuer.
- The Railway's official e-ticketing instructions were last updated 27 March 2022 and document a flow that selects journey date, origin, destination, train, class, and ticket count; then shows availability/fare; then completes purchase and sends an e-ticket. Its described payment methods and ticket-print procedure are historical and must not be presumed current.
- The 2022 instructions do not establish current identity-verification, passenger-data, transaction, ticket-delivery, booking-limit, or payment-provider rules.

### Not established

- Current registration and passenger identity requirements; child/foreign-passenger handling; per-account or per-journey purchase limits.
- Current accepted payment methods, payment settlement behavior, fees, payment timeouts, duplicate-payment handling, or reconciliation.
- Booking hold duration, failure recovery, ticket issuance timing, or whether payment confirmation and reservation confirmation are atomic.
- The exact data shown on a current ticket and its validation requirements.

### Implication for the project

For the agreed no-real-transaction prototype, do not collect payment credentials or represent a demo confirmation as a real ticket. Any simulated payment and booking state machine needs explicit approval and conspicuous demo labeling.

## Cancellation and refunds

### Verified from reviewed official sources

- The sources reviewed establish that the current official ticket portal exists and that the official site directs customers to its own channels.
- The retrieved official e-ticketing instructions are about the 2022 purchase flow; they do not establish a current cancellation/refund policy.

### Not established

- Eligibility, cutoff times, deductions, service-fee treatment, partial cancellation, refund channel/timing, no-show handling, counter-printed tickets, and operator-cancelled services.
- Whether the official portal's current cancellation rules differ by ticket type, class, payment method, or sales channel.

### Implication for the project

Cancellation and refund behavior should be excluded from a first prototype unless simulated explicitly. Do not encode fee percentages or deadlines found on non-official sites as Railway policy. Obtain current official policy text before designing real cancellation or refund workflows.

## Source register

| ID | Source | Evidence and limitations |
|---|---|---|
| S1 | [Bangladesh Railway official site](https://railway.gov.bd/) | Official links to Rail Sheba and the e-ticket portal; also lists schedule, fare, and station/seat resources. |
| S2 | [Official schedules index](https://railway.gov.bd/pages/static-pages/691997d5933eb65569ddf8e2) | Separate eastern and western schedule pages; index content last updated 11 June 2026. |
| S3 | [Eastern schedule page](https://railway.gov.bd/pages/static-pages/691997bf933eb65569ddec51) | Labels linked schedule “Timetable no. 54” effective 10 March 2025. |
| S4 | [Western schedule page](https://railway.gov.bd/pages/static-pages/691997b8933eb65569dde71d) | Labels linked schedule “Timetable no. 54” effective 10 March 2025. |
| S5 | [Official e-ticket portal](https://eticket.railway.gov.bd/en) | Page identifies Bangladesh Railway, describes search/select/pay, and identifies CCSRTS as ticket issuer. Client-rendered content limits inspection of detailed policies. |
| S6 | [Railway e-ticketing instructions](https://railway.gov.bd/pages/static-pages/691997d2933eb65569ddf747) | Official page last updated 27 March 2022; describes journey search fields, displayed availability/fare, purchase, and historical payment/ticket instructions. Use only as dated evidence. |
| S7 | [Railway homepage search/reference index](https://railway.gov.bd/views/search?search=train+at+station) | Search result lists “Stations, train seats and reservation charges for additional coaches/seats”; detailed file content was not retrieved. |

## Unresolved research questions

1. Which official, current source is authoritative for station identifiers, spelling variants, train routes, stopping patterns, classes, and fares?
2. Are the regional timetable PDFs effective 10 March 2025 still valid, and where are later changes published?
3. What current official booking rules govern availability, seat assignment, identity, booking limits, payment, ticket issuance, cancellation, and refunds?
4. Does the official reservation system allocate seats by whole train run or by origin-destination segment?
5. What representative services and corridors should be included in the prototype, and how will sample data freshness be communicated?

