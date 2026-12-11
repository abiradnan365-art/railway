# ADR-0004: No Authentication for Guest-Only MVP

- **Status:** Superseded for Steps 1–3 by [ADR-0017](ADR-0017-passenger-account-signup-step-1.md) (6 December 2026), [ADR-0018](ADR-0018-passenger-sign-in-step-2.md) (7 December 2026), [ADR-0019](ADR-0019-session-auth-and-role-enforcement.md) (7 December 2026), and [ADR-0020](ADR-0020-passenger-operator-admin-roles.md) (9 December 2026). Kept as historical context; the current product includes passenger account signup, sign-in, sessions, and server-side role records.
- **Date:** 4 December 2026
- **Decision owners:** Project owner

## Context

The approved initial user is a guest passenger. The MVP has no account, saved traveler, booking history, real booking, Operator/Admin interface, or persistent user store. The product now defines three conceptual roles for future scope: Passenger, Operator, and Admin.

## Decision

> **Steps 1–2 update (6–7 December 2026):** The project owner authorized passenger account signup and then email/password sign-in. The new decisions are recorded in [ADR-0017](ADR-0017-passenger-account-signup-step-1.md) and [ADR-0018](ADR-0018-passenger-sign-in-step-2.md). The original guest-only decision below is historical and no longer describes the current implementation.

Do not implement authentication, account registration, role management, authorization enforcement, or session management for the MVP. Do not issue an authentication cookie just to retain search or form state. Keep language and passenger form state in browser memory.

The project owner has approved the three conceptual role responsibilities and boundaries: Passenger searches and reviews journey options; Operator manages schedules/fares/availability only for its assigned operator scope; Admin manages users, operators, and allowlisted system configuration. Operator/Admin management screens and access remain future scope. Their permissions do not implicitly include passenger PII, payment credentials, bookings, or another operator's data. See accepted [ADR-0013](ADR-0013-system-roles-and-access-boundaries.md).

The project owner selected **Better Auth** as the future application authentication library. Better Auth is not itself an identity provider. If authenticated accounts are later approved, preserve the future architecture accepted in [ADR-0014](ADR-0014-future-authentication-token-strategy.md): BFF with an opaque `Secure`, `HttpOnly` session cookie, server-side session/token management, conditional JWT access tokens, rotating/revocable refresh tokens, and server-side RBAC. Better Auth placement, session persistence, frontend/API interaction, and cookie/CORS/CSRF configuration remain unresolved. This selection does not add authentication to the MVP or decide whether Passenger accounts are needed.

## Rationale

- Avoids collecting credentials and identity data that the MVP does not need.
- Prevents adding authentication, role-management endpoints, and recovery flows before those future workflows are approved.
- RFC 9700 provides an appropriate security baseline if OAuth/OIDC is later introduced.

## Alternatives considered

- **Local username/password authentication:** rejected for MVP; unnecessary credential storage and recovery/security scope.
- **Anonymous session cookie:** rejected unless a later approved feature requires server-side continuity; current state can remain in memory.
- **Managed OIDC now:** rejected because no login capability is in scope.

## Consequences

- No personalized saved state or cross-device continuity.
- Passenger details are not associated with an account and must not be persisted by the MVP.
- No authentication, role management, or authorization code is included in this acceptance. Any later implementation still requires detailed requirements, implementation authorization, threat modeling, and privacy/security review.
- The architecture in ADR-0014 is accepted for future scope; Better Auth is the selected future library direction, but no authentication implementation is authorized. Its JWT lifetime, identity provider, Passenger account need, and detailed session/revocation policies remain unapproved.

## References

- [ADR-0013: System Roles and Access Boundaries](ADR-0013-system-roles-and-access-boundaries.md)
- [ADR-0014: Future Authentication and Token Strategy](ADR-0014-future-authentication-token-strategy.md)
- [Better Auth session management](https://better-auth.com/docs/concepts/session-management)
- [RFC 9700: Best Current Practice for OAuth 2.0 Security](https://www.rfc-editor.org/rfc/rfc9700.html)
