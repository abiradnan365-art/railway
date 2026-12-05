# ADR-0013: System Roles and Access Boundaries

- **Status:** Accepted by project owner (4 December 2026)
- **Date:** 4 December 2026
- **Decision owners:** Project owner

## Context

The project owner approved three system roles: Passenger, Operator, and Admin, including the least-privilege and access-boundary rules below. The MVP remains guest-only, database-free, static-data-only, and without authentication, role management, or dashboards. Operator and Admin functionality remains future scope.

## Decision

The approved role model is:

| Role | Responsibilities | Approved permissions | Out of scope / forbidden by default |
|---|---|---|---|
| **Passenger** | Search journeys and review travel options. In the approved MVP, complete the guest search, sample train/class choice, approved demo-details step, and final review. | Read public fictional journey fixtures; choose a positive-availability sample class; submit no passenger or payment details to the API. | No account in MVP; no real seat assignment, reservation, payment, ticket, cancellation/refund, Operator, or Admin functions. |
| **Operator** | Maintain service information within their assigned operator scope. | Future ability to view, create, revise, and submit/publish that operator's train schedules, fares, and availability under an approved workflow. | No user/operator/global-config management; no access to another operator's data; no passenger PII, payment credentials, booking/seat claims, or authority to claim official affiliation by default. |
| **Admin** | Govern platform access and bounded system configuration. | Future ability to create/update/deactivate users and Operators, assign/revoke roles and operator scopes, and change an explicit allowlist of system configuration. | No implicit passenger-PII, payment, booking/inventory, or operator schedule/fare editing permission. No self-granted privileges or unlogged privileged changes. |

For the MVP, Passenger is an unauthenticated guest capability, not a stored user role. Operator and Admin have no accounts, routes, dashboards, data access, or runtime permissions. This ADR approves the conceptual model and boundaries only; it does not authorize implementation.

Future authorization must deny by default. Enforce operator scope in server-side authorization using trusted identity-to-operator assignments, never a client-supplied operator identifier alone. Require audit records for privileged user, role, scope, and configuration changes. Separate access to personal/payment/booking data into explicitly approved permissions; neither Admin nor Operator receives such access merely by role name.

## Rationale

- Names the requested product responsibilities while preserving the explicit guest-only MVP.
- Separates operational schedule/fare/availability work from platform identity/configuration governance.
- Server-enforced tenant/operator scope and default-deny policies reduce cross-operator access risk.
- Explicitly excludes sensitive passenger and payment access absent a demonstrated need and approved policy.

## Alternatives considered

- **Implement role claims and dashboards now:** rejected; contradicts the guest-only/database-free MVP and the instruction not to implement authentication, role management, or dashboards.
- **Give Admin unrestricted access to everything:** rejected; broad access is unnecessary for user/operator/configuration management and increases PII/payment exposure.
- **Allow Operators to edit any operator's timetable/data:** rejected; violates tenant/data ownership boundaries.
- **Treat Passenger as an authenticated role in MVP:** rejected; approved MVP is guest-only with no account/session.

## Consequences

- No application behavior changes in the MVP.
- Future requirements must define Operator onboarding/verification, assignment/delegation, schedule change approval/publication, fare and availability provenance, configuration allowlist, audit retention, authentication assurance, and account recovery.
- If an authorized railway integration owns authoritative schedules or inventory, Operator editing must not create conflicting local truth; source-of-truth and data ownership must be separately decided.
- Passenger, Operator, and Admin routes, screens, API scopes, and database entities require a later stage and explicit implementation authorization.

## References

- Project owner role request, 4 December 2026.
- [ADR-0004: No Authentication for Guest-Only MVP](ADR-0004-guest-authentication.md)
- [OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) — deny by default and validate permissions on every request.
