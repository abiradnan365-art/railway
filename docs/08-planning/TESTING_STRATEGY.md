# Testing Strategy

## Status and scope

Stage 8 test strategy updated for the approved two-project baseline, the separately owner-authorized non-MVP Operator train create/list demo (ADR-0022), and its public catalog station list and summary projection. The demo persists fictional train records in MongoDB with per-Operator ownership; the public catalog reads distinct route endpoint names and only route-matched summary fields. This does not authorize the remaining passenger MVP, production management, booking, payment, or external integrations.

The passenger journey flow is a non-transactional demonstration over static fictional fixtures. It has a public, read-only search contract and ends at final review. Steps 1–3 authentication and a temporary role-assignment demo are implemented in the web application. The owner separately authorized Operator train create/list with owner isolation; no edit/delete, operational train management, or journey/booking data persistence is included. Email verification, password reset, production role management, transactional email, payment, booking concurrency, and webhooks remain future-only. No Redis or background-job infrastructure is in the MVP.

### Steps 1–3 auth verification

- Exercise required name, valid email, minimum 8-character password, and matching confirmation in the browser.
- Confirm the client payload contains no role and that server-side configuration assigns `passenger` through Better Auth's non-input role field. Attempt to submit `role: "admin"` or `role: "operator"` and confirm the request is rejected or the stored role remains `passenger`.
- Confirm successful signup establishes a persistent session and redirects to `/account`; confirm accessible field and server errors.
- Exercise sign-in with empty fields, malformed email, empty password, valid credentials, and invalid credentials. Confirm field association, focus behavior, generic invalid-credential copy, loading/disabled state, and redirect to the sanitized `next` path or `/account` on success.
- Confirm the header switches between guest actions and the signed-in account/sign-out state, and that sign-out clears the session.
- Confirm `/signin` and `/signup` redirect authenticated users away.
- Confirm `/account` redirects unauthenticated users to `/signin`, and `/admin` denies authenticated non-admin users, including an `operator`, without rendering admin content.
- Confirm `user`, `session`, `account`, and `verification` collections exist and the session survives a web-server restart while MongoDB remains available.
- Confirm `.env.local` is ignored and `.env.example` contains Atlas placeholders only.
- Run `npm run lint`, `npm run typecheck`, and `npm run build` in `web`. Runtime auth requires a reachable MongoDB deployment; record when it is unavailable.

### Temporary dashboard and role-assignment verification (11 December 2026)

- Confirm `/dashboard` renders as a public preview with role totals, temporary-access status, and disabled planned modules.
- Confirm `/dashboard/roles` shows a sign-in prompt without a session and renders role data for any signed-in account, regardless of role.
- Confirm Passenger, Operator, and Administrator assignments save, update the role totals, and persist in the Better Auth `user` collection.
- Submit a tampered/unknown role value and confirm the server rejects it without changing the account.
- Confirm legacy `user` values display as Passenger with a “Legacy role” indicator.
- Confirm `/admin` remains admin-only: an admin session gets `200`; a passenger or operator session is redirected to `/account?error=forbidden`.
- Record that the role page is not administrator-only, has no audit log, and must be tightened before shared or production use. Do not use real accounts or production data for this demo verification.
- Run `npm run lint`, `npm run typecheck`, and `npm run build` after the dashboard changes.

### Owner-authorized Operator train demo verification (12 December 2026)

- Run the API's Node.js built-in test suite, typecheck, and production build; run web lint, typecheck, and build.
- Verify BFF session/role denial for anonymous, passenger, and admin users; verify only an Operator can reach train operations.
- Verify the API rejects invalid/tampered/expired/wrong-scope assertions and derives creator identity from the verified subject.
- Verify request validation, content type, malformed JSON, body limits, and safe errors before any database operation.
- Verify public catalog suggestions include static and MongoDB route endpoints; omitting both route filters returns suggestions only.
- Verify free-form route matching is case-insensitive, combines static fixtures with matching Operator records, returns `no-store`, and excludes owner and operational fields.
- Add/run isolated MongoDB integration tests before relying on database owner-isolation behavior in a deployed environment. No live Atlas integration or Vercel deployment verification has been performed.

### Public journey summary selection (12 December 2026)

- Confirm `/search` shows only the public train summary fields and labels each result as fictional demo data.
- Confirm a visitor can select exactly one result by keyboard or pointer, receives a visible and announced selected state, and selection clears when the route changes or a new search starts.
- Confirm the selection stays in page state only and triggers no booking, reservation, passenger-data, or persistence request.

## Test principles

- Trace tests to existing requirement IDs (primarily `R-F-*`, `R-NF-*`, `R-TC-*`, `SEC-*`, and `MVP-*`); keep detailed assertions in `TEST_CASES.md` rather than duplicating requirement prose.
- Test user-visible behavior and security invariants, not implementation details or line coverage as a substitute for correctness.
- Keep fixtures deterministic, fictional, bilingual, reviewed, and independent of live railway/payment services.
- Validate inputs at the server/API boundary even when the UI also validates them. Treat browser checks as usability, not a security boundary.
- Isolate tests; do not use real passenger data, payment credentials, Railway services, or production secrets.
- Separate current MVP pass/fail criteria from future-only tests. A future test passing does not authorize or imply that future behavior exists.
- Run fast unit/contract checks on each change; run browser, accessibility, security, and performance gates on the relevant merge/release candidate.

## Test levels and scope

| Level | MVP purpose | Representative coverage | Entry / exit evidence |
|---|---|---|---|
| Static analysis and type checks | Catch type errors, unsafe patterns, formatting, and dependency/configuration issues early. | TypeScript check if the proposed stack is approved; lint/format; dependency and secret scans; OpenAPI/schema validation. | Commands and versions are pinned; CI fails on a non-zero result. |
| Architecture/design review | Verify required extensibility without adding future behavior to MVP. | Ordered multi-leg itinerary representation; replaceable journey-data source; static/single-train MVP boundary. | `MVP-T28` review evidence is accepted before implementation authorization; no live adapter or multi-train feature is built. |
| Unit | Verify deterministic domain, validation, formatting, and localization logic without browser, network, or database. | Ordered-stop matching, date matching, reversed endpoints, localized display, zero/mixed class availability, duration/day offset, input rules, and demo status. | Fast repeatable tests with controlled fixture inputs and no outbound network. |
| Component | Verify UI components and state transitions with accessible roles/names. | Search fields, result cards, disabled unavailable classes, language switching, validation errors, review values, clear/reset behavior. | Assertions use user-visible behavior; no reliance on component internals. |
| Integration | Verify application modules work together. | Search handler + schema validation + fixture source; train BFF/API assertion boundary; response mapping; failure paths; owner-filtered train lists. | Use a controlled local process and isolated fixtures/database; no external service. |
| Frontend/API deployment boundary | Verify the two independently built projects integrate using the approved contract and environment configuration. | Frontend request routing, API origin, CORS/preflight if direct browser requests are chosen, proxy behavior if selected, preview/prod compatibility, and contract version. | Requires selected API framework/runtime, project origins, and direct-vs-proxy decision; unresolved deployment topology tests are BLOCKED, not assumed same-origin. |
| API/contract | Verify the single MVP endpoint against the approved OpenAPI contract. | Request validation, body/content-type limits, status/error schemas, demo marker, bilingual values, no-store, zero availability, no passenger fields. | Validate OpenAPI 3.1 syntax and run contract assertions against the actual handler. |
| End-to-end | Verify the guest flow from search through final review in a real browser. | English and Bangla flows, available/unavailable options, no results, errors, exact final notice, reload/reset behavior, no payment/booking UI. | Browser matrix and test data are fixed; evidence includes traces/screenshots for failures, not sensitive user data. |
| Accessibility | Verify the agreed WCAG 2.2 AA requirements with automated and manual review. | Semantic structure, keyboard path, focus/announcements, labels/errors, contrast, zoom/reflow, Bangla rendering. | Automated checks supplement—not replace—manual keyboard and assistive-technology checks. |
| Security/privacy | Verify current public search and browser-only data boundaries; later expand per capability. | Server-side validation, XSS-safe rendering, size/rate bounds, trusted proxy handling, safe errors, no passenger-data leakage, no unexpected integrations. | Trace selected applicable controls to OWASP ASVS 5.0.0; record evidence and accepted exceptions. |
| Performance/load | Verify the approved Lighthouse target and characterize public endpoint limits. | Repeated cold mobile Lighthouse runs; search load/overload tests with fixed fixture size; observe errors, latency, CPU/memory, and rate limiting. | Lighthouse configuration is pinned; load profile and capacity thresholds are agreed before judging results. |
| Database integration and concurrency | Verify owner isolation for the authorized train demo; future tests prove booking invariants before any booking service exists. | Train record creator persistence/query isolation and index; future Atlas connectivity/security, duplicate claims, overlapping intervals, idempotency, transaction rollback, expiry races, and cleanup behavior. | Train integration tests require an isolated MongoDB database and synthetic Operators. Booking/concurrency tests require separately approved inventory semantics and state model. |
| Authentication/session (production hardening) | Verify the production Better Auth/BFF opaque-cookie and server-side RBAC design. | Session issuance, secure cookie scope, expiry/revocation, CORS/CSRF, identity integration, and stale-role behavior across separate projects. | Requires approved production Better Auth placement/session storage, domain model, identity provider/method, and authorization requirements. Steps 1–3 cover the web-app implementation slice only. |
| Transactional email (future only) | Verify provider-specific verification/reset or booking messages. | Template/localization, safe fixed links, token expiry/replay, delivery failure, retry/idempotency, bounce handling, and log redaction. | Requires an approved provider and delivery/retry model. No email credentials or email sending are used in MVP. |
| Payment/webhooks (future only) | Prove payment initiation, provider validation, callback idempotency, refunds, and state consistency before real payments exist. | SSLCOMMERZ sandbox session creation; decline/failure/cancellation; ambiguous timeouts; IPN validation via the server-side provider API; duplicate/out-of-order notifications; merchant/reference/amount/currency mismatch; late success; refund processing and reconciliation. Test IPN signatures only if the current merchant contract documents one. | Requires an approved merchant contract, callback-authentication details, booking/payment/refund state machine, and separate API/security approval. Never mock a successful MVP payment. |

## Recommended test-tooling approach

The API currently uses Node.js built-in `node:test` with `tsx`; the web project has no test runner. For the remaining MVP, select a browser E2E runner such as Playwright, a maintained accessibility checker, and a pinned Lighthouse CLI/browser version. Confirm compatibility with the selected Node.js LTS, API deployment adapter, two Vercel project roots, and CI provider before adding dependencies. Prefer one tool per test purpose; avoid redundant runners.

The same browser runner may support E2E and viewport checks, but manual accessibility review remains necessary. The exact browser engines, OS, assistive technology, test runner versions, CI services, and load generator remain open decisions.

## Test data and environments

- Maintain a small, version-controlled fixture set with an approved owner and provenance label. Include all three approved corridors and controlled edge cases: valid journey, destination-before-origin, unsupported date, no match, zero availability, and mixed class availability.
- Keep test-only fixtures unmistakably fictional and separate from any later production data. Do not fetch current Railway schedules to construct MVP assertions.
- Use local/CI environments with synthetic auth accounts and an isolated MongoDB database only where testing the separately authorized train demo. Do not use production Atlas, SSLCOMMERZ, email/SMS, Railway, or analytics credentials. Permit only expected requests; block/assert against unapproved outbound calls.
- Never use real passenger data. Use synthetic values that cannot identify real people; include a unique harmless canary string only in privacy-leak tests.
- The passenger journey MVP does not require a database. Train-demo integration suites, when added, require a disposable isolated test database and deterministic cleanup; do not use production data.
- Record browser/runtime/test-tool versions, fixture revision, base URL, and configuration with release evidence. Avoid logging test field values.

## MVP quality gates

### Gate status rules

- **PASS:** every required check for the gate has evidence and meets its stated threshold.
- **FAIL:** at least one check ran and violated its threshold, or a required MVP boundary is violated.
- **BLOCKED:** a required owner decision, environment, numeric target, or test configuration is missing. A blocked check is not a pass and cannot be waived by omission.
- A skipped case is reported as skipped with rationale and owner; it is not counted as passed. Only the named owner may approve a documented risk exception, with rationale, compensating controls, expiry/retest trigger, and evidence. Exceptions cannot authorize excluded MVP capabilities such as payment simulation or booking.

### Pull-request/change gate

| Gate | PASS criteria | FAIL / BLOCKED criteria |
|---|---|---|
| Static/build | Approved stack's type-check, lint, and production build all exit successfully in the pinned CI environment. | Any command fails = FAIL; missing approved stack/toolchain = BLOCKED. |
| Unit/component | All applicable unit/component tests pass; no unreviewed skip; deterministic fixture tests do not use external services. | Any failed assertion = FAIL; unresolved business rule required by a case = BLOCKED. |
| API/contract | OpenAPI 3.1 validation passes; all applicable request, response, error, body-size, no-store, and rate-limit contract cases pass against the actual handler. | Any schema/status/behavior mismatch = FAIL; host-dependent rate/proxy limits without approved configuration = BLOCKED. |
| Supply-chain/secrets | Secret scan finds zero committed secrets; dependency scan has zero unresolved Critical/High findings unless a documented, time-bounded exception is approved. | Secret leak or unapproved Critical/High finding = FAIL; unavailable scan evidence = BLOCKED. |

### Browser/release gate

| Gate | PASS criteria | FAIL / BLOCKED criteria |
|---|---|---|
| E2E and scope | All applicable MVP E2E cases pass in English and Bangla, including no-results and zero availability. No Railway/payment requests, authentication, booking, reservation, ticket, or success simulation is present. | Any flow/scope violation = FAIL; unresolved required language/fixture decision = BLOCKED. |
| Accessibility | Keyboard completes every core task with visible, logical focus and no trap; every control/error/status has its required accessible name/association; zero critical/serious automated findings; contrast meets WCAG 2.2 AA ratios (4.5:1 normal text, 3:1 large text and meaningful UI); no unresolved manual A/AA blocker. | Any threshold violation = FAIL; unapproved assistive-tech/browser sample = BLOCKED. |
| Responsive | At every owner-approved viewport/browser combination, all core controls remain usable and page-level horizontal overflow is zero. | Any overflow/unusable control = FAIL; matrix/browser support unapproved = BLOCKED. |
| Privacy | Passenger canary appears zero times in URLs, cookies, persistent browser storage, API requests/responses, logs, telemetry, analytics/replay, and shared caches; in-memory clearing matches the approved lifecycle. | Any unintended disclosure or persistence = FAIL; field list or clearing policy unresolved = BLOCKED. |
| Security | All applicable MVP security tests pass, including strict server validation, 4 KiB boundary, safe errors, trusted-proxy rate limiting, safe rendering, HTTPS/headers, and log redaction. No unapproved Critical/High dependency issue or P1 security failure remains. | Any exploitable control failure or boundary breach = FAIL; host/rate/proxy/security exception authority undecided = BLOCKED. |
| Performance | For each agreed route/template, complete five cold-cache mobile Lighthouse navigation audits using pinned Lighthouse/Chrome and fixed emulation/throttling; median Performance score is ≥90. Archive every score, version, configuration, host/device, and URL. | Any route/template median <90 = FAIL; audit targets/configuration not pinned = BLOCKED. |
| Load/abuse | The owner-approved workload and numeric latency, error-rate, and resource limits are recorded before the run; all measured values meet them, traffic above the approved rate is bounded and returns `429`, and the service does not crash or leak data. | Threshold breach/crash/bypass = FAIL; no approved workload/limits = BLOCKED. Do not invent an RPS/SLA. |
| Release regression | Every approved Must requirement has passing evidence or a formally approved exception; `MVP-T28` architecture evidence is retained; no unresolved P1 defect, no blocked release gate, and no future-only capability has entered MVP. | Any missing evidence/blocker or scope violation = FAIL/BLOCKED; no release approval is implied by test completion. |

The definitive case-level IDs and unresolved planning inputs are in `TEST_CASES.md`. In particular, `MI-001`/`MI-002` block passenger-field and clearing-lifecycle assertions, `MI-009` blocks Lighthouse pass claims, `MI-010` blocks the responsive matrix, `MI-012` blocks implementation-specific test tooling, and `TMI-001`/`TMI-002` block host-rate and load-capacity pass claims.

## Future capability gates (not MVP)

### Database and concurrent inventory

If persistent booking/inventory is later approved, first confirm whole-run vs segment/quota semantics, seat assignment, hold/payment states, and MongoDB deployment topology. Test simultaneous requests against the same candidate inventory and prove at most one valid claim commits; prove a multi-seat/multi-leg operation is all-or-nothing; retry the same idempotency key and prove it does not create another hold; race expiry against confirmation; and verify expired claims are released only through explicit state transitions. TTL cleanup must never be treated as the correctness mechanism. See `../04-database/TRANSACTION_STRATEGY.md`.

### Payment and webhook

If SSLCOMMERZ is separately approved, use its sandbox and current merchant contract; do not send real transactions during testing. The reviewed public integration guide describes an IPN POST followed by a server-side Order/Transaction Validation API call but does not document a callback signature. Test notifications as untrusted input and prove that only a verified server-to-server provider result can transition state. If a signature is documented in the selected contract, add exact signature/tampering tests; do not invent signature or timestamp requirements absent from that contract.

Cover initiation success/failure, timeouts before and after provider acceptance, retries using the same local transaction identity, provider decline/failure/cancellation, missing/duplicate/out-of-order IPNs, invalid or mismatched validation results, merchant/booking/amount/currency mismatch, and verified success after hold expiry. Verify that success/failure/cancel browser returns do not determine payment state.

For refunds, test authorization and policy gates, full/partial amount bounds after those rules are approved, duplicate/ambiguous submissions, the provider's accepted/processing/failure states, and final status lookup. A request accepted by the gateway must remain pending until provider status confirms completion. Exercise reconciliation of missing notifications, unknown sessions, stale pending attempts, unmatched gateway transactions/refunds, and local/provider discrepancies. Assert idempotent state transitions and no duplicate charge/refund/inventory operation. None of these scenarios may be added as simulated MVP payment behavior.

## Reporting and release evidence

For each suite record: stable case ID, requirement/ADR trace, build/commit identifier, environment and versions, result, redacted evidence, and defect/accepted-exception reference. Report skipped tests distinctly from passed tests. Security exceptions must name the risk owner, rationale, compensating controls, expiry/retest trigger, and explicit acceptance authority. Store test artifacts without passenger values, access tokens, secrets, or raw payment data.

## Traceability

- Functional and non-functional behavior: `../02-requirements/REQUIREMENTS.md`, `USER_STORIES.md`, and `MVP_SCOPE.md`.
- API: `../05-api/API_SPECIFICATION.md` and `openapi.yaml`.
- UX states and accessibility: `../06-ui-ux/USER_FLOWS.md` and `DESIGN_SYSTEM.md`.
- Security: `../07-security/THREAT_MODEL.md` and `SECURITY_REQUIREMENTS.md`.
- Future booking correctness: `../04-database/TRANSACTION_STRATEGY.md`.
- Development order and gates: `DEVELOPMENT_ROADMAP.md`.
- Future SSLCOMMERZ flow: `../03-architecture/decisions/ADR-0015-sslcommerz-future-payment-gateway.md`.

## References

- [OWASP ASVS 5.0.0](https://github.com/OWASP/ASVS/tree/v5.0.0) — candidate security verification catalog; select applicable requirement IDs for the actual implementation.
- [OWASP Top 10:2025](https://owasp.org/Top10/2025/)
- [OWASP API Security Top 10:2023](https://owasp.org/API-Security/editions/2023/en/0x00-header/)
- [Playwright documentation](https://playwright.dev/docs/intro) — candidate browser E2E runner; tool selection remains conditional on stack approval.
- [Vitest documentation](https://vitest.dev/guide/) — candidate unit-test runner; tool selection remains conditional on stack approval.
- [Chrome Lighthouse performance scoring](https://developer.chrome.com/docs/lighthouse/performance/performance-scoring/) — score interpretation and 90+ “good” range; use the project-approved pinned run configuration.
- [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/) — testable accessibility requirements combine automated and human evaluation.
- [Next.js testing documentation](https://nextjs.org/docs/app/guides/testing) — consult after the framework decision; framework guidance is not itself a stack approval.
- [SSLCOMMERZ Integration API v4](https://developer.sslcommerz.com/doc/v4/) — sandbox, session, IPN, transaction validation, and refund operations; verify the current merchant contract before implementing test assumptions.
- [SSLCOMMERZ FAQ](https://sslcommerz.com/faq/) — merchant reporting/refund information; not a project refund policy.

