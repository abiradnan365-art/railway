# ADR-0017: Passenger Account Signup - Step 1

- **Status:** Accepted and implemented for Step 1 (6 December 2026)
- **Date:** 6 December 2026
- **Decision owners:** Project owner
- **Later decision:** Step 2 email/password sign-in was authorized and implemented on 7 December 2026; see [ADR-0018](ADR-0018-passenger-sign-in-step-2.md). Step 3 session authentication and server-side role enforcement are recorded in [ADR-0019](ADR-0019-session-auth-and-role-enforcement.md). [ADR-0020](ADR-0020-passenger-operator-admin-roles.md) keeps `passenger` as the default and adds the server-assigned `operator` role. [ADR-0021](ADR-0021-temporary-dashboard-and-role-assignment-demo.md) adds a temporary non-MVP dashboard/role-assignment demo; it does not change this signup decision.

## Context

The original approved MVP was guest-only, database-free, and unauthenticated. See [ADR-0004](ADR-0004-guest-authentication.md). On 6 December 2026 the project owner explicitly authorized a scope change to implement authentication with Better Auth and MongoDB, beginning with account signup.

The owner confirmed these Step 1 defaults:

1. Email/password only, with no email verification.
2. Full name is required and the password minimum is 8 characters.
3. Successful signup redirects to `/`.
4. The navbar exposes Sign in and Sign up links, with a temporary `/signin` placeholder.
5. The guest-only MVP statement is superseded for authentication, and the documentation must record the change.

The owner also required that users cannot assign or modify their own role during signup; every new account must be a `passenger` on the server.

## Decision

Implement **Step 1 only**: passenger account signup in the Next.js web application.

- Use Better Auth 1.7.29 with the MongoDB adapter and MongoDB driver 7.10.0.
- Enable email/password signup with a server-enforced minimum password length of 8.
- Collect full name, email address, password, and password confirmation. The confirmation is client-side only.
- Do not collect or accept a role field from the client. Use the Better Auth admin plugin with `defaultRole: "passenger"`; the plugin declares `role` as `input: false`, so signup payloads cannot set or modify it.
- Define the role names `passenger`, `operator`, and `admin` in the server auth configuration. Only `passenger` can be assigned in Step 1; Operator and Admin remain future access roles without dashboards, routes, or role-management UI.
- Auto-sign-in after successful signup and redirect to `/`.
- Host the Better Auth handler at `/api/auth/[...all]` in the web application.
- Keep the MongoDB client connection lazy and cached across development reloads.
- Store all environment values in `.env.local`, which remains gitignored. Commit `.env.example` with placeholder values only.
- Replace the homepage navbar actions with Sign in and Sign up. Provide a temporary `/signin` placeholder page that does not implement authentication.
- Keep all schedules, fares, seat values, and journey content fictional and non-transactional. Authentication does not add booking, seat holds, payments, tickets, or Railway integration.

## Explicitly out of scope for Step 1

- Sign-in form or sign-in endpoint behavior beyond the placeholder page.
- Email verification, password reset, social login, MFA, account recovery, or email delivery.
- Admin or Operator dashboards, role-management UI, user lists, bans, or impersonation.
- Passenger profiles, saved journeys, booking history, or persistence of journey/passenger form values.
- Separate API authentication, BFF token exchange, JWT access tokens, or cross-project CORS/session topology.

## Consequences

- [ADR-0004](ADR-0004-guest-authentication.md) is superseded for the authentication boundary. The journey flow remains non-transactional, but the product is no longer guest-only.
- MongoDB now stores account and session data for signup. Journey data remains static and passenger form values do not become account data.
- The role model in [ADR-0013](ADR-0013-system-roles-and-access-boundaries.md) is unchanged; Passenger is now a stored role, while Operator and Admin access remains future scope.
- The broader BFF/opaque-session architecture in [ADR-0014](ADR-0014-future-authentication-token-strategy.md) is not fully resolved by this step. Better Auth currently runs in the web application as a pragmatic first slice; token topology, API integration, and Operator/Admin enforcement still require separate design and approval.
- Account privacy, retention, verification, recovery, abuse controls, and production MongoDB/Atlas configuration remain open before this is a production authentication system.
- Step 2 required separate owner approval. It was authorized on 7 December 2026 and recorded in [ADR-0018](ADR-0018-passenger-sign-in-step-2.md). No role-management or dashboard work is authorized by this ADR.

## References

- [ADR-0004: No Authentication for Guest-Only MVP](ADR-0004-guest-authentication.md)
- [ADR-0013: System Roles and Access Boundaries](ADR-0013-system-roles-and-access-boundaries.md)
- [ADR-0014: Future Authentication and Token Strategy](ADR-0014-future-authentication-token-strategy.md)
- [ADR-0020: Passenger, Operator, and Admin Application Roles](ADR-0020-passenger-operator-admin-roles.md)
- [Better Auth: Email and Password](https://better-auth.com/docs/authentication/email-password)
- [Better Auth: MongoDB Adapter](https://better-auth.com/docs/adapters/mongo)
- [Better Auth: Admin Plugin](https://better-auth.com/docs/plugins/admin)
