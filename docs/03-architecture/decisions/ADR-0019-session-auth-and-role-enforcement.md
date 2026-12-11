# ADR-0019: Complete Session Authentication and Role Enforcement

- **Status:** Accepted and implemented (7 December 2026); the `user`/`admin` role names are updated by [ADR-0020](ADR-0020-passenger-operator-admin-roles.md), while the session and route-enforcement decisions remain in force
- **Date:** 7 December 2026
- **Decision owners:** Project owner

## Context

[ADR-0017](ADR-0017-passenger-account-signup-step-1.md) and
[ADR-0018](ADR-0018-passenger-sign-in-step-2.md) delivered signup and sign-in,
but deliberately left the header static, had no sign-out, and did not protect
any route. The runtime signup endpoint was also returning HTTP 500 because the
local `MONGODB_URI` pointed at `127.0.0.1:27017` while no MongoDB server was
running.

On 7 December 2026 the project owner authorized a complete authentication
slice:

1. Fix the signup 500 and verify MongoDB persistence.
2. Provide working signup, sign-in, and sign-out with Better Auth.
3. Configure the existing MongoDB deployment and create the Better Auth
   collections.
4. Add persistent sessions, protected routes, and guest-only auth pages.
5. Support server-assigned roles without client self-promotion (the role names
   were later updated by ADR-0020).
6. Enforce role permissions on the server.

## Decision

Implement complete session authentication in the Next.js web application.

- Keep Better Auth email/password authentication, the MongoDB adapter, and the
  same-origin `/api/auth/[...all]` handler.
- Set the Better Auth admin-plugin default role to `user` and define `admin` as
  the only administrator role. The role field remains a non-input field, so a
  signup request cannot assign `admin`. [ADR-0020](ADR-0020-passenger-operator-admin-roles.md)
  later renamed the default to `passenger` and added `operator`.
- Configure a seven-day session with a one-day update age. Session records live
  in MongoDB and the Better Auth cookie remains `HttpOnly`.
- Ensure the `user`, `session`, `account`, and `verification` collections exist
  before an auth request runs. MongoDB creates the documents and Better Auth's
  adapter creates its indexes.
- Add server-only helpers to read the Better Auth session and enforce access:
  - `getAuthSession()` for optional session reads.
  - `requireSession()` for authenticated routes.
  - `requireAdmin()` for administrator routes.
  - `redirectIfAuthenticated()` for guest-only pages.
- Protect `/account` for any signed-in user and `/admin` for sessions whose
  server-side role list includes `admin`.
- Redirect authenticated visitors away from `/signin` and `/signup`.
- Allow a sanitized same-origin `next` path after sign-in; reject protocol
  relative, cross-origin, newline, backslash, and auth-page redirects.
- Make the header session-aware, show the signed-in account, expose the admin
  link only to administrators, and provide a working sign-out action.
- Keep `.env.example` placeholder-only and keep real Atlas credentials in the
  ignored `.env.local` or deployment environment.

## Out of scope

- User-management, role-editing, ban, impersonation, or support interfaces.
- Email verification, password recovery, social login, MFA, or email delivery.
- Operator functionality, operator-specific routes, Operator dashboards, or Operator
  management interfaces.
- Saved journeys, profiles, account settings, booking history, or passenger
  data persistence.
- Production rate limiting, account lockout, audit logging, monitoring, custom
  domains, or a separate API authentication topology.
- Any booking, payment, ticket, seat hold, or live railway integration.

## Consequences

- Signup now succeeds only when the configured MongoDB deployment is reachable.
  A missing or stopped database is a configuration failure, not an auth-code
  failure.
- New accounts always start as `user` under this decision; ADR-0020 now assigns
  `passenger` by default. Operator and administrator access require a
  server-side data change by the project owner; no client request can grant it.
- Sessions survive page reloads, new browser requests, and web-server restarts
  as long as the MongoDB session record and cookie remain valid.
- `/account` and `/admin` are dynamic server-rendered routes. Access decisions
  are never made from a client-provided role value.
- The minimal `/admin` page is a role-enforcement demonstration, not an admin
  console.
- Atlas network access, production secrets, domains, rate limits, retention,
  and monitoring remain deployment decisions for later approval.

## References

- [ADR-0014: Future Authentication and Token Strategy](ADR-0014-future-authentication-token-strategy.md)
- [ADR-0017: Passenger Account Signup - Step 1](ADR-0017-passenger-account-signup-step-1.md)
- [ADR-0018: Passenger Sign-In - Step 2](ADR-0018-passenger-sign-in-step-2.md)
- [ADR-0020: Passenger, Operator, and Admin Application Roles](ADR-0020-passenger-operator-admin-roles.md)
- [Better Auth: Email and Password](https://better-auth.com/docs/authentication/email-password)
- [Better Auth: Admin Plugin](https://better-auth.com/docs/plugins/admin)
- [Better Auth: MongoDB Adapter](https://better-auth.com/docs/adapters/mongo)
