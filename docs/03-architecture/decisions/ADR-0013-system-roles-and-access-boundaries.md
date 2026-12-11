# ADR-0013: System Roles and Access Boundaries

- **Status:** Accepted by project owner (4 December 2026); updated for Steps 1–3 passenger accounts and `passenger`/`operator`/`admin` role records (6–9 December 2026). Operator functionality and management interfaces remain future scope.
- **Date:** 4 December 2026
- **Decision owners:** Project owner

## Context

The project owner approved three system roles: Passenger, Operator, and Admin, including the least-privilege and access-boundary rules below. The original MVP was guest-only, database-free, static-data-only, and without authentication, role management, or dashboards. Steps 1–3 now add account signup, email/password sign-in, sign-out, persistent sessions, and server-side `passenger`/`operator`/`admin` role records with `admin` route enforcement. A temporary dashboard/role-assignment demo is recorded in ADR-0021; Operator functionality and production management UI remain future scope. See [ADR-0017](ADR-0017-passenger-account-signup-step-1.md), [ADR-0018](ADR-0018-passenger-sign-in-step-2.md), [ADR-0019](ADR-0019-session-auth-and-role-enforcement.md), [ADR-0020](ADR-0020-passenger-operator-admin-roles.md), and [ADR-0021](ADR-0021-temporary-dashboard-and-role-assignment-demo.md).

## Decision

The approved role model is:

| Role | Responsibilities | Approved permissions | Out of scope / forbidden by default |
|---|---|---|---|
| **Passenger** | Search journeys and review travel options. In Steps 1–3, create or sign in to a passenger account and use the non-transactional journey flow. | Read public fictional journey fixtures; choose a positive-availability sample class; submit no passenger or payment details to the API. | No real seat assignment, reservation, payment, ticket, cancellation/refund, Operator, or Admin functions. |
| **Operator** | Maintain service information within their assigned operator scope. | Future ability to view, create, revise, and submit/publish that operator's train schedules, fares, and availability under an approved workflow. | No user/operator/global-config management; no access to another operator's data; no passenger PII, payment credentials, booking/seat claims, or authority to claim official affiliation by default. |
| **Admin** | Govern platform access and bounded system configuration. | Future ability to create/update/deactivate users and Operators, assign/revoke roles and operator scopes, and change an explicit allowlist of system configuration. | No implicit passenger-PII, payment, booking/inventory, or operator schedule/fare editing permission. No self-granted privileges or unlogged privileged changes. |

For Steps 1–3, Passenger is the default stored role assigned at signup. Operator and Admin are server-assigned role records; only the `/admin` demonstration route enforces Admin access. There are no Operator routes, dashboards, data access, or runtime permissions, and no production Admin management UI. ADR-0021 adds a temporary non-MVP role-assignment demo; it does not authorize Operator functionality or production privileged management interfaces. This ADR approves the conceptual model and boundaries only.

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

- Steps 1–3 add passenger account signup, sign-in, sessions, and `passenger`/`operator`/`admin` role records; the journey flow remains non-transactional, Admin access is limited to the `/admin` demonstration route, and no Operator behavior exists.
- Future requirements must define Operator onboarding/verification, assignment/delegation, schedule change approval/publication, fare and availability provenance, configuration allowlist, audit retention, authentication assurance, and account recovery.
- If an authorized railway integration owns authoritative schedules or inventory, Operator editing must not create conflicting local truth; source-of-truth and data ownership must be separately decided.
- Additional Passenger, Operator, and Admin routes, screens, API scopes, and database entities require a later stage and explicit implementation authorization. The `/admin` route is only a role-enforcement demonstration.

## References

- Project owner role request, 4 December 2026.
- [ADR-0004: No Authentication for Guest-Only MVP](ADR-0004-guest-authentication.md) (superseded for Steps 1–2 by ADR-0017/ADR-0018)
- [ADR-0017: Passenger Account Signup - Step 1](ADR-0017-passenger-account-signup-step-1.md)
- [ADR-0018: Passenger Sign-In - Step 2](ADR-0018-passenger-sign-in-step-2.md)
- [OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) - deny by default and validate permissions on every request.
