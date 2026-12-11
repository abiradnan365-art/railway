# ADR-0021: Temporary Dashboard and Role-Assignment Demo

- **Status:** Accepted and implemented as a temporary, non-MVP demonstration (11 December 2026)
- **Date:** 11 December 2026
- **Decision owners:** Project owner

**Scope note:** ADR-0022 later authorized a narrow Operator train create/list
demo with creator ownership. That exception supersedes this ADR's exclusion of
all Operator functionality only to the extent defined in ADR-0022. It does not
authorize the broader management capabilities excluded below.

## Context

The owner asked for the dashboard shell and navigation to be built now, with only
role assignment implemented. The other dashboard modules are for later. The role
page must not be administrator-only yet, but must be structured so that access
control can be tightened later.

[ADR-0020](ADR-0020-passenger-operator-admin-roles.md) deliberately added no
role-management UI and required server-side MongoDB changes to assign
`operator` or `admin`. This ADR records a narrow, temporary exception for a
demonstration dashboard; it does not change the approved role model or authorize
the remaining MVP.

## Decision

Add a temporary dashboard area to the existing Next.js web application:

- `/dashboard` is a public preview of the control-room shell. It shows account
  role totals, the current access mode, guardrails, and links to planned
  modules. Planned modules (`Operators`, `Schedules`, `Fares`, `Availability`,
  and `Settings`) are visibly disabled and have no pages.
- `/dashboard/roles` requires a signed-in session but is **not** administrator-only
  during the preview. Guests see a sign-in prompt; no account data is rendered.
- The role page lists Better Auth demo accounts, shows role totals, and provides
  one native role selector and save action per account.
- The server action re-checks the session and validates the submitted value
  against `passenger`, `operator`, and `admin` before writing. A client-supplied
  arbitrary role is rejected.
- Role changes write directly to the Better Auth `user` collection and set
  `updatedAt`. The action revalidates `/dashboard`, `/dashboard/roles`, and
  `/account`.
- Use one shared MongoDB database-name constant, `MONGODB_DB_NAME` (from the
  optional `MONGODB_DB` environment variable), defaulting to `railwayDB` for
  both Better Auth and dashboard queries.
- `/admin` remains administrator-only. The dashboard sidebar links to it only
  for sessions with the server-side `admin` role.
- Show the temporary access warning on the role page and keep all data labels
  fictional/demonstration-only.

## Out of scope

- Administrator-only protection for `/dashboard` or `/dashboard/roles`.
- Self-escalation prevention, approval/rollback, last-administrator protection,
  audit logging, impersonation, suspension, and account support workflows.
- Operator functionality beyond the narrow train create/list demo defined in
  ADR-0022, including operator dashboards, train editing/deletion, and
  operational fare/availability management.
- The planned `Operators`, `Schedules`, `Fares`, `Availability`, and `Settings`
  pages.
- Production management UI, production authorization policy, journey/booking
  persistence, payment, email, or any expansion of the remaining MVP.
- Any change to the public journey flow or its non-transactional boundary.

## Consequences

- Any signed-in demo account can view the account list and change roles,
  including its own role. This is accepted only for the current demonstration
  environment and must be replaced before shared or production use.
- Role changes have no audit log and do not require a separate approval step.
- The Better Auth admin plugin still treats only `admin` as an administrator;
  assigning `operator` grants no operator feature.
- Legacy `user` records display as Passenger and are labelled as a legacy role.
- The dashboard deliberately leaves the other modules inert so the shell can be
  reviewed without implying that Operator or management functionality exists.
- Before production or a shared preview, require an administrator guard on role
  management, audited role changes, self-escalation and last-admin safeguards,
  CSRF/rate-limit review, and replacement of the temporary preview messaging.

## References

- [ADR-0013: System Roles and Access Boundaries](ADR-0013-system-roles-and-access-boundaries.md)
- [ADR-0019: Complete Session Authentication and Role Enforcement](ADR-0019-session-auth-and-role-enforcement.md)
- [ADR-0020: Passenger, Operator, and Admin Application Roles](ADR-0020-passenger-operator-admin-roles.md)
- `docs/02-requirements/MVP_SCOPE.md` (DEC-MVP-016)
- `docs/06-ui-ux/DESIGN_SYSTEM.md`, `WIREFRAMES.md`, `USER_FLOWS.md`
- `docs/07-security/SECURITY_REQUIREMENTS.md`, `THREAT_MODEL.md`
