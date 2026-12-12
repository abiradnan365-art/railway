# Threat Model

## Status and scope

Stage 7 security analysis updated for the approved technology baseline: two Vercel projects (Next.js frontend and separate TypeScript API), MongoDB, Better Auth, provider-neutral transactional email, and SSLCOMMERZ Hosted Checkout as the preferred future payment direction. Steps 1–3 auth and the temporary dashboard/role-assignment demo are implemented. On 12 December 2026, the owner separately authorized a non-MVP fictional train create/list demo for Operators, with creator ownership enforced through the web BFF and the separate API (ADR-0022). This exception does not authorize broader Operator functionality, train editing/deletion, production management, the remaining passenger MVP, booking, payment, or email. Project origins, API routing/deployment, production session configuration, email provider, Atlas connectivity, and payment callback verification remain unresolved.

The journey flow is an independent demonstration using static fictional fixtures and a read-only journey catalog. By separate owner authorization, that catalog also returns distinct origin/destination names from fictional Operator train records and a minimal public summary for route matches, compared case-insensitively. It does not expose creator identity or other stored train fields. Passenger details, if collected after their fields are approved, remain in browser memory and are not sent to the server. Steps 1–3 add account signup/sign-in/sign-out, Better Auth credential verification and persistent sessions, MongoDB user/session records, guest-only auth pages, protected `/account`, and admin-only `/admin`. The temporary dashboard role-assignment demo remains a non-production capability. The separate Operator exception adds fictional train create/list: the BFF checks the Better Auth session and role, and the API verifies a short-lived signed assertion, derives creator identity, and filters the authenticated list by owner. No train edit/delete, operational train management, booking, seat holds, payment, webhooks, tickets, or Bangladesh Railway integration is authorized.

**Temporary dashboard risk acceptance (11 December 2026).** Any signed-in demo account can view the dashboard account list and change roles, including its own, and role changes have no audit log or approval step. This is accepted only for the current demonstration environment and is recorded in ADR-0021. `/admin` remains administrator-only. Before shared or production use, the role page must require the administrator role, record actor/target/action/time/outcome, prevent self-escalation and last-administrator removal, and complete CSRF/rate-limit review.

This is a design-level threat model, not a penetration test, code audit, legal assessment, or claim that controls have been implemented. Risk ratings are qualitative prioritization based on current architecture and foreseeable misuse, not measured likelihood or CVSS.

## System and trust boundaries

```mermaid
flowchart LR
    U["Untrusted guest browser<br/>Search input and temporary passenger details"] -->|"HTTPS"| FE["Next.js + TypeScript + shadcn/ui frontend<br/>Vercel Project 1"]
    FE -->|"HTTPS search request<br/>direct origin or proxy TBD"| API["Separate TypeScript API<br/>Vercel Project 2"]
    API --> F["Bundled read-only fictional fixtures"]
    O["Operator role record<br/>server-assigned"] --> AUTH["Better Auth session + server-side role checks in web"]
    FE -->|"Same-origin train create/list via BFF<br/>short-lived signed assertion"| API
    API -->|"Owner-scoped fictional train records"| MONGO["MongoDB auth + train demo records<br/>Atlas connectivity TBD"]
    API -->|"Public station names and route-matched summary only"| MONGO
    AUTH -->|"User/session records"| MONGO
    D["Admin role record<br/>server-assigned"] -.->|"Minimal /admin demo only"| AUTH
    API -.->|"Future email only"| EMAIL["Transactional email provider TBD"]
    API -.->|"Future payment only"| PAY["SSLCOMMERZ Hosted Checkout"]
```

### Assets and security objectives

| Asset | MVP / future status | Security objective |
|---|---|---|
| Passenger-entered demo details | May exist transiently in browser memory; exact fields are unresolved. | Minimize collection; do not transmit, persist, log, replay, or expose values. Clear when the flow ends or reloads. |
| Search endpoint and availability/fare fixtures | Public, fictional fixtures plus a minimal projection of matching fictional train demo records. | Preserve integrity, restrict public fields, and keep demonstration labeling; avoid resource exhaustion or false live-data claims. |
| Application source, build artifacts, and deployment configuration for two Vercel projects | Required to serve the MVP. | Prevent unauthorized modification, dependency compromise, cross-project configuration errors, secret leakage, and unsafe deployment. |
| Fictional train demo records | Owner-authorized non-MVP create/list only. | Derive owner from trusted identity; isolate lists; preserve integrity and do not imply official/live schedules. |
| Production Operator operations and Admin configuration | Future only. | Enforce least privilege, operator-level isolation, integrity, and accountable change history. |
| Future booking, seat claims, and payment state | Future only; design proposals are not approved Railway policy. | Prevent duplicate/overlapping allocation, unauthorized state changes, replay, and inconsistent payment/booking outcomes. |
| Vercel configuration and Atlas, Better Auth, email, and payment credentials | Step 1 requires a MongoDB URI and Better Auth secret; email/payment credentials remain absent. | Keep `.env.local` ignored and `.env.example` placeholder-only; scope secrets to server environments, protect and rotate them, and exclude them from source, logs, and frontend bundles. |
| Security and operational logs | Deployment-dependent. | Support detection and investigation without collecting passenger values, credentials, or payment secrets. |

### Adversaries and misuse

- Anonymous internet users seeking to exhaust the public endpoint, enumerate behavior, or abuse the service.
- Credential-stuffing, password-spraying, or account-enumeration actors targeting Steps 1–3 signup/sign-in.
- A malicious or compromised browser, extension, network, or third-party script attempting to read or exfiltrate in-memory passenger details or the auth session.
- A future authenticated Operator attempting to access or change another operator's records or invoke Admin functions.
- A malicious or compromised Operator attempting to forge creator identity, replay a service assertion, or enumerate another Operator's train records.
- A future malicious or compromised Admin attempting privilege escalation or unlogged sensitive access.
- A future payment-webhook attacker replaying, forging, delaying, or reordering provider events.
- A compromised dependency, build credential, deployment account, or hosting configuration altering application code or exposing data.
- Accidental exposure through browser persistence, URL/query strings, analytics/session replay, verbose errors, logs, backups, or support tooling.

## Prioritized risk register

**Priority** is a design triage: P1 = address before the relevant release/capability; P2 = required baseline or required before expansion; P3 = monitor/revisit as deployment evidence emerges. A future-only item is not an MVP blocker unless the scope changes.

| ID | Priority | Threat / affected capability | Impact and likelihood rationale | Required mitigation direction |
|---|---|---|---|---|
| TM-01 | P1 | Passenger details exposed by XSS, compromised script, browser persistence, telemetry, or accidental server transmission. | Details may be identifying; the journey flow has no account boundary to contain exposure. Client-side memory reduces persistence but does not stop script execution in the same origin. | Approve minimal fields; keep values in memory only; never put them in URLs, API requests, logs, analytics, cookies, local/session storage, or session replay. Apply output encoding, restrictive CSP, dependency controls, and clear-on-completion/reload behavior. |
| TM-02 | P1 | Public search abused for denial of service or disproportionate hosting cost. | Endpoint is unauthenticated and reachable by arbitrary clients; distributed traffic can bypass a single-IP limit. | Enforce request/body/time bounds, edge per-source limits plus global overload controls, monitor 429/5xx and traffic, and validate thresholds under expected deployment/NAT conditions. |
| TM-03 | P1 | Misleading or tampered schedules, fares, or availability presented as authoritative/live. | Fictional operational data can affect user decisions and harm trust even without a transaction. | Keep fixture changes reviewed and versioned; make demo status visible at point of use; fail closed on missing/corrupt fixtures; do not substitute stale cached or invented results. |
| TM-04 | P1 | Malformed input or parser/resource abuse in the public search endpoint. | Anonymous input reaches the application boundary; schema validation after unbounded parsing cannot prevent parser resource exhaustion. | Enforce size limits before parsing, strict JSON/schema and allowlists, date/station semantic checks, bounded execution, safe errors, and negative tests. The API's 4 KiB proposal is a baseline to verify. |
| TM-05 | P1 | Browser or edge configuration leaks passenger values, weakens transport/content protections, or exposes debug details. | Hosting provider/region/configuration are undecided; unsafe defaults can undermine otherwise stateless design. | HTTPS only in deployment; security headers, CSP, no-store for sensitive state, production-safe errors, trusted-proxy configuration, restricted origins, and deployment configuration review. |
| TM-06 | P2 | Dependency/build compromise changes shipped behavior or steals browser data. | The planned application is a web frontend; a compromised package or build credential can execute with same-origin access. | Lock and review dependencies, minimize packages, automate vulnerability and license review, protect build/deploy credentials, use provenance/review gates, and monitor advisories. |
| TM-07 | P1 / Steps 1–3 auth and future privileged rollout | Authentication/session theft, fixation, credential stuffing, weak password policy, or privileged-user impersonation. | Steps 1–3 expose signup/sign-in/sign-out and store persistent sessions; sign-in uses generic invalid-credential errors, and `/admin` is checked against the server-side role. No email verification, recovery, or production rate limiting is implemented yet. Future Operator functionality has higher impact. | Use Better Auth password hashing and secure session cookies; enforce the 8-character signup minimum; add rate limiting, account-enumeration protections, secure recovery/verification, session rotation/revocation, and MFA for privileged roles before production. |
| TM-08 | P1 before management rollout | Broken object/function/property authorization, IDOR, mass assignment, or operator-tenant escape. | The approved future role model has sensitive cross-operator and Admin boundaries; client role/scope claims are untrusted. | Deny by default; authorize every object, function, and writable property server-side using trusted identity-to-scope mappings; filter data by assigned operator; test cross-tenant and privilege boundary cases. |
| TM-09 | P1 before transaction rollout | Double booking, racing holds, reservation abuse, or expiry race. | Availability reads can become stale; proposed inventory/hold rules are future design only and not verified Railway policy. | Before implementation, approve inventory semantics; atomically claim inventory with a unique active-claim constraint and idempotent commands; use conditional state transitions and reconcile expiry/payment races. TTL is cleanup only, never the correctness mechanism. |
| TM-10 | P1 before payment rollout | Forged, replayed, duplicated, delayed, or reordered payment notifications; amount/state mismatch. | No provider or webhook exists in MVP. A future callback could incorrectly confirm a journey or affect money. SSLCOMMERZ is the preferred future candidate, but its public guide reviewed documents IPN followed by server-side transaction validation and does not specify a signed-IPN scheme. | Treat IPN and browser returns as untrusted. Validate server-to-server with the current provider Validation API; compare verified merchant, transaction/booking references, amount, currency, and expected state; deduplicate durably and transition conditionally. Confirm the current merchant contract's signature/replay features; do not invent signatures or trust IP allowlisting alone. Reconcile late/unknown outcomes. |
| TM-11 | P1 before sensitive persistence | Passenger/payment data over-collection, over-retention, unauthorized access, or backup exposure. | Passenger fields and retention are open; future MongoDB is only a preferred candidate. | Data inventory and purpose approval first; collect minimum fields; encrypt transport and storage; restrict access; define retention/deletion including backups; never store raw payment credentials. |
| TM-12 | P2 | Security events are absent, too noisy, or expose sensitive values in logs. | Steps 1–3 add authenticated actions, and the temporary dashboard can change roles; operational monitoring and privileged-role-change evidence are not yet implemented. | Emit structured, access-controlled security events; redact sensitive fields; add audited role changes and authorization-failure events before shared/production use; protect integrity/retention and alert on meaningful abuse. |
| TM-13 | P2 before integration | Unsafe consumption of future Railway, identity, or payment APIs / SSRF. | No outbound integration is present; future adapters can introduce untrusted responses, credential leakage, SSRF, and availability coupling. | Establish allowlisted destinations, egress controls, strict schemas/timeouts/size limits, response validation, secret scoping, and provider-specific security review. |
| TM-14 | P2 | Error/exception paths fail open, disclose internals, or return invented data. | Missing fixtures, parsing errors, or external failures could be hidden by success-shaped fallbacks. | Fail closed; return generic safe errors with correlation IDs; do not fall back to fabricated or stale journey results; test exception paths and ensure cleanup. |
| TM-15 | P1 before auth rollout | Incorrect JWT validation accepts a forged, wrong-issuer, wrong-audience, wrong-purpose, expired, or algorithm-confused token. | A token-validation flaw could impersonate any Passenger, Operator, or Admin; future privileged access has high impact. | Pin allowed algorithms and trusted keys; validate signature, issuer, audience, expiry, not-before, and token type; reject missing/invalid required claims and never trust unverified headers/claims. |
| TM-16 | P1 before auth rollout | Stolen or replayed refresh token remains usable, or a stale JWT role claim preserves removed privileges. | Refresh tokens outlive access tokens; self-contained access tokens are not inherently revocable and role/scope changes can race with token expiry. | Prefer server-managed rotating refresh-token families with reuse detection and revocation; keep refresh tokens out of JavaScript; invalidate sessions on compromise/role change; perform current server-side RBAC and resource-scope checks. |
| TM-17 | P1 before refund rollout | Duplicate, unauthorized, excessive, or misreported refunds; local payment records diverge from gateway settlement. | Refund submission can be accepted while settlement remains pending; retries, lost replies, partial amounts, and external status delays can cause duplicate money movement or incorrect customer messaging. | Require an approved cancellation/refund policy and server-side authorization; use a unique refund identity and amount ceiling; distinguish requested/processing from final refunded status; verify through the provider's refund-query operation; reconcile discrepancies with protected audit records. |
| TM-18 | P1 before deployment | Incorrect frontend/API origin, CORS, or preview configuration exposes API responses to unintended origins or breaks the search flow. | The API and frontend are separate Vercel projects; public domains and direct-request versus proxy routing are not chosen. A public read-only endpoint does not need credentialed wildcard CORS. | Decide origins by environment; if direct browser requests are used, allow only exact approved origins and handle preflight deliberately; if proxying, validate ingress/forwarded headers. Keep preview policy separate, never use wildcard CORS with credentials, and test allowed and denied origins. |
| TM-19 | P1 / Steps 1–3 auth and before production | Better Auth cookie scope, SameSite, CORS, or CSRF controls do not match the deployed domains. | Steps 1–3 run Better Auth in the web app with local env configuration; production origins, HTTPS, and cookie behavior are not finalized. Better Auth's optional cookie cache can delay revocation or expose a signed session-data cookie. | Keep the auth handler same-origin, use host-only Secure/HttpOnly cookies in production, exact origins, CSRF defenses, and current server-side authorization. Do not enable cookie-cache/JWT session data without separate approval and revocation analysis. The final BFF/API topology remains open. |
| TM-20 | P1 before Atlas connection | MongoDB Atlas is reachable from untrusted networks or a broadly privileged/long-lived API credential is exposed. | Vercel egress/networking and Atlas access-list strategy are undecided; a permissive allowlist or frontend-exposed URI would enable unauthorized access. | Use TLS, a dedicated least-privilege database user, server-only project-scoped secrets, and the narrowest supported network path/IP allowlist or private connectivity. Do not use an unrestricted `0.0.0.0/0` rule by default; confirm Atlas and Vercel capabilities/plan before choosing connectivity. |
| TM-21 | P2 before transactional email | Account verification, password reset, or booking email contains exposed tokens/PII or is sent repeatedly after an ambiguous provider result. | Provider, event semantics, retry design, sender domain, and future background execution are not decided; Better Auth can invoke email callbacks as part of account flows. | Select provider and delivery contract; use fixed verified origins, short-lived one-use tokens, safe templates, provider-specific idempotency/retry handling, and strict log redaction. Do not claim asynchronous durability without approved queue/job infrastructure. |
| TM-22 | P1 before shared/production dashboard | Any signed-in account can change application roles, including self-escalation, and role changes are not audited. | The temporary `/dashboard/roles` demo requires a session but not the `admin` role. A compromised or curious demo account could grant itself or another account administrator access to `/admin`; no actor/target history exists for investigation. | Keep the demo disconnected from real accounts and production data. Before shared/production use, require the administrator role, audit every role change with actor/target/action/time/outcome, prevent self-escalation and last-administrator removal, and review CSRF/origin and rate-limit controls. |
| TM-23 | P1 / owner-authorized Operator train demo | Broken role/object/property authorization, forged owner fields, or stolen internal assertion exposes or alters another Operator's records. | A separate API persists fictional records. A flaw in BFF checks, assertion verification, or owner-filtered queries could cross the Operator boundary; a valid 30-second assertion can be replayed until expiry. | Require server-side Operator checks in the BFF; HMAC verification of issuer, audience, role, scope, and expiry in the API; derive `createdBy` only from the verified subject; reject ownership fields; constrain every query by owner; use HTTPS and protect/rotate the shared secret. Test tampering, expiry, cross-owner listing, and safe logging. Verify live database/deployment configuration before production use. |
| TM-24 | P1 / public journey catalog | Public search exposes unintended fields from fictional Operator train records. | The endpoint is intentionally unauthenticated and publishes station names for autocomplete. Returning full MongoDB documents could expose creator IDs, internal timestamps, status, schedules, fares, classes, availability, or notes entered for the private demo. | Return only distinct origin/destination names for suggestions and project route matches to the public allowlist (`id`, `name`, `number`, `origin`, `destination`). Keep `Cache-Control: no-store`, do not return owner IDs, and test that internal fields are absent. |

## OWASP risk coverage

The mappings below indicate where each category is relevant to the current design or a gated future capability; they do not assert that every listed vulnerability exists in the MVP.

### OWASP Top 10:2025

| Category | Application to this design |
|---|---|
| A01 Broken Access Control | Steps 1–3 add account/session records, a server-assigned `passenger` default, server-side role records, and `admin` route checks; the read-only journey catalog is public and returns only its documented summary fields. The temporary dashboard role page is session-required but not administrator-only, so it is a documented non-production exception with self-escalation risk. The owner-authorized train demo has a separate server-side Operator/owner boundary requiring SEC-040 verification. Future privileged endpoints need server-side function, object, property, and tenant checks. |
| A02 Security Misconfiguration | Deployment provider is undecided. Review TLS, headers/CSP, CORS, proxy trust, debug mode, caching, error pages, and environment separation. |
| A03 Software Supply Chain Failures | Dependencies and build/deployment identity can alter delivered browser code; minimize and monitor the supply chain. |
| A04 Cryptographic Failures | Steps 1–3 store account email/name and a Better Auth-hashed password; protect HTTPS, the auth secret, and database credentials. No payment data is stored. |
| A05 Injection | Validate structured input, use safe framework rendering, encode untrusted text, and avoid dynamic evaluation/query construction. Fixtures are data, not executable markup. |
| A06 Insecure Design | Main design controls are the approved no-booking/no-payment boundary, explicit demo disclosure, minimized data, and separate approval for transactional capabilities. |
| A07 Authentication Failures | Steps 1–3 implement signup, email/password sign-in, sign-out, and server-side `passenger`/`operator`/`admin` role checks with generic invalid-credential errors. Email verification, recovery, MFA for privileged roles, rate limiting, token/session lifecycle, and revocation remain open before production or Operator functionality. |
| A08 Software or Data Integrity Failures | Protect fixture changes/build artifacts; future webhook signatures and immutable/versioned business records protect data integrity. |
| A09 Security Logging and Alerting Failures | Log operational/security outcomes without passenger data or secrets; future privileged changes require auditable events and alerting. |
| A10 Mishandling of Exceptional Conditions | Fail closed on invalid input, fixture failures, authorization errors, transaction conflicts, and provider ambiguity; never fabricate success. |

### OWASP API Security Top 10:2023

| Category | Application to this design |
|---|---|
| API1 Broken Object Level Authorization | The search API has no user-selected protected object. Future booking, operator, and schedule identifiers require per-object authorization using current server-side scope; dashboard role writes are account-level web operations, not object-scoped API resources. |
| API2 Broken Authentication | The separate search API is unauthenticated; the web application has Steps 1–3 Better Auth sessions. Future API tokens/callback credentials must be protected, verified, short-lived where applicable, rotated/revoked, and excluded from logs. |
| API3 Broken Object Property Level Authorization | MVP request/response schemas should reject unknown fields and return only contract fields. Future write APIs must allowlist writable properties and enforce current server-side role/scope permissions. |
| API4 Unrestricted Resource Consumption | Direct current risk: bound payload, parsing, execution, response size, and request rates; use global overload controls as well as validated rate limits and monitor distributed abuse. |
| API5 Broken Function Level Authorization | The search API has no privileged function. The web app has admin-only `/admin` and a temporary non-admin-only role-assignment demo. Future Operator/Admin API functions must be separately authorized; hiding UI controls is not sufficient. |
| API6 Unrestricted Access to Sensitive Business Flows | Search is a public bounded demo flow, not a scarce transaction. Future booking/hold flows need abuse limits and business-level protections. |
| API7 Server Side Request Forgery | No arbitrary URL fetch or outbound integration exists in MVP. Future adapters must use fixed allowlisted destinations and egress restrictions. |
| API8 Security Misconfiguration | Review API errors, content types, cache policy, CORS, TLS, proxy behavior, method exposure, and future cookie/CSRF configuration. |
| API9 Improper Inventory Management | Maintain an explicit endpoint/version inventory. MVP contract has one search operation; do not expose undocumented future/admin paths. |
| API10 Unsafe Consumption of APIs | No external API is consumed in MVP. Future Railway/payment responses remain untrusted until authenticated, bounded, and schema-validated. |

## Capability-specific analysis

### Authentication and sessions

- **Current demonstration:** Steps 1–3 implement Better Auth signup/sign-in/sign-out, persistent sessions, protected `/account`, and admin-only `/admin`. The temporary dashboard role page is session-required but not administrator-only, has no audit log, and must be replaced before shared/production use. Search remains public. Do not add anonymous cookies just to retain form state.
- **Approved future architecture (4 December 2026):** use a BFF with an opaque `Secure`, `HttpOnly` session cookie; manage sessions and tokens server-side; use JWT access tokens only when required by future API integrations; rotate and revoke refresh tokens; and enforce RBAC server-side, with JWT claims non-authoritative. This is not an MVP feature. The approval does not select an identity provider, approve Passenger accounts, or authorize implementation.
- **Identity provider:** managed OIDC with authorization code + PKCE remains the proposed provider approach, not a separately approved provider/protocol decision. Operator/Admin authentication, if implemented, still needs approved MFA, recovery, and monitoring requirements.
- **JWT access-token option:** short-lived signed JWTs can support local validation by multiple APIs without an introspection lookup, but are bearer credentials and do not provide immediate revocation by themselves. A proposed 5–15 minute access-token lifetime (10 minutes as an initial design target) limits—but does not remove—the theft window; the owner has not approved a specific lifetime. Validate a pinned algorithm, trusted issuer/key, audience, expiry, not-before, token type, and required claims. Do not accept `alg: none`, algorithm/key confusion, or tokens intended for another API.
- **Refresh tokens:** rotation and revocability are approved architectural requirements. Prefer opaque refresh tokens managed by the identity provider or server-side BFF rather than long-lived refresh JWTs exposed to browser JavaScript. Enable one-time rotation, invalidate the prior token on each use, detect reuse, and revoke the refresh-token family/session on reuse, logout, compromise, account disablement, or privilege/scope change. Set idle and absolute lifetime policy with the provider; no duration is established here. Coordinate concurrent refreshes so a legitimate parallel request does not create false reuse detection.
- **Browser storage:** the approved first-party design keeps access/refresh tokens server-side and exposes only an opaque application-session cookie. Set the cookie `Secure`, `HttpOnly`, `SameSite=Lax` or stricter where the flow permits, host-only, and narrowly scoped. Avoid access/refresh tokens in `localStorage`, `sessionStorage`, URLs, or JavaScript-readable cookies. An HttpOnly cookie reduces token extraction by injected JavaScript, but XSS can still issue same-origin requests and cookies are automatically sent, so apply CSP/output safety and CSRF controls (SameSite plus Origin validation and an anti-CSRF token where needed).
- **Server-side authorization:** server-side RBAC and non-authoritative JWT claims are approved. Resolve current role and operator assignments from a trusted server-side source, deny by default, and authorize each function, object, property, and tenant scope. On role/scope changes, revoke sessions/refresh grants and ensure cached permissions cannot outlive the approved revocation window.
- **Alternatives and trade-offs:** opaque access tokens with introspection or a server session simplify revocation and current-permission checks but add state, storage, and/or an authorization-server dependency. Self-contained JWT access tokens improve distributed validation and reduce lookup load but complicate revocation, key rotation, claim freshness, and incident response. Browser-held bearer tokens avoid ambient-cookie CSRF when sent only in an Authorization header, but JavaScript-readable storage is exposed to XSS; an HttpOnly cookie protects reads but needs CSRF defenses. The BFF/opaque-session approach best fits a single web application unless independent API consumers or measured scale justify direct JWT validation.
- **Session controls:** rotate session identifiers after authentication and privilege changes; enforce approved idle/absolute expiration and revocation; protect state-changing cookie-authenticated requests against CSRF. Cookie/session expiration and JWT `exp` are separate controls and must be enforced independently.

### Authorization and resource boundaries

- MVP search exposes only public fictional fixture results. No Passenger role claim is stored; the guest experience is not an authenticated principal.
- Future Operator authorization must derive operator scope from trusted server-side identity assignments, not a request parameter. Apply checks to every record and every action, including list/search, export, update, publish, and delete.
- Future Admin permissions are limited to users/operators and an explicit configuration allowlist. Admin must not implicitly gain passenger PII, payment, booking, or Operator schedule-edit access.
- Passenger, Operator, and Admin are product roles, not JWT claims or permission grants by themselves. Deny by default, prevent self-escalation, separate privileged permissions, and audit changes. Return non-enumerating errors where object existence is sensitive.
- Do not make authorization decisions from unverified or client-editable role/scope values, nor rely solely on stale JWT role claims. An authenticated identity proves who the subject is; it does not prove access to a requested operator/resource.

### Input, output, and API

- API contract already proposes JSON-only requests, unknown-property rejection, a 4 KiB body limit, bounded request-ID syntax, valid calendar dates, fixture station membership, distinct endpoints, and generic errors. Verify these against the implementation when implementation is authorized.
- Enforce body limits before parsing; validate type/shape, allowed properties, field length/range, and business meaning at the server boundary; client-side checks are usability aids, not security controls. Safely handle Unicode and Bangla text without restrictive ASCII-only rules for passenger names.
- Encode all user- or fixture-sourced content for its output context. Do not render user text as HTML or interpolate it into scripts, SQL, shell commands, or logs.
- Search should remain read-only, use only the approved cross-project routing path, be uncached per API contract, and contain only route/date values. Reject unsupported methods/content types and avoid reflecting arbitrary request IDs into unsafe contexts.
- For direct browser-to-API calls, allow only exact approved frontend origins; for a same-origin proxy, constrain and trust only the configured proxy. Never use wildcard CORS with credentials. Trust forwarded client-IP headers only from configured ingress proxies. If cookie authentication is introduced later, validate request origin and CSRF tokens on state-changing operations; SameSite is defense in depth, not the only control.

### Payment, reservation, and abuse (future only)

- No payment, reservation, hold, ticket, or webhook is present in the MVP. No mock success, callback route, credential field, or external provider call should be introduced.
- If approved later, threat-model provider and business states before implementation. SSLCOMMERZ's reviewed public guide instructs the merchant to validate an IPN through its server-side Transaction Validation API; it does not document a callback signature. Treat callback data as untrusted, validate authoritative transaction state server-to-server, and confirm any signature mechanism in the current merchant contract before relying on it. Enforce local idempotency/event deduplication, compare amount/currency/merchant/reference/state, and reconcile out-of-order/late events.
- Keep success/failure/cancellation browser returns as display/navigation signals only. A timeout or lost IPN is an unknown state, not failure or success; query and reconcile before retrying or making a customer-facing confirmation.
- Refunds require an approved policy and authorization. Keep refund state separate from payment state, use a unique refund transaction identity, verify final refund status rather than treating request acceptance as settlement, and bound total refunds by the verified captured amount.
- SSLCOMMERZ Hosted Checkout is the accepted future gateway direction; current merchant-specific callback authentication/signature and server-side validation details must be confirmed before integration. No payment callback or route exists in MVP.
- Inventory availability is advisory; it must not be used as proof of a seat claim. Under the proposed future MongoDB model, enforce atomic claims and idempotency at the persistence boundary. Conflicts must fail safely; no client-controlled seat ownership or unlimited retry loop.
- Booking limits, passenger identity checks, official allocation policy, refunds, and hold duration are unknown; do not invent or encode them as Railway policy.

### Rate limiting, privacy, and data protection

- API contract proposes 60 requests/minute per source IP and burst 20; treat as an initial value requiring host/load/NAT validation, not an accepted operational threshold. Add global concurrency/overload controls because per-IP controls alone do not stop distributed abuse.
- Apply limits at the edge and application boundary where practical, with endpoint-specific budgets, global capacity protection, and future per-account/credential limits for sensitive actions. A limit keyed only by IP is bypassable by distributed sources and can penalize users behind shared carrier NAT. Trust only configured ingress proxy metadata; keep IP-derived identifiers/records only as long as needed for abuse prevention and define retention.
- Limit request size and processing time; cap response/result size; return `429` and safe `Retry-After` where appropriate. Avoid blocking legitimate users behind shared mobile carrier/NAT addresses.
- No passenger data in URLs, query strings, API requests, telemetry, analytics, replay recordings, cookies, browser persistence, shared cache, or server logs. Keep it in memory only and clear at completion, new flow, or reload; exact field/lifecycle approval remains a blocker.
- Do not collect payment credentials. Future persistent personal data needs purpose, legal/contract basis, retention and deletion—including backups—before storage is selected or enabled.

### Audit logging and secrets

- MVP has no application secret, webhook key, user account, or privileged operation by design. Do not introduce placeholder credentials or secrets into fixture files.
- Operational logs may include timestamp, request correlation ID, endpoint, outcome/status, duration, and coarse abuse signals. Exclude names, form values, request/response bodies, authorization headers, cookies, access/refresh tokens, payment data, signing keys, and unnecessary IP retention. Sanitize untrusted log fields to prevent control-character/log-injection attacks.
- Future privileged changes must log actor, action, target, time, result, and relevant before/after identifiers without duplicating sensitive values. Protect log access and integrity; define retention and alerting before launch.
- Future secrets belong in a managed secret store or equivalent protected runtime configuration, never source control, client bundles, logs, or build output. Scope access by workload/environment, rotate/revoke, and audit access. Keep secrets out of CI where workload identity or short-lived credentials are supported.

## Security decisions and unresolved blockers

1. Approve the passenger field list and clear-on-completion/reload behavior before UI implementation.
2. Configure Vercel project regions, domains, deployment protection, repository roots, and operational owners; choose direct API origin versus same-origin proxy and define exact production/preview CORS behavior.
3. Validate proposed per-IP rate limit and global protections against expected traffic and shared NAT use.
4. Approve supported browsers and a dependency/build/release security baseline.
5. Before authentication implementation, decide Better Auth placement, session storage, BFF/API interaction, cookie domain/SameSite behavior, CSRF/CORS policy, identity provider/method, whether Passenger accounts are required, MFA/recovery, token lifetime, and revocation windows.
6. Before Atlas connection, approve region/tier, Vercel-to-Atlas networking/access list, dedicated least-privilege database user, connection lifecycle, backup/restore, data residency, and secret ownership.
7. Select an email provider and define sender identity, verification/reset templates, localized content, delivery retry/idempotency behavior, token/PII redaction, and operational ownership before transactional email is enabled.
8. Before any Operator/Admin, persistence, real-data integration, booking, or payment capability, run a capability-specific threat review and approve its requirements and provider/source contracts. For payment, verify SSLCOMMERZ onboarding, API version, callback authentication/signature/retry behavior, transaction-validation/refund-query semantics, settlement/risk terms, and reconciliation ownership; the gateway preference is not an integration approval.
7. Confirm applicable jurisdictional privacy, retention, breach-notification, and payment obligations before collecting real personal or payment-related data.
8. Decide security event retention, monitoring ownership, incident response, and escalation before deployment.

## References

- [OWASP Application Security Verification Standard (ASVS) 5.0.0](https://github.com/OWASP/ASVS/tree/v5.0.0) — candidate verification baseline; requirements must be selected by capability and implementation stage.
- [OWASP Top 10:2025](https://owasp.org/Top10/2025/)
- [OWASP API Security Top 10:2023](https://owasp.org/API-Security/editions/2023/en/0x00-header/)
- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- [OWASP Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)
- [OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)
- [OWASP Input Validation Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html)
- [OWASP REST Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html)
- [OWASP Webhook Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Webhook_Security_Cheat_Sheet.html)
- [OWASP Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)
- [OWASP Secrets Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
- [OWASP Content Security Policy Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html)
- [OWASP OAuth 2.0 Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/OAuth2_Cheat_Sheet.html)
- [OWASP JSON Web Token Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_Cheat_Sheet.html)
- [SSLCOMMERZ Integration API v4](https://developer.sslcommerz.com/doc/v4/) — public session, IPN, validation, and refund documentation; confirm current merchant-specific behavior.
- [SSLCOMMERZ FAQ](https://sslcommerz.com/faq/) — merchant reporting and refund information; not a project policy.
- [Better Auth session management](https://better-auth.com/docs/concepts/session-management) — cookie, persistence, cache, expiry, and revocation behavior to evaluate.
- [Better Auth MongoDB adapter](https://better-auth.com/docs/adapters/mongo) — future session/account storage option; no MVP connection.
- [Better Auth email](https://better-auth.com/docs/concepts/email) — provider-neutral email integration; provider not selected.
- [Vercel CORS guidance](https://vercel.com/kb/guide/how-to-enable-cors) — exact-origin browser access and proxy alternatives.
- [MongoDB Atlas cluster security](https://www.mongodb.com/docs/atlas/setup-cluster-security/) — TLS, network access, and database authentication.
- [Vercel Node.js Functions](https://vercel.com/docs/functions/runtimes/node-js) — API runtime options.
- [RFC 9700: Best Current Practice for OAuth 2.0 Security](https://www.rfc-editor.org/rfc/rfc9700.html)
- [RFC 8725: JSON Web Token Best Current Practices](https://www.rfc-editor.org/rfc/rfc8725.html)

References checked 4 December 2026. OWASP standards are security guidance, not Bangladesh Railway operational policy or a legal determination.
