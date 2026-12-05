# Transaction and Availability Strategy

## Status and scope

This is a **future-state proposal for review**, not implementation authorization. The approved MVP uses static fictional fixture values and performs no database writes, reservation, ticket issuance, payment, or booking confirmation. The strategy below applies only if a later stage explicitly approves real persistent bookings and inventory rules.

No current official source reviewed in discovery establishes Bangladesh Railway's seat assignment, segment reuse, hold, overlap, payment atomicity, cancellation, or refund rules. Examples below are generic design options and must not be presented as Railway policy.

## Availability in the MVP

For the MVP, displayed availability is read directly from the selected static fixture and labeled demonstration data. It is not calculated from a seat inventory, is not queried live, cannot be reserved, and is not guaranteed. The final review does not alter it.

## Future availability models to choose from

The product owner must choose which meaning of “available seats” applies before a live inventory design can be finalized:

1. **Assigned-seat, segment model (illustrated below):** each physical seat is occupied for one or more adjacent segments of a dated service run; non-overlapping use may or may not be allowed.
2. **Whole-run seat model:** once assigned, a seat is unavailable for the whole train run regardless of the passenger's boarding/alighting stations.
3. **Class/quota counter model:** capacity is managed as a count by class, quota, or segment, without stable seat assignment. The availability calculation and atomic decrement differ from seat-level claims.

The source material does not identify which model official systems use. Coach/seat capacities, quotas, blocked seats, accessible inventory, direction, inventory source, and selection behavior also remain unresolved.

## Candidate seat-level availability calculation

If and only if the owner approves segment-level physical seat assignment:

1. Resolve the requested origin and destination to ordered stop positions `a` and `b` in the same service-run snapshot; require `a < b`.
2. Treat the requested path as adjacent stop segments `[a,b)`: `a` through `b - 1`.
3. Start with physical seats in the selected class for the run's active coach layout.
4. Exclude seats unavailable for an approved operational reason (for example, withdrawn from service); the allowed reason/status set requires a source and owner decision.
5. Exclude a seat if it has an active blocking claim on **any** segment `k` where `a <= k < b`.
6. Count the remaining distinct seats.

In plain terms:

```text
availableSeatCount =
  count(distinct eligible seats in the chosen class
        with no blocking claim on any requested adjacent segment)
```

Do not calculate available seats by summing seat counts independently on each segment: the same seat must be free across the whole requested path if one physical seat is assigned end-to-end. Taking the minimum free count across segments is valid only for a separately approved fungible-capacity model that does not require the same seat to span the journey.

An availability read is a snapshot, not a hold. The result can become stale immediately. A later checkout/hold command must atomically recheck and claim inventory; if that claim fails, return an unavailable outcome rather than confirming a booking.

## Overlap and concurrent booking protection

### Candidate atomic-segment claim model

For every selected seat, create one active occupancy claim for each adjacent segment in the requested interval. A unique MongoDB compound index on:

```text
(serviceRunId, coachKey, seatKey, segmentSequence)
```

allows at most one active claim for the same seat and adjacent segment. If two requests overlap on the same seat, they contend on at least one shared segment key. One transaction can commit; the competing transaction encounters the uniqueness/write conflict and must abort/retry or return an inventory conflict. The booking and all of its segment claims must commit or roll back together.

This protects overlap only after a service's directional run and ordered stop sequence are canonical and the transaction's writes are placed in the same MongoDB consistency boundary. It does not by itself decide whether a hold or a paid/confirmed state blocks inventory, how long a hold lasts, or whether seats may be reused across non-overlapping segments.

### Safe hold acquisition outline (future only)

1. Validate the requested run, origin/destination order, class, passenger count, schedule version, and idempotency key.
2. Read candidate seats; treat this as advisory because another transaction may claim them.
3. Start a short MongoDB transaction.
4. Insert an idempotent hold/booking-attempt record and all required unique seat-segment claims.
5. Commit only if every required claim succeeds; otherwise abort the entire attempt and return a conflict/no-availability response.
6. Retry only transient database transaction failures within a bounded policy. A uniqueness conflict means inventory was concurrently claimed; do not retry indefinitely or report success.
7. Release expired/rejected holds with an explicit conditional state transition and transaction. If a new claim encounters a potentially expired hold, verify the hold's state and expiry, release **all** its claims atomically, then retry the new attempt; do not replace one segment claim independently and leave the old hold partially allocated.

An expiry timestamp alone does not remove a unique-index claim. For conservative consistency, a claim remains blocking until its hold is conditionally transitioned and its claims are released in a transaction. This can temporarily under-report availability if cleanup is delayed, but avoids treating an unreleased claim as free. A synchronous reclaim path may reduce that delay after the expiry/payment race behavior is approved.

MongoDB guarantees single-document write atomicity and supports multi-document transactions. Transactions add cost and have operational limits, so the final document boundaries, transaction size, retry policy, and replica/hosting topology must be validated before implementation.

## Transaction boundaries

| Future operation | Transaction boundary | Required guarantees |
|---|---|---|
| Search and availability display | Read-only query/snapshot; no hold | Clearly communicate that displayed availability may change before checkout. |
| Create hold / acquire seats | One database transaction for booking/hold state plus all occupancy claims for all selected passengers/legs | All claims succeed together or none do; unique index resolves races; idempotency prevents duplicate holds on request retry. |
| Convert hold to confirmed reservation | Short transaction after verified payment outcome, conditional on hold still being valid and in a blocking state | State transition and active inventory claims remain consistent. Exact status graph and payment ordering are open. |
| Expire/release a hold | Short transaction: verify current state and expiry, transition state, release all active claims | Idempotent worker; safe against payment/confirmation race; exact boundary time and late-payment outcome open. |
| Cancel booking/release seats | Short transaction only after cancellation eligibility/refund rules are approved | Inventory release and booking state change are atomic; partial cancellation semantics unresolved. |
| Payment authorization/capture/refund | External provider call is **outside** the MongoDB transaction; persist intent/result in separate short transactions | Provider idempotency, callback verification, reconciliation and late/duplicate event handling. No distributed ACID transaction is assumed. |

## Payment consistency (future only)

If a payment provider is ever approved, do not hold a database transaction open while calling it. A possible orchestration is:

1. Persist an idempotent booking/hold attempt and claim inventory atomically.
2. Call the provider outside the database transaction with an opaque idempotency key and the approved amount/currency.
3. Verify callback/webhook authenticity, provider reference, amount, currency, and expected booking state.
4. In a short transaction, apply a conditional state transition and preserve or release the active inventory claims according to the approved lifecycle.
5. Reconcile timeouts and out-of-order/duplicate provider events idempotently; keep an auditable payment reference, never raw payment credentials.

This is a consistency pattern, not a proposed payment sequence or guarantee that a payment and a reservation can be made atomic across independent systems. The approved MVP has no payment flow.

## Expiry, retention, and cleanup

- Store hold expiry as an explicit instant only after the owner approves a duration and time boundary.
- A request must check expiry and state itself before treating an occupancy claim as blocking/releasable.
- Use an explicit worker/transaction to transition state and release claims. MongoDB TTL deletion is delayed/background cleanup and is not a booking correctness mechanism.
- TTL may be used only for eligible transient documents after legal/audit retention is decided. Do not put booking/payment history or passenger data under TTL without an approved retention policy.
- Keep historical booking/payment evidence separate from active seat-claim records so releasing inventory does not erase records that must be retained.

No passenger-data, booking, payment, audit, or backup retention period is approved. Define purpose, access, deletion/anonymization, legal/accounting retention, and backup expiry before any persistent production data is introduced.

## Operational safeguards

- Use server-side idempotency keys and unique indexes for booking/hold commands and provider events.
- Apply conditional state transitions (`expected current state`) to prevent duplicate/late workers from overwriting newer state.
- Handle MongoDB transient transaction/write-conflict errors with bounded retries; treat duplicate occupancy keys as a genuine contention result.
- Do not expose internal database errors, IDs, or provider details to passengers.
- Keep PII and payment secrets out of logs, traces, metrics, and idempotency keys.
- Verify unique-index behavior and concurrent request tests against the selected MongoDB deployment topology before launch.
- Prefer the smallest transaction scope that protects the approved invariant. Avoid sharding until measured requirements and shard-key constraints are understood.

## Unresolved decisions / blockers

1. Is future seat inventory based on the whole train run, adjacent journey segments, or class/quota counters?
2. Is an individual seat assigned to a passenger, or is only class-level count available? May a seat be reused on non-overlapping segments?
3. Which states reserve capacity: temporary hold, payment-pending, paid, confirmed, or others? What happens on payment timeout, failure, late success, or duplicate callback?
4. What is the approved hold duration and release boundary? Does a booking hold all passengers/legs atomically?
5. How are coach/class capacity, blocked seats, quotas, accessibility seats, and service changes represented?
6. What are the authoritative station/service/run identifiers, operating calendar, stop-time/timezone rules, and schedule-change policy?
7. What passenger fields are required, and what are their access, retention, deletion, and backup rules?
8. What cancellation/refund and partial-journey policies apply? These are outside the approved MVP.
9. What payment provider and currency/amount rules would be approved? No integration is assumed.
10. What MongoDB hosting topology, transaction limits, recovery goals, and workload should be designed for?

## References

- [MongoDB atomicity and transactions](https://www.mongodb.com/docs/manual/core/write-operations-atomicity/)
- [MongoDB transactions](https://www.mongodb.com/docs/manual/core/transactions/)
- [MongoDB transaction production considerations](https://www.mongodb.com/docs/manual/core/transactions-production-consideration/)
- [MongoDB unique indexes](https://www.mongodb.com/docs/manual/core/index-unique/)
- [MongoDB TTL indexes](https://www.mongodb.com/docs/manual/core/index-ttl/)
