# ADR-0008: Ordered Itinerary and Replaceable Journey Data Source

- **Status:** Proposed for project-owner approval
- **Date:** 4 December 2026
- **Decision owners:** Project owner

## Context

The approved MVP is restricted to single-train journeys, but the approved requirements explicitly require a future extension path for multi-train journeys and real railway-data integration. Official seat allocation and segment availability rules remain unknown.

## Decision

Represent a journey as an ordered itinerary capable of containing one or more legs, while supplying exactly one leg in the MVP. Isolate fixture lookup behind one read-only journey-data-source boundary. Do not implement transfer planning, live source adapters, seat-segment reuse, or booking allocation.

For any future persisted model, use immutable internal IDs for stations, directional services, and dated service instances. Treat station names and train numbers as display/source attributes rather than canonical database keys. Store external identifiers only as source-scoped mappings with provenance and effective dates after an authoritative/authorized catalogue is confirmed.

## Rationale

- Satisfies the extensibility requirement without exposing future multi-train behavior in the MVP.
- Keeps fixture data replaceable without coupling UI components to a particular data source.
- Avoids pretending to know Bangladesh Railway's seat allocation or transfer rules.

## Alternatives considered

- **Single origin/destination fields as the permanent domain model:** simpler now, but would require changing the core model for multi-leg itineraries.
- **Generic adapter/plugin framework:** rejected as unnecessary; one narrow interface is sufficient for the current fixture provider.
- **Implement real timetable integration now:** rejected; no authorized/supported source is known.
- **Use published station codes or train numbers as primary keys:** rejected until a current authoritative catalogue and uniqueness/direction semantics are verified; these values may be stored as source attributes.

## Consequences

- The internal model is slightly more general than the visible MVP flow.
- Tests must ensure MVP results contain exactly one leg.
- Future adapters require source authorization, data freshness/error contracts, and rules for station identity, schedules, fares, and availability.
- Internal IDs remain stable across localized display-name changes and source identifier updates; source mappings require provenance and effective-date handling.
