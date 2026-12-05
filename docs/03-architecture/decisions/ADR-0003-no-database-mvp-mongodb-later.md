# ADR-0003: No Database for MVP; MongoDB Atlas for Future Persistence

- **Status:** Accepted technology direction; MVP remains database-free
- **Date:** 4 December 2026
- **Decision owners:** Project owner

## Context

The MVP uses static fictional schedules/fares/availability, guest access, and a final review only. Passenger details should not be unnecessarily retained. There is no confirmed booking, account, payment, or admin workflow requiring durable data.

## Decision

Use **no database in the MVP**. Bundle static, read-only sample fixtures with the application. Keep passenger details in browser memory only, subject to approval of the exact field and clearing lifecycle.

If later requirements approve persistent data, use **MongoDB Atlas** as the selected future persistence platform, subject to validating the approved data model, access patterns, integrity/concurrency requirements, Atlas region/tier, Vercel network access, and cost. The project owner selected Atlas as part of the technology baseline. This is not authorization to add persistence, create an Atlas cluster, connect an application, or create collections.

The proposed future transaction model is conservative: server-assigned seats are exclusive for a whole dated train run, with no segment reuse until an authorized source and approved product rules support it. Use a unique active-occupancy key and a short transaction for holds/claims; keep payment calls outside database transactions. Internal identifiers are canonical; source IDs are optional mappings, not assumptions. Passenger fields and retention remain minimized and conditional on verified requirements. Details and alternatives are recorded in ADR-0009 through ADR-0012.

## Rationale

- A database would add operational and privacy burden without an MVP persistence requirement.
- A document model can store data accessed together in a coherent shape; an ordered journey/service document could suit schedule and stop reads if confirmed by actual query patterns.
- MongoDB supports schema validation despite its flexible schema model, and single-document writes are atomic.
- MongoDB also supports multi-document transactions, but such transactions and booking concurrency rules must be designed only after seat-allocation and booking invariants are known.

## Alternatives considered

- **PostgreSQL:** a viable future alternative where relational constraints and cross-entity transactions best fit the approved domain. Not preferred in this revision, but should be reconsidered if actual data relationships and consistency needs favor relational modeling.
- **SQLite now:** useful for local/embedded data, but unnecessary for read-only fixture data and not selected as the future persistence target.
- **MongoDB Atlas now:** rejected for the MVP because the approved MVP has no persistence requirement.
- **Segment-level seat reuse:** deferred for a future transactional release because it depends on unverified allocation rules and adds more complex overlap/concurrency behavior.
- **Database-managed passenger identity fields:** rejected unless required by an authorized current provider contract and separately approved.

## Migration considerations

- A future move from static fixtures to MongoDB should be an explicit, repeatable seed/import with stable identifiers, schema validation, relationship checks, and search-result parity tests. It is not a continuous-sync requirement.
- Version document schemas and use idempotent data migrations/backfills. Plan compatible application rollout, indexes, backups, restore verification, and rollback/forward-fix before production persistence.
- If an interim relational store is introduced, map its relationships intentionally to embedded documents or references, preserve identifiers and uniqueness rules, validate migrated data and representative queries, and plan cutover/rollback. Do not assume a mechanical table-to-collection conversion preserves business semantics.
- MongoDB Relational Migrator may assist with supported relational sources; it does not replace domain mapping, validation, or operational cutover planning.

## Consequences

- Fixture updates continue to require a reviewed application release during the MVP.
- No runtime admin editing, booking history, passenger persistence, or database operations exist in the MVP.
- Future Atlas region/tier, network access, database users, schema/collection boundaries, indexes, connection management, backup/restore, and transaction usage remain undecided until persistence requirements are approved.
- The proposed whole-run inventory, 10-minute hold, future state transitions, identifier mapping, and passenger-data rules are recommendations pending owner approval; none is an official Railway rule.
- The proposed whole-run model is a conservative product design, not an assertion about official Railway behavior. Any official-equivalent seat allocation, segment reuse, or booking consistency policy cannot be finalized until authoritative rules are known.

## References

- [MongoDB data modeling](https://www.mongodb.com/docs/manual/data-modeling/)
- [MongoDB schema validation](https://www.mongodb.com/docs/manual/core/schema-validation/)
- [MongoDB atomicity and transactions](https://www.mongodb.com/docs/manual/core/write-operations-atomicity/)
- [MongoDB transactions](https://www.mongodb.com/docs/manual/core/transactions/)
- [MongoDB Relational Migrator](https://www.mongodb.com/docs/relational-migrator/)
