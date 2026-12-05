# Database Design

## Status and scope

This is a **conceptual future-persistence design for review**, based on the Stage 2 approved MVP requirements and the Stage 3 recommendation to prefer MongoDB if persistence is approved. It does not authorize implementation. No database, collection, or table has been created.

The approved MVP remains guest-only, uses static fictional fixtures, and ends at final review. It has no database, booking, reservation, payment, ticket, or passenger-detail persistence. The booking/inventory model below describes a possible later transactional product, not the MVP and not verified Bangladesh Railway behavior.

## Design principles

- Keep static sample data as version-controlled read-only fixtures for the MVP.
- Prefer MongoDB documents organized around approved access patterns; do not treat flexible schema as schema-free.
- Embed bounded data read and versioned together; reference canonical data that changes independently.
- Keep immutable schedule/price snapshots with any future booking record.
- Use MongoDB validation, unique indexes, application validation, and migration scripts together.
- Never infer official allocation, payment, cancellation, refund, or passenger-data policy from this design.

## Candidate entities and document boundaries

Collection names below are logical candidates only. Subdocuments marked “embedded” are not independently persisted collections unless a later access-pattern review justifies that change.

| Candidate collection/document | Purpose and principal attributes | Relationship strategy |
|---|---|---|
| `stations` | `_id`; stable internal `stationKey`; optional official/source codes and source provenance; localized names and approved aliases; active/effective metadata only if maintained. | Canonical records referenced from service stops. Station codes/aliases are not assumed known or official. |
| `trainServices` | `_id`; stable internal `serviceKey`; train display identity; direction/service identity; version; operating-calendar rule reference or value; `stops[]` ordered by `sequence`, each with `stationId`, local arrival/departure time, and `dayOffset`; source/effective dates. | Embed bounded ordered stops to read a service schedule together; each stop references `stations`. A versioned service definition is not a dated train run. |
| `serviceInstances` | `_id`; `serviceId`; service date in the approved operating timezone; selected schedule version; immutable stop/time snapshot for that run; status only if a verified operational source later supplies it. | References one service version; snapshot avoids later schedule edits silently changing existing journeys. Unique logical key proposed: `(serviceId, serviceDate)`. |
| `coachLayouts` | `_id`; layout version/effective range; coaches with stable coach keys/labels; seat definitions with stable seat keys and class; layout provenance. | Embed bounded coach/seat lists if they are versioned and read together. A service instance references a layout version. |
| `serviceAvailability` (optional future aggregate) | `serviceInstanceId`; class/segment inventory counters or a versioned materialized summary, only if approved inventory semantics and measured query load justify it. | Derived/cache-like data, never an independent source of truth unless policy explicitly defines it. Reconcile against authoritative claims. |
| `fareRules` (optional future) | Effective-dated rule/version, class, currency, route/segment applicability, and calculation inputs, only after fare rules are approved. | Separate versioned policy from a booking's immutable fare snapshot. No fare formula is proposed here. |
| `bookings` | `_id`; opaque idempotency key; guest/owner reference only if later required; status from an approved state model; created/updated timestamps; one or more journey legs; quoted total and currency snapshot; policy/version references. | A booking embeds its bounded ordered `legs[]`; each leg references a service instance and boarding/alighting stop sequence. No booking exists in the MVP. |
| `bookingPassengerDetails` (optional, privacy-sensitive) | Booking reference and only the passenger fields explicitly approved as necessary, with creation/update metadata required by a retention policy. | Separate from the booking aggregate if different access, retention, or deletion controls are required. Exact fields and lifecycle remain open; do not collect unapproved identity/contact data. |
| `seatSegmentOccupancies` (only if segment-level seat assignment is approved) | Service-run reference, coach/seat keys, adjacent stop-segment sequence, booking/hold reference, allocation class/state, and optional expiry metadata. | One active claim per seat per adjacent segment; unique compound key arbitrates competing claims. Historical facts belong in booking/audit records, not expiring active-claim rows. |
| `paymentAttempts` (only if real payment is approved) | Booking reference; provider and provider-side opaque reference; amount/currency; idempotency key; state; timestamps and verified event references. | Separate collection for payment attempts and reconciliation. Never store raw card/bank credentials or authentication secrets. |

### Routes and intermediate stops

The domain model distinguishes a **product search corridor** from a train's actual stopping pattern. No authoritative physical route map or stable route identifier is established in the discovery documents. For a future service, its ordered, versioned `stops[]` is the authoritative path for that particular service instance. Origin and destination must be resolved to positions in that same ordered list, with the origin preceding the destination. A shared corridor label may be added for search/navigation, but must not be treated as proof that all trains use identical stops.

Each stop should carry a monotonically increasing sequence number. Arrival/departure values should be local schedule time plus an explicit day offset, tied to a confirmed operating timezone; actual instants and timezone policy remain to be approved. A dated service instance should preserve the schedule version/snapshot against which the user searched or booked.

### Journey segments and seat/coaches

If future requirements confirm seat-level allocation by journey segment, represent the requested leg using its boarding and alighting positions in the service instance's stop sequence. The proposed interval is half-open: `[originSequence, destinationSequence)`, covering each adjacent stop-to-stop segment from origin up to, but not including, destination.

This model can detect overlapping occupancy and can express reuse of a seat on non-overlapping sections. That reuse is **only a design option**, not an adopted business rule or claim about Bangladesh Railway. Coach layout, class membership, blocked seats, quota, accessibility inventory, direction-specific inventory, and whether users select seats are unresolved.

## BSON types, keys, and constraints

| Data | Proposed BSON/application type | Proposed invariant |
|---|---|---|
| Document primary key | `ObjectId` in `_id` | MongoDB's built-in unique `_id` index; IDs are internal and not ticket/booking confirmation numbers shown in the MVP. |
| References | `ObjectId` | MongoDB does not provide relational foreign-key enforcement. Validate references on writes and define deletion/versioning rules; prefer immutable referenced schedule versions. |
| Stable external/internal keys | String | Normalize casing/whitespace before uniqueness checks; source codes are optional until authoritative provenance is established. |
| Stop sequence, day offset, passenger/item counts | `Int32` | Non-negative integer; stop sequence unique within a service version and ordered; validate array entries and path ordering in application code. |
| Service date | Date-only logical value (`YYYY-MM-DD`) | Interpret in a configured, explicitly approved operating timezone; do not silently treat it as UTC midnight. |
| Event instants | BSON `Date` (UTC instant) | Use for created/updated/expiry/audit timestamps. |
| Scheduled clock time | String `HH:mm` plus integer day offset and timezone identifier | Preserve local timetable meaning; validate clock format and offset. |
| Price/amount | BSON `Decimal128` plus ISO 4217 currency code | Avoid binary floating point; no currency, fare formula, fees, or payment amount is fixed by this design. |
| Status | Controlled string enum in application and schema validation | Exact booking, payment, hold, and cancellation states require approval; reject unknown state transitions. |
| Ordered stops, journey legs, localized names | Embedded BSON arrays/objects | Apply required-field/type validation, maximum size based on approved limits, and unique sequence checks. |
| Idempotency key | High-entropy opaque string | Unique per defined operation scope; never embed passenger data or credentials in the key. |
| Provider references | Opaque provider-specific string | Unique within the provider/merchant scope if the provider contract permits; exclude secrets. |

Use schema validation for required fields, BSON types, ranges, and enumerated values. Cross-document referential integrity, ordered-stop semantics, and legal state transitions require application validation and transactional workflows.

## Candidate indexes

These are logical index requirements to validate against actual query shapes and explain plans; they are not index commands or an approved final index set.

| Collection | Candidate key / constraint | Purpose |
|---|---|---|
| `stations` | Unique `{ stationKey: 1 }`; unique source-code index only where a trustworthy code exists | Stable canonical station lookup without inventing railway codes. |
| `trainServices` | Unique `{ serviceKey: 1, version: 1 }` | Pin immutable service/schedule versions. |
| `serviceInstances` | Unique `{ serviceId: 1, serviceDate: 1 }` | Prevent duplicate run records for the same directional service and operating date. |
| `serviceInstances` | Candidate `{ serviceDate: 1, "stops.stationId": 1 }`, refined after `$elemMatch` query-plan testing | Narrow date/stop searches; indexes on embedded arrays do not themselves guarantee that origin occurs before destination. |
| `coachLayouts` | Unique `{ serviceId: 1, version: 1 }` | Resolve a service instance to its immutable layout. |
| `bookings` | Unique `{ idempotencyScope: 1, idempotencyKey: 1 }` | Make retries of the same booking command idempotent. Scope definition depends on guest flow/security design. |
| `bookings` | `{ status: 1, createdAt: 1 }` only if operational queues are approved | Support expiry/reconciliation workflows; status vocabulary is unresolved. |
| `seatSegmentOccupancies` | Unique `{ serviceInstanceId: 1, coachKey: 1, seatKey: 1, segmentSequence: 1 }` | Hard database guard against two active claims for the same seat on the same adjacent service segment. |
| `seatSegmentOccupancies` | `{ bookingId: 1 }`; `{ serviceInstanceId: 1, segmentSequence: 1, classKey: 1 }` if needed | Release claims for a booking and calculate segment occupancy. Fields depend on final allocation model. |
| `paymentAttempts` | Unique `{ providerKey: 1, providerPaymentRef: 1 }` when non-empty and provider contract allows | Deduplicate provider callbacks/reconciliation. |
| `paymentAttempts` | `{ bookingId: 1, createdAt: -1 }` | Retrieve attempts for one booking. |
| Temporary holds | TTL index on `expiresAt` may assist eventual cleanup only | TTL deletion is asynchronous and must never be relied on to free inventory at an exact deadline. |

Avoid indexing every field. Index choices, shard key, and capacity must be based on measured query patterns and target hosting topology; do not shard or add a cache pre-emptively.

## Normalization and denormalization

MongoDB has no relational normalization requirement. Proposed boundaries:

- Keep canonical stations separately; reference them from service stops, while optionally snapshotting the display name/code on an immutable booking leg to preserve what was shown.
- Embed bounded stops and legs when retrieved together and versioned together.
- Keep service definitions/layouts versioned so updates do not alter booked journeys.
- Snapshot fare, currency, and schedule version into a later booking; do not recalculate a past booking from current fare rules.
- Keep sensitive passenger details separately only if that enables tighter access/retention; otherwise choose a single aggregate after privacy review. In either case, collect only approved fields.
- Keep active seat-segment claims separate from booking history so claim release does not erase the audit/business record.
- Do not duplicate counters as authoritative availability. Any materialized counts are derived and reconciled against active occupancy/inventory policy.

## Transaction boundary overview

| Operation | Proposed boundary | MVP? |
|---|---|---|
| Search static fixtures and display sample availability | No database transaction; read fixture values as demonstration data. | Yes, fixture-only |
| Read future date/route/class availability | Read snapshot only; it is advisory and may be stale before any hold. | No |
| Acquire a future hold/seat allocation | One MongoDB transaction: create idempotent booking/hold record and claim every required seat-segment key; unique-index conflicts abort the whole attempt. | No |
| Capture/authorize external payment | Never hold a MongoDB transaction open across a payment network call. Use an approved provider idempotency key, verify callbacks, and update state in a later short transaction. | No |
| Confirm/expire/cancel allocation | Conditional state transition and all required claim changes in a short transaction, after lifecycle rules are approved. | No |

Detailed behavior and unresolved policy decisions are in [Transaction Strategy](TRANSACTION_STRATEGY.md).

## Retention and deletion

No persistent passenger or booking data is retained in the MVP. Future retention periods cannot be set until fields, legal obligations, support needs, payment-provider requirements, and jurisdiction are established.

| Data category | Proposed retention principle |
|---|---|
| Static demo fixtures | Keep versioned source and provenance with the project; no passenger data. |
| Schedule/source snapshots | Retain only as needed to explain a future booking or data provenance; define effective-date and archival policy before production use. |
| Booking and payment audit records | Retain only for approved legal, accounting, support, and dispute needs; period and deletion/anonymization rules are open. |
| Passenger personal details | Minimize and separate/protect; delete or anonymize as soon as the approved purpose and legal retention permit. Exact fields and period are open. |
| Active holds/occupancy claims | Release through explicit state-transition logic; use expiry timestamps for eligibility. TTL is cleanup assistance only, not the release mechanism. |
| Idempotency/reconciliation records | Retain long enough to make retries and provider callbacks safe; exact duration/scope must be set with provider and business rules. |
| Logs/backups | Exclude passenger/payment secrets; define backup encryption, access, rotation, and expiry before production. Deletion from backups must follow an approved lifecycle. |

## Blocking decisions

1. Confirm this future booking/inventory design is desired despite the database-free, no-booking MVP.
2. Obtain authoritative or owner-approved rules for seat assignment, whole-run versus segment inventory, overlapping journeys, quotas, blocked seats, and class capacity.
3. Decide whether seat selection is required or only class-level availability is shown.
4. Define service direction/identity, station keys/aliases, schedule calendar, timezone, overnight behavior, and schedule-change policy.
5. Define fare, currency, passenger fields, payment lifecycle, idempotency scope, hold expiry, cancellation/refund, and data-retention periods.
6. Confirm MongoDB deployment/provider and required availability, recovery, residency, and capacity objectives.

## References

- [MongoDB data modeling](https://www.mongodb.com/docs/manual/data-modeling/)
- [MongoDB schema validation](https://www.mongodb.com/docs/manual/core/schema-validation/)
- [MongoDB unique indexes](https://www.mongodb.com/docs/manual/core/index-unique/)
- [MongoDB compound indexes](https://www.mongodb.com/docs/manual/core/indexes/index-types/index-compound/)
- [MongoDB atomicity and transactions](https://www.mongodb.com/docs/manual/core/write-operations-atomicity/)
- [MongoDB transactions](https://www.mongodb.com/docs/manual/core/transactions/)
- [MongoDB TTL indexes](https://www.mongodb.com/docs/manual/core/index-ttl/)
- [MongoDB transaction production considerations](https://www.mongodb.com/docs/manual/core/transactions-production-consideration/)
