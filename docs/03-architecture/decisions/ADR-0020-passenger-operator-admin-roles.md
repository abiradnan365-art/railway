# ADR-0020: Passenger, Operator, and Admin Application Roles

- **Status:** Accepted and implemented (9 December 2026)
- **Date:** 9 December 2026
- **Decision owners:** Project owner

## Context

[ADR-0019](ADR-0019-session-auth-and-role-enforcement.md) implemented complete
session authentication with two application roles: `user` by default and
`admin` for the protected demonstration route. The project's approved role
boundaries already define Passenger, Operator, and Admin as the three product
roles. On 9 December 2026 the project owner asked for the application role model
to use those three names directly.

## Decision

Use three application roles without exposing a client-side role selector:

| Product role | Application role | Default |
|---|---|---|
| Passenger | `passenger` | Yes, for every new signup |
| Operator | `operator` | No |
| Administrator | `admin` | No |

- Set Better Auth's admin-plugin `defaultRole` to `passenger`.
- Keep `admin` as the only role in `adminRoles`; `operator` is not an
  administrator.
- Keep the Better Auth `role` field as a non-input field. Signup and sign-in
  payloads cannot set or change a role.
- Keep `/account` available to any signed-in account and `/admin` restricted to
  the server-side `admin` role.
- Treat the legacy `user` value as an alias for `passenger` when reading or
  displaying a role, so accounts created before this change remain usable.
- At the time of this decision, assign `operator` or `admin` only through a
  server-side MongoDB change by the project owner. No role-management UI was
  added; see the addendum below for the later temporary demo.

## Addendum (11 December 2026)

[ADR-0021](ADR-0021-temporary-dashboard-and-role-assignment-demo.md) adds a
temporary, non-MVP dashboard and role-assignment demo. It does not change the
three-role model or the server-side role checks in this ADR. Any signed-in
session can change roles during that demo; this is explicitly temporary and must
be replaced with administrator-only, audited role management before shared or
production use.

## Addendum (12 December 2026)

[ADR-0022](ADR-0022-owner-scoped-operator-train-demo.md) separately authorizes a
limited non-MVP Operator capability: create fictional train records and list
only records created by the current Operator through a Better Auth-protected
BFF and owner-scoped API. It does not change the three-role model or authorize
editing, deletion, or operational train management.

## Out of scope

- Operator functionality beyond the narrow train create/list exception in
  ADR-0022, including operational train/fare/availability management.
- Production role-management or user-management UI. The temporary dashboard
  exception is recorded in ADR-0021.
- Operator or Admin email verification, MFA, impersonation, suspension, or
  account support workflows.
- Any change to the public journey-search flow or the booking/payment
  boundaries.

## Consequences

- New accounts are identified as passengers by default.
- An account with the `operator` role can use only the separately authorized
  fictional train create/list demo; broader operator resources remain future.
- An account with the `admin` role can access `/admin`; an operator cannot.
- Existing `user` records remain safe and display as Passenger. A later
  server-side data migration may rewrite them to `passenger` without changing
  access behavior.
- Client attempts to submit `role` continue to fail with
  `FIELD_NOT_ALLOWED`.

## References

- [ADR-0013: System Roles and Access Boundaries](ADR-0013-system-roles-and-access-boundaries.md)
- [ADR-0017: Passenger Account Signup - Step 1](ADR-0017-passenger-account-signup-step-1.md)
- [ADR-0018: Passenger Sign-In - Step 2](ADR-0018-passenger-sign-in-step-2.md)
- [ADR-0019: Complete Session Authentication and Role Enforcement](ADR-0019-session-auth-and-role-enforcement.md)
- [Better Auth: Admin Plugin](https://better-auth.com/docs/plugins/admin)
