# ADR-0018: Passenger Sign-In - Step 2

- **Status:** Accepted and implemented for Step 2 (7 December 2026); session-aware header, sign-out, and protected routes are superseded by [ADR-0019](ADR-0019-session-auth-and-role-enforcement.md), role naming is updated by [ADR-0020](ADR-0020-passenger-operator-admin-roles.md), and a temporary dashboard/role-assignment demo is recorded in [ADR-0021](ADR-0021-temporary-dashboard-and-role-assignment-demo.md)
- **Date:** 7 December 2026
- **Decision owners:** Project owner

## Context

[ADR-0017](ADR-0017-passenger-account-signup-step-1.md) implemented passenger signup and left `/signin` as a non-authenticating placeholder. On 7 December 2026 the project owner authorized a working sign-in page with the following scope:

1. Email/password sign-in using Better Auth.
2. Client-side email/password presence and email-format validation.
3. Accessible field errors and a generic invalid-credential message.
4. Redirect to `/` after a successful sign-in.
5. A link from `/signin` to `/signup`.
6. No admin/role UI and no session-aware header or sign-out in this slice.

The existing Step 1 role model, Better Auth configuration, MongoDB adapter, and server-assigned `passenger` default remain unchanged in this step. (Step 3 added session/role enforcement in [ADR-0019](ADR-0019-session-auth-and-role-enforcement.md), and [ADR-0020](ADR-0020-passenger-operator-admin-roles.md) restored `passenger` as the default and added the `operator` role.)

## Decision

Implement **Step 2 sign-in only** in the Next.js web application.

- Replace the `/signin` placeholder with an email/password form.
- Submit credentials through `authClient.signIn.email()` to the same-origin Better Auth handler at `/api/auth/*`.
- Validate that email is present and well formed and that password is present before submitting. Do not impose the signup minimum length on sign-in.
- Display a generic "Email or password is incorrect" message for rejected credentials so the form does not disclose whether an email is registered.
- Show a loading/disabled state while the request is in flight.
- Associate each field error with its input and announce form-level errors accessibly.
- Redirect to `/` and refresh the route after Better Auth accepts the credentials.
- Link to `/signup` for users who do not have an account.
- Reuse the shared auth shell, with sign-in-specific supporting copy.
- Keep environment values in `.env.local` (gitignored); `.env.example` contains placeholders only.
- Keep all schedules, fares, seat values, and journey content fictional and non-transactional. Authentication does not add booking, seat holds, payments, tickets, or Railway integration.

## Explicitly out of scope for Step 2

- A session-aware header, signed-in passenger display, or sign-out action.
- Email verification, password reset/recovery, social login, MFA, or email delivery.
- Passenger profiles, account settings, saved journeys, or booking history.
- Admin or Operator dashboards, role-management UI, user lists, bans, or impersonation.
- Protected journey routes or server-side authorization changes.
- Separate API authentication, BFF token exchange, JWT access tokens, or cross-project CORS/session topology.
- Production rate limiting, account lockout, audit/monitoring, or Atlas deployment.

## Consequences

- `/signin` now authenticates existing passengers and completes the Step 1 signup/sign-in pair.
- The global header remains static; it continues to show Sign in and Sign up after a successful sign-in because session display and sign-out were explicitly excluded. This is a known UX limitation of the slice, not an unfinished hidden feature.
- MongoDB remains required for runtime sign-in. Local runtime success was not exercised because no MongoDB instance was available; the implementation passed lint, typecheck, build, and browser validation checks.
- The broader BFF/opaque-session architecture in [ADR-0014](ADR-0014-future-authentication-token-strategy.md) remains unresolved. Better Auth currently runs in the web application as a pragmatic implementation slice.
- Production security controls, including rate limiting, account-enumeration hardening beyond the generic message, recovery/verification, session rotation/revocation, and monitoring, remain open.
- The remaining MVP and Operator/Admin work still require explicit owner authorization.

## References

- [ADR-0014: Future Authentication and Token Strategy](ADR-0014-future-authentication-token-strategy.md)
- [ADR-0017: Passenger Account Signup - Step 1](ADR-0017-passenger-account-signup-step-1.md)
- [ADR-0020: Passenger, Operator, and Admin Application Roles](ADR-0020-passenger-operator-admin-roles.md)
- [Better Auth: Email and Password](https://better-auth.com/docs/authentication/email-password)
- [Better Auth: MongoDB Adapter](https://better-auth.com/docs/adapters/mongo)
