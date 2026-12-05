# ADR-0009: Whole-Run, Server-Assigned Seat Inventory

- **Status:** Proposed for project-owner approval
- **Date:** 4 December 2026
- **Decision owners:** Project owner

## Context

The MVP has fictional static availability and does not reserve seats. Stage 1 did not establish whether Bangladesh Railway allocates seats for a whole train run or individual origin-destination segments, whether seats can be reused, whether the passenger selects a seat, or how quotas/blocked seats work. A future independent booking service must not claim to implement official behavior without a verified source.

## Decision

For a future independently operated transactional release, recommend:

1. Treat each physical seat as exclusive for the entire dated directional service run.
2. Assign a seat server-side from the requested class; do not expose coach/seat selection initially.
3. Do not reuse a seat for non-overlapping journey segments.
4. Compute the displayed candidate availability as the count of in-service seats in the class with no active claim for that service run.
5. Recheck and claim selected inventory in one short MongoDB transaction. Enforce one active claim per `(serviceRunId, seatId)` with a unique index.
6. If an authorized operator integration later supplies authoritative inventory or assignment, treat that provider as the source of truth and do not maintain a competing local inventory.

These are conservative **product/engineering proposals**, not Bangladesh Railway policy. They remain subject to owner approval and any authorized operator contract.

## Rationale

- Whole-run exclusivity fails closed: it cannot double-allocate a seat due to assumed segment reuse.
- Server assignment reduces exposure to seat-map, layout, and selection rules not established by research.
- A unique occupancy key provides a database-enforced race guard; an availability read alone cannot reserve inventory.
- The model is simpler to validate, test, reconcile, and scale than interval-overlap allocation.

## Alternatives considered

- **Segment-based seat claims with reuse:** improves utilization, but requires authoritative stop-segment, through-seat, quota, and reuse rules. Concurrent overlapping intervals are harder to constrain than a unique whole-run key. Defer unless verified and approved.
- **Class/quota counters without seat identities:** may match a provider's inventory abstraction, but requires documented capacity and segment/quota semantics plus atomic decrement/rollback. Do not substitute counters for a seat map without evidence.
- **Passenger-selected seats:** defer until coach layout, accessibility, blocked-seat, and seat-change rules are known.
- **Remote provider owns all allocation:** preferred whenever an authorized provider is actually available; integration must be separately approved.

## Consequences

- Availability may be lower than a system that safely reuses seats on non-overlapping segments.
- The local model cannot claim equivalence with Bangladesh Railway's inventory or guarantee an official reservation.
- A hold creates one active claim per selected seat for the full run. Competing transactions for the same key conflict; all claims for a booking must commit or abort together.
- Hold duration, capacity exemptions, class eligibility, and release states are decided separately in ADR-0010 and remain pending approval.
- Segment reuse requires a deliberate data-model and transaction revision, not a silent optimization.

## Revisit when

An authorized source documents segment reuse or a verified business requirement shows whole-run allocation is unacceptable; or the selected operator/provider offers authoritative inventory APIs.

## References

- [MongoDB unique indexes](https://www.mongodb.com/docs/manual/core/index-unique/)
- [MongoDB atomicity and transactions](https://www.mongodb.com/docs/manual/core/write-operations-atomicity/)
- [Bangladesh Railway official timetable index](https://railway.gov.bd/pages/static-pages/691997d5933eb65569ddf8e2) — linked regional documents identify timetable no. 54 effective 10 March 2025; no seat-reuse algorithm is documented in the reviewed materials.
- [Bangladesh Railway e-ticketing instructions](https://railway.gov.bd/pages/static-pages/691997d2933eb65569ddf747) — last updated 27 March 2022; describes availability display, not internal allocation or overlap rules.
