# ADR-0014: Future Authentication and Token Strategy

- **Status:** Accepted for future architecture (4 December 2026); Steps 1–3 signup, sign-in, sign-out, persistent sessions, and `passenger`/`operator`/`admin` role records with server-side checks were implemented on 6–7 December 2026. A temporary dashboard/role-assignment demo is recorded in ADR-0021. The broader BFF/API token topology, Operator functionality, and production management/role-management interfaces remain out of scope.
- **Date:** 4 December 2026
- **Decision owners:** Project owner

## Context

The approved MVP is guest-only and has no authentication, sessions, role enforcement, database, or Operator/Admin access. The project has approved conceptual Passenger, Operator, and Admin roles and their least-privilege boundaries in [ADR-0013](ADR-0013-system-roles-and-access-boundaries.md), but has not approved Passenger accounts, an identity provider, or any authentication implementation.

The project owner approved the future authentication architecture in this ADR on 4 December 2026. This records a future-state design only; separate requirements, provider selection, threat modeling, and explicit implementation authorization are still required.

The project owner has since selected **Better Auth** as the future application authentication library. This does not select an identity provider or determine where Better Auth runs. The frontend and API are separate Vercel projects, so the placement of the auth handler, session lookup path, cookie origin/scope, and frontend/API interaction must be resolved without weakening the approved BFF and opaque-session principles below. Better Auth documents a server-side session identifier as its main session cookie; its optional signed session-data cookie/cache has different opacity and revocation behavior and is not approved by default.

> **Steps 1–3 update (6–9 December 2026):** The project owner authorized passenger account signup, email/password sign-in, and then complete session authentication with sign-out, protected routes, and server-side role enforcement. Better Auth now runs in the Next.js web application with the MongoDB adapter, a server-assigned `passenger` default role, and server-side `operator`/`admin` role support. This is an implementation slice, not a final decision on the BFF/API topology, token strategy, or Operator functionality. See [ADR-0017](ADR-0017-passenger-account-signup-step-1.md), [ADR-0018](ADR-0018-passenger-sign-in-step-2.md), [ADR-0019](ADR-0019-session-auth-and-role-enforcement.md), and [ADR-0020](ADR-0020-passenger-operator-admin-roles.md).

## Approved future architecture

If future authentication is separately authorized, its approved architectural direction is:

1. Use a **Backend-for-Frontend (BFF)** with a server-managed session and token management.
2. The browser receives only an opaque session cookie protected with `Secure` and `HttpOnly`; use an appropriate `SameSite` policy and host-only scope. Do not expose access or refresh tokens to browser JavaScript.
3. Keep access and refresh tokens server-side. Use JWT access tokens only when required by future API integrations; do not adopt JWT solely as a default token format.
4. Rotate refresh tokens and support revocation. A previously used refresh token must not remain usable; detect reuse and revoke the affected token family/session.
5. Enforce RBAC and resource/operator scope on the server. JWT role/scope claims are not authoritative for sensitive operations.

The identity provider/protocol, whether Passenger accounts are needed, Better Auth deployment placement and database/session configuration, privileged MFA/recovery policy, exact cookie attributes beyond `Secure` and `HttpOnly`, access-token lifetime, refresh-token idle/absolute lifetime, and revocation window are not decided by this approval. A managed OpenID Connect provider using Authorization Code with PKCE remains a recommendation for later provider selection, not an approved provider commitment.

If independent APIs or measured scale later justify stateless access validation, short-lived JWT access tokens can be used between the BFF and those APIs. A JWT access token is a bearer credential: validate its signature using an explicit algorithm allowlist and trusted issuer keys, and validate issuer, audience, expiry, not-before where used, and token type/purpose. Reject `alg: none`, unsupported algorithms, wrong keys/issuer/audience, expired tokens, and missing required claims. Keep tokens free of passenger PII and other unnecessary claims.

## JWT and session trade-offs

| Option | Benefits | Risks / costs | Assessment |
|---|---|---|---|
| BFF with opaque server-side session cookie; provider tokens remain server-side | Small browser credential surface; straightforward logout/revocation; current server-side RBAC; avoids token exposure to client JavaScript. | Requires session state and secure server-side storage; adds BFF responsibility and session lifecycle/CSRF controls. Separate frontend/API projects add an origin/routing decision. | **Approved future architecture** for the first-party web experience; Better Auth is the selected library, but placement and detailed controls remain open. |
| Short-lived JWT access token held server-side by BFF, with rotating refresh token | JWTs can be validated locally by future APIs; short expiry reduces the window if an access token leaks; refresh rotation detects replay. | Access-token revocation is not immediate unless resource servers consult session/revocation state; issuer/key rotation and claim freshness need operations; refresh races must be handled. | Suitable only when distributed API validation provides a concrete benefit; not needed merely because JWT is available. |
| JWT access token in a `Secure`, `HttpOnly` cookie | JavaScript cannot directly read the token; convenient browser requests. | Browser automatically sends cookies, creating CSRF exposure; self-contained JWT still has revocation/claim-staleness issues; cookie does not prevent XSS from issuing same-origin actions. | Not preferred over an opaque BFF session cookie for this application. If used, require CSRF protections and short expiry/revocation strategy. |
| JWT in `localStorage` or `sessionStorage` | Simple direct browser-to-API bearer-token pattern; Authorization header is not automatically attached cross-site. | Any same-origin XSS can read and exfiltrate stored bearer tokens; persistence can extend exposure beyond a page/session. | Do not use for this product's first-party web flow. |
| Opaque access token with introspection | Central revocation and authorization-server policy are easier to apply consistently. | Adds network dependency/latency and authorization-server availability requirements. | Viable if immediate revocation outweighs latency/availability cost. |
| Custom username/password and custom JWT issuance | Full control over token/session policy. | Credential storage, MFA, recovery, abuse detection, key lifecycle, and identity proofing become product responsibilities. | Avoid unless a managed provider cannot meet approved requirements and a separate architecture/security review accepts the cost. |

### Expiry, rotation, and revocation policy

- The 5–15 minute JWT access-token range (10 minutes as an initial target) is a proposed engineering baseline, not a universal standard or an owner-approved duration. Use the shortest lifetime compatible with provider and service behavior; record the chosen value and risk rationale before implementation.
- Refresh-token lifetime must have both idle and absolute bounds from an approved provider/security policy. Do not use a non-rotating, effectively permanent refresh credential.
- Rotation must be atomic for a token family. The previously used token is invalid; reuse of a token from that family is treated as compromise and revokes the family/session, followed by reauthentication. Coordinate legitimate concurrent refresh attempts so a retry race is not mistaken for theft.
- JWT `exp` limits token lifetime but does not revoke a token early. For immediate privilege removal or compromise response, revoke the BFF session/refresh family and either check a server-side session/revocation state, use introspection/denylisting, or wait only within an explicitly accepted short access-token revocation window.
- A `Secure; HttpOnly` cookie should be host-only, narrowly scoped, and use `SameSite=Lax` or stricter where the identity flow allows. Cross-site OIDC callbacks may require a carefully configured correlation/nonce cookie; do not weaken the primary application session cookie by default. Validate origins and use CSRF tokens on state-changing cookie-authenticated requests where required.
- Never put tokens in URLs, query strings, logs, analytics, browser storage, or error messages. Redact `Authorization`, `Cookie`, and token response fields at every logging/telemetry boundary.

## Role and authorization implications

- Authentication establishes identity; it does not grant authorization. A valid JWT for an Operator does not authorize access to every Operator's schedules.
- Use trusted server-side identity-to-role and identity-to-operator-scope assignments. Re-evaluate authorization on each request and resource; do not trust a role selector, operator ID, or decoded-but-unverified claim supplied by the client.
- Treat role/scope claims in a JWT as short-lived hints only. If they are included for coarse routing, ensure permission changes invalidate associated session/refresh grants and ensure sensitive endpoints check current authorization state.
- Preserve ADR-0013 boundaries: Operator can manage only assigned operator schedules/fares/availability; Admin can manage users, operators, and allowlisted system configuration; neither gains implicit passenger PII/payment/booking access or self-escalation.
- Use different audiences and token types for different APIs/token purposes to prevent substitution. Tokens must carry only minimum claims required for the target.

## Alternatives considered

- **No authentication for MVP:** accepted and unchanged; it matches the approved guest-only scope.
- **JWT-only browser authentication with long-lived refresh JWTs:** rejected as a default; revocation, replay detection, and stale permission handling become difficult, while a stolen refresh token can have a long impact window.
- **Store tokens in local/session storage:** rejected for the first-party browser flow due to XSS theft exposure.
- **Put raw access and refresh tokens in JavaScript-readable cookies:** rejected because scripts can read them and exfiltrate them.
- **Put JWT access and refresh tokens in HttpOnly cookies:** possible but not the recommendation; cookies reduce direct token reads by scripts but are automatically attached and need CSRF controls, while JWT revocation remains a separate problem.
- **Opaque server-side session / BFF:** approved for future authentication in a single first-party web application because it simplifies browser token handling and revocation. It requires protected session storage and server-side availability.
- **Opaque access tokens with introspection:** valid alternative when central revocation is important; adds a runtime dependency and latency.
- **Direct OAuth/OIDC SPA with in-memory access token and PKCE:** viable for a future public client, but increases browser-token exposure to XSS and puts more refresh/session complexity in the client. If chosen, do not persist refresh tokens in browser storage and follow the provider's rotation/sender-constraining guidance.

## Consequences

- The original MVP remains the reference for non-transactional journey behavior; Steps 1–2 now add passenger signup/sign-in with Better Auth session cookies.
- No Operator/Admin login policy or privileged role enforcement is implemented in Steps 1–2.
- The future BFF/session, server-side token management, conditional JWT, refresh rotation/revocation, and server-side RBAC architecture remains accepted for later work.
- Better Auth is the selected future application authentication library, not an identity provider. Its handler location, session adapter/storage, optional cookie cache, and interaction with the separate TypeScript API require a separate design approval. Keep the primary browser cookie opaque and server-revocable; do not adopt a secondary session-data/JWT cookie by default.
- For the two-project topology, decide between an API-origin auth cookie with direct credentialed browser requests and a BFF-facing opaque cookie with server-to-server API calls. The domain, CORS, SameSite/CSRF controls, and preview behavior materially affect this choice.
- A future authentication stage must choose identity provider, client type, BFF/session architecture, token audiences/scopes, key rotation, access-token lifetime, refresh-token idle/absolute lifetime, revocation window, MFA/recovery, CSRF behavior, and session storage/retention.
- Architecture must support revoking a user/session and removing Operator scope without waiting for a long-lived role claim to expire.
- JWT adoption is conditional on a concrete need for interoperable, locally validated access tokens; JWT is not required for authentication and does not replace server-side RBAC.

## References

- [RFC 9700: Best Current Practice for OAuth 2.0 Security](https://www.rfc-editor.org/rfc/rfc9700.html) — refresh-token rotation/reuse detection, public-client protections, and short-lived scoped access tokens.
- [RFC 8725: JSON Web Token Best Current Practices](https://www.rfc-editor.org/rfc/rfc8725.html) — algorithm, issuer, audience, and token-validation requirements.
- [OWASP OAuth 2.0 Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/OAuth2_Cheat_Sheet.html)
- [OWASP JSON Web Token Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_Cheat_Sheet.html)
- [OWASP Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)
- [OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)
- [Better Auth session management](https://better-auth.com/docs/concepts/session-management) — session storage, cookie cache, expiry, and revocation behaviors.
- [Better Auth MongoDB adapter](https://better-auth.com/docs/adapters/mongo) — MongoDB adapter behavior used for Steps 1–3 auth records; journey/booking persistence remains out of scope.
- [Better Auth Next.js integration](https://better-auth.com/docs/integrations/next) — Next.js handler integration options; does not decide which project hosts auth.
- [ADR-0004: No Authentication for Guest-Only MVP](ADR-0004-guest-authentication.md) (superseded for Steps 1–3 by ADR-0017/ADR-0018/ADR-0019/ADR-0020)
- [ADR-0013: System Roles and Access Boundaries](ADR-0013-system-roles-and-access-boundaries.md)
- [ADR-0017: Passenger Account Signup - Step 1](ADR-0017-passenger-account-signup-step-1.md)
- [ADR-0018: Passenger Sign-In - Step 2](ADR-0018-passenger-sign-in-step-2.md)
- [ADR-0019: Complete Session Authentication and Role Enforcement](ADR-0019-session-auth-and-role-enforcement.md)
- [ADR-0020: Passenger, Operator, and Admin Application Roles](ADR-0020-passenger-operator-admin-roles.md)

