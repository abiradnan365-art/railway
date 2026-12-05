# ADR-0011: Internal Canonical IDs with Provenance-Aware Source Mappings

- **Status:** Proposed for project-owner approval
- **Date:** 4 December 2026
- **Decision owners:** Project owner

## Context

The discovery research did not verify a current authoritative machine-readable station master, stable station codes/aliases, or a supported service/run identifier contract. Published timetables are dated documents; the e-ticketing page describes search fields but not the internal identifier model. Station names and train numbers are presentation/domain attributes, not proven unique keys.

## Decision

- Assign immutable internal identifiers to stations, directional train services, schedule versions, and dated service instances. Use these as database primary identities.
- Treat station names, train numbers, and timetable labels as display attributes.
- If an authorized data source is later connected, store its identifiers in a mapping keyed by `(sourceSystem, entityType, externalId)` with source provenance and effective dates. Do not overwrite internal IDs when source identifiers change.
- A service-run identity must distinguish direction and a particular scheduled run/date. Use an internal `serviceRunId`; add a natural-key uniqueness rule only after the source's direction, multiple-run-per-day, and rescheduling semantics are verified.
- Normalize station aliases only from reviewed data with locale/source metadata; do not merge records solely because names look similar.

## Rationale

- Internal IDs remain stable across translation, spelling correction, source replacement, and timetable changes.
- Source-scoped mappings allow reconciliation without pretending different providers use the same namespace.
- Direction and dated run are operationally meaningful; a train number alone may not identify a unique run.

## Alternatives considered

- **Station name as key:** rejected; spelling, Bangla/English labels, aliases, and changes make it unstable.
- **Train number as unique service key:** rejected until uniqueness/direction/effective-date rules are verified.
- **Assume an official station code is canonical:** rejected because the reviewed documents did not establish a current complete catalogue or code contract.
- **Use source IDs directly as primary keys:** rejected; it couples persistence to one provider and complicates source migration.

## Consequences

- Import adapters must map source identifiers to internal IDs and retain provenance.
- Duplicate/alias resolution needs a curated process and audit trail.
- Search results must use ordered stops in a versioned directional service/run; never infer that two train numbers or city names imply the same route.
- A later authorized source may require new mappings and deduplication but should not require replacing the internal primary keys.

## Sources and evidence limits

- [Bangladesh Railway official schedule index](https://railway.gov.bd/pages/static-pages/691997d5933eb65569ddf8e2) links eastern and western schedule material; the current research record notes linked timetable no. 54 effective 10 March 2025.
- [Eastern schedule page](https://railway.gov.bd/pages/static-pages/691997bf933eb65569ddec51)
- [Western schedule page](https://railway.gov.bd/pages/static-pages/691997b8933eb65569dde71d)
- [Official e-ticketing instructions](https://railway.gov.bd/pages/static-pages/691997d2933eb65569ddf747), last updated 27 March 2022; it lists search inputs but does not document stable internal IDs.
- The reviewed sources do **not** establish current station-code uniqueness, alias authority, service identity, or a public API.
