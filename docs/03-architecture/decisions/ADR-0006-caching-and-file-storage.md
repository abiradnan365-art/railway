# ADR-0006: Cache Immutable Assets; No Passenger/File Storage

- **Status:** Proposed for project-owner approval
- **Date:** 4 December 2026
- **Decision owners:** Project owner

## Context

The MVP's fixtures are static, but search responses depend on route/date. Passenger details are collected for review and should not be unnecessarily stored. The MVP has no uploads or ticket files.

## Decision

- Cache content-hashed static assets and public, immutable resources at the browser/CDN layer.
- Do not add Redis or a distributed application cache.
- Keep search responses uncached and do not cache passenger details or final-review state.
- Do not store passenger details in cookies, local/session storage, application logs, analytics, or a database.
- Do not add object storage for the MVP.

## Rationale

- CDN caching of immutable assets improves performance without risking incorrect journey results.
- Avoiding persistence limits exposure of the not-yet-defined passenger fields.
- The search endpoint belongs to the separate API project and must explicitly return `Cache-Control: no-store`; no shared cache layer is needed for fixture-sized search.

## Alternatives considered

- **Cache search responses:** rejected initially; cache-key correctness and data disclosure are not worth the benefit for a small static fixture catalog.
- **Redis:** rejected; no shared mutable state or measured cache need exists.
- **Object storage:** rejected; no file upload/ticket/document feature exists.

## Consequences

- Search cost is a fixture lookup on each request; measure before adding a cache.
- If multi-instance Next.js caching/ISR is later enabled, shared-cache coordination must be designed or that caching disabled.
- Any later persistent passenger data or documents require explicit retention, encryption, access, deletion, and residency requirements.
