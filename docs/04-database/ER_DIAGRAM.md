# Conceptual Data Model

## Status and scope

This diagram is a logical entity/relationship view of a **possible future MongoDB design**, not a relational schema and not a set of MongoDB collection-creation instructions. It is for review only. The approved MVP has no database, bookings, reservations, payment, or persistent passenger data.

The ER notation is used to communicate relationships. `STOPS`, `COACHES`, `SEATS`, and `LEGS` are proposed embedded arrays/subdocuments where shown; references between candidate collections are application-managed `ObjectId` references, not database-enforced foreign keys. Seat-segment allocation and payment entities are conditional future capabilities.

## Mermaid ER diagram

```mermaid
erDiagram
    STATION {
        ObjectId _id PK
        string stationKey UK
        object localizedNames
        array aliases
        object sourceProvenance
    }

    TRAIN_SERVICE {
        ObjectId _id PK
        string serviceKey
        int version
        string displayTrainName
        string displayTrainNumber
        array stops "embedded ordered ServiceStop values"
        object operatingRule "unresolved policy"
    }

    SERVICE_RUN {
        ObjectId _id PK
        ObjectId serviceId FK
        date serviceDate
        int scheduleVersion
        array stopSnapshot "embedded immutable run stops"
        ObjectId coachLayoutId FK
    }

    COACH_LAYOUT {
        ObjectId _id PK
        ObjectId serviceId FK
        int version
        array coaches "embedded Coach and Seat values"
        date effectiveFrom
        date effectiveTo
    }

    BOOKING {
        ObjectId _id PK
        string idempotencyScope
        string idempotencyKey
        string status "state set unresolved"
        Decimal128 quotedTotal
        string currency
        date createdAt
    }

    BOOKING_LEG {
        ObjectId bookingId FK
        ObjectId serviceRunId FK
        int legSequence
        int originStopSequence
        int destinationStopSequence
        string classKey
        object fareSnapshot
    }

    BOOKING_PASSENGER_DETAILS {
        ObjectId _id PK
        ObjectId bookingId FK
        object approvedFields "field list and retention unresolved"
        date createdAt
    }

    SEAT_SEGMENT_OCCUPANCY {
        ObjectId _id PK
        ObjectId serviceRunId FK
        string coachKey
        string seatKey
        int segmentSequence
        ObjectId bookingId FK
        date expiresAt
    }

    PAYMENT_ATTEMPT {
        ObjectId _id PK
        ObjectId bookingId FK
        string providerKey
        string providerPaymentRef
        Decimal128 amount
        string currency
        string status "state set unresolved"
        date createdAt
    }

    STATION ||--o{ TRAIN_SERVICE : "referenced by embedded stops"
    TRAIN_SERVICE ||--o{ SERVICE_RUN : "scheduled as dated runs"
    TRAIN_SERVICE ||--o{ COACH_LAYOUT : "has versioned layouts"
    COACH_LAYOUT ||--o{ SERVICE_RUN : "selected by run"
    BOOKING ||--o{ BOOKING_LEG : "embeds ordered journey legs"
    SERVICE_RUN ||--o{ BOOKING_LEG : "referenced by a leg"
    BOOKING ||--o{ BOOKING_PASSENGER_DETAILS : "may retain approved details"
    SERVICE_RUN ||--o{ SEAT_SEGMENT_OCCUPANCY : "has conditional active claims"
    BOOKING ||--o{ SEAT_SEGMENT_OCCUPANCY : "owns conditional claims"
    BOOKING ||--o{ PAYMENT_ATTEMPT : "may have future payment attempts"
```

## Model notes

- `TRAIN_SERVICE.stops[]` contains ordered stop subdocuments: `sequence`, `stationId`, local arrival/departure times, day offset, and optional source/effective provenance. It is service-specific; it does not assert a universal physical route.
- `trainServices` has a unique compound logical key `(serviceKey, version)`, not a unique `serviceKey` alone.
- `SERVICE_RUN` identifies a dated directional service and preserves the schedule version/snapshot used for search. The uniqueness key `(serviceId, serviceDate)` assumes `serviceId` already identifies a direction; confirm before final schema design.
- `COACH_LAYOUT.coaches[]` contains each coach and its seat definitions/class. The proposed model does not assert seat numbering, class names, or layout rules.
- Each future `BOOKING.legs[]` entry is an embedded `BOOKING_LEG` and references a service run; it contains origin/destination stop sequence, selected class/seat if applicable, and immutable fare/schedule snapshots. Its logical identity is `(bookingId, legSequence)`. The MVP has no booking document.
- `BOOKING` idempotency is unique on `(idempotencyScope, idempotencyKey)`; the scope remains to be defined.
- `SEAT_SEGMENT_OCCUPANCY` is optional and only applies if segment-based seat assignment is approved. Its logical unique key is `(serviceRunId, coachKey, seatKey, segmentSequence)`, in addition to the collection's `_id`.
- Passenger details are shown separately only to highlight data minimization/access separation. Exact fields and retention are not approved.
- Payment attempts are future-only. Provider idempotency, state transitions, and accounting rules remain outside this conceptual diagram.

## Segment overlap

Under the **unapproved segment-allocation option**, a requested journey from stop sequence `a` to `b` occupies each adjacent segment from `a` through `b - 1`. Two requests `[a,b)` and `[c,d)` overlap when `max(a,c) < min(b,d)`. A unique claim for each adjacent segment of a seat prevents overlapping active claims while allowing non-overlapping reuse only if that rule is explicitly adopted.

This is an engineering model for discussion, not verified Bangladesh Railway seat-allocation policy. See [Transaction Strategy](TRANSACTION_STRATEGY.md) for availability and concurrency implications.
