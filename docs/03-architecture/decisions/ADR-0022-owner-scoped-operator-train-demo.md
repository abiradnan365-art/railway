# ADR-0022: Owner-Scoped Operator Train Demo

- **Status:** Accepted and implemented as a limited non-MVP demonstration
- **Date:** 12 December 2026
- **Decision owners:** Project owner

## Context

The project owner authorized implementing the train information form's persistence
for an Operator. The owner clarified the scope to **create and list only** for
now, with the Next.js backend-for-frontend (BFF) as the authentication boundary.
Future edits/deletes must remain limited to the Operator who created each record.
This is a non-MVP exception; it does not authorize operational schedule
management, the passenger MVP, booking, payments, or live Railway integration.

The existing application has Better Auth sessions and server-side
`passenger`/`operator`/`admin` roles in the web project. The train API is a
separate deployable and cannot trust browser-provided role or owner values.

On 12 December 2026, the owner separately authorized including matching fictional
Operator records in public journey-catalog results. The existing public search
screen only needs a small train summary; this does not authorize public access to
the Operator list endpoint or the remaining fields in each stored train record.

## Decision

- Implement only fictional train-record create and owner-filtered list operations.
- The same-origin web BFF verifies the Better Auth session and the current
  server-side `operator` role before forwarding either operation.
- The BFF signs a short-lived HMAC assertion containing the authenticated user
  subject, Operator role, requested train scope, issuer, audience, and expiry.
  The API verifies the signature and claims; the browser never receives the
  assertion or signing secret.
- The API derives `createdBy` from the verified subject, sets record timestamps,
  rejects unknown request properties, and adds the verified owner to every
  train-list query. It does not accept a client-supplied owner identifier.
- Store these fictional records in the API's MongoDB `trains` collection, with
  an index supporting owner-filtered listing. Do not store passenger, booking,
  payment, or journey-search data as part of this exception.
- Keep operator edit/delete, individual-record reads, pagination, production
  role administration, and operational railway rules out of scope.

## Owner-authorized catalog amendment (12 December 2026)

- The public `GET /api/v1/journeys/catalog` may combine static fixtures with
  fictional records from the MongoDB `trains` collection when origin and
  destination match case-insensitively.
- The same endpoint returns distinct origin/destination names from both sources.
  When route filters are omitted, it returns station suggestions only; clients
  use them as autocomplete values but may submit free-form station names.
- Public responses are allowlisted to `id`, `name`, `number`, `origin`, and
  `destination`. Do not expose `createdBy`, timestamps, status, schedules,
  operating days, intermediate stops, classes, sample fares, or availability.
- Use case-insensitive MongoDB indexes for route matching and station discovery.
- Keep the endpoint read-only, unauthenticated, and `Cache-Control: no-store`.
  The existing authenticated, owner-filtered Operator list remains separate.
- This supports public display of fictional demo records only; it does not
  authorize live train data, production Operator operations, or booking.

## Security and operational considerations

The signed assertion is a service-to-service credential, not an end-user
session. Short expiry and route scopes limit exposure, but a stolen assertion
may be replayed until expiry. The shared secret must be high entropy, available
only to the web and API server environments, protected independently by
environment, and rotated deliberately. Deployed traffic must use HTTPS. The
API must fail closed on invalid/missing secret or invalid claims, and neither
assertions nor raw train request bodies may be logged.

This design centralizes Better Auth role checks in the BFF while preserving an
independent API boundary. It adds shared-secret provisioning and operational
coupling; it avoids making the browser a trusted API client and avoids adding a
new identity provider or dependency. Production suitability remains unverified:
Vercel adaptation, API origin/routing, Atlas connectivity/network controls, and
secret rotation procedures are open.

## Acceptance evidence and limitations

- Anonymous, Passenger, and Admin callers cannot use the BFF's train operations.
- A valid Operator can create a record and list their own records; a different
  Operator cannot see it.
- Forged ownership fields cannot alter the persisted creator.
- Invalid, expired, tampered, wrong-role, wrong-scope, wrong-issuer, or
  wrong-audience assertions fail before database access.
- Validation bounds, request-size limits, and safe error responses are tested.

Automated unit tests cover request validation and assertion verification.
MongoDB owner-isolation integration tests and live deployment verification have
not been run. Empty fields remain accepted because train-field requiredness was
not approved. No uniqueness, schedule, fare, availability, or railway operating
rules are inferred. Catalog tests should verify station-only loading, dynamic
station suggestions, free-form case-insensitive route filtering, and the public
response field allowlist; MongoDB collation behavior requires database-backed
verification.

## Consequences

- The API persists who created each fictional record, enabling a future
  owner-scoped edit/delete design without granting those operations now.
- Database reads are isolated by the verified creator identity, not merely by
  hidden links or client-side filtering.
- The web and API deployments must share the configured assertion secret and
  maintain compatible issuer/audience/scope contracts.
- Duplicate create requests may create duplicate demo records; idempotency and
  train-number uniqueness are not defined by this decision.

## References

- [ADR-0020: Passenger, Operator, and Admin Application Roles](ADR-0020-passenger-operator-admin-roles.md)
- [ADR-0021: Temporary Dashboard and Role-Assignment Demo](ADR-0021-temporary-dashboard-and-role-assignment-demo.md)
- [Train API specification](../../05-api/API_SPECIFICATION.md)
- [OpenAPI contract](../../05-api/openapi.yaml)
- [Security requirements](../../07-security/SECURITY_REQUIREMENTS.md) (`SEC-040`)
- [Requirements](../../02-requirements/REQUIREMENTS.md) (`R-F-024`, `R-NF-011`)
