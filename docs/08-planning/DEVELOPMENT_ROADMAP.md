# Development Roadmap

## Status and scope

This is a proposed, ordered implementation roadmap for the approved MVP. It converts approved requirements into epics, modules, dependencies, milestones, effort ranges, acceptance gates, and test obligations without restating the full requirements.

**No remaining passenger MVP implementation is authorized by this roadmap.** Steps 1–3 auth and the temporary dashboard demo are implemented. On 12 December 2026, the owner separately authorized and the team implemented a non-MVP Operator train-record create/list demo with per-Operator ownership isolation (ADR-0022), then authorized dynamic station suggestions and a public catalog projection of route-matching fictional records from that collection. The catalog exception returns only station names and documented train summary fields; it does not authorize edit/delete or production train management. The passenger journey remains non-transactional and fictional. API deployment adaptation, Vercel project configuration, Atlas connectivity, production secrets, exact versions, CI service, and content/privacy decisions remain open. Estimates are planning ranges, not commitments.

## Delivery boundaries

- Deliver the passenger search-to-final-review demonstration over static fictional data for the three approved corridors, plus the owner-authorized Steps 1–3 authentication slice: signup, sign-in, sign-out, persistent sessions, protected routes, guest-only auth pages, and server-side `passenger`/`operator`/`admin` role records with `admin` enforcement.
- Preserve the no-booking, no-seat-reservation, no-payment, no-ticket, and no-Railway-integration boundaries. Steps 1–3 auth store Better Auth user/session records; the dashboard demo reads/writes roles; the separate train demo persists only fictional train records and creator/timestamps; the public catalog reads a minimal route-matched summary; journey/passenger/booking data is not persisted.
- Treat production Operator features, edit/delete, production Admin management, journey/booking persistence, transactional email, concurrency, and payment/webhooks as future epics, not hidden MVP work. The dashboard/role and limited train create/list capabilities are separately authorized non-MVP exceptions. No Redis or background-job infrastructure is in MVP.
- Use existing requirements as the source of behavioral acceptance criteria; roadmap task criteria below are completion gates, not replacements.
- Frontend and API technologies/deployment topology are approved; API framework/runtime, Vercel project configuration, package/workspace layout, CI service, and test-tool versions must be selected before the remaining work. Remaining MVP implementation requires separate owner authorization.

## Epics and modules

| Epic | Scope / module boundaries | MVP? | Entry dependencies | Primary trace |
|---|---|---|---|---|
| E0 — Readiness and decisions | Close or explicitly gate requirements, approve stack/deployment/test toolchain, fixtures and test inputs, then obtain separate implementation authorization. No code or package changes in this epic. | Required gate | Stage 8 approval; owner decisions | `MI-001`–`MI-021`, `R-TC-007` |
| E1 — Frontend foundation | Scaffold the Next.js + TypeScript + shadcn/ui frontend and CI/deployment project; implement the shared shell, demo disclosure, locale skeleton, responsive base, and security defaults. Excludes production role-management UI, journey/booking persistence, and external services; Steps 1–3 auth and the temporary dashboard demo are separate completed slices. | Yes | E0 complete and implementation authorized | `R-F-001`, `R-F-013`, `SEC-010`, `SEC-013`, `MVP-01`, `MVP-09` |
| E2 — API foundation and search | Scaffold the separate TypeScript API/Vercel project; validate fictional typed fixtures, ordered stops and dates; implement single-train matching and the documented read-only search endpoint. Excludes live data and reservation inventory. | Yes | E0 fixture/API decisions; E1 contract available | `R-F-002`–`R-F-006`, `R-F-014`, `R-F-017`, API contract |
| E3 — Passenger journey UI | Implement guest search/results/error states, class selection, only approved detail fields in memory, and non-transactional final review. Excludes seat selection, payment, ticket, and booking state. | Yes | E1 shell; E2 endpoint; applicable field/privacy decisions | `R-F-007`–`R-F-012`, UI flows, `MVP-05`–`MVP-09` |
| E4 — Quality, privacy, and performance | Execute accessibility, responsive, security/privacy, performance/load, and browser verification; fix findings and assemble evidence. | Yes | E2 and E3 feature-complete; test environment and thresholds approved | `R-NF-001`–`R-NF-010`, `SEC-001`–`SEC-017`, `MVP-10`–`MVP-14` |
| E5 — Release handoff | Verify Must-requirement evidence, limitations, operational ownership, release decision, and rollback/handoff material. | Yes | E4 gates passed; owner release review | All Must requirements and MVP security gates |
| E6 — Persistent booking and inventory | Future-only: separately design and implement MongoDB Atlas persistence, booking state, holds, seat inventory, transaction/concurrency controls. No MVP tasks or estimates. | No; future | New requirements/architecture approval; inventory, Atlas network/topology, and retention decisions; E0 for later implementation | Database docs, `SEC-023`–`SEC-024`, `SEC-038` |
| E7 — Authentication and role management | Steps 1–3 implement account signup, email/password sign-in, sign-out, persistent sessions, guest-only auth pages, protected `/account` and `/admin` routes, and server-side role checks. Temporary demos add `/dashboard`, `/dashboard/roles`, and Operator-only train create/list at `/dashboard/trains` with API-enforced owner isolation. Remaining future work: production session architecture, identity recovery/verification, audited admin-only role management, train edit/delete and operational management, transactional email, rate limiting, and production management interfaces. | No; auth and limited demos implemented | New account/role requirements; production Better Auth/session/cookie, identity method, email provider, MFA/revocation, API deployment and secret-rotation decisions; security review; separate authorization | ADR-0014, ADR-0019–ADR-0022; `SEC-018`–`SEC-022`, `SEC-031`–`SEC-035`, `SEC-039`–`SEC-040` |
| E8 — Payment and integrations | Future-only: provider/Railway adapters, payment state, SSLCOMMERZ Hosted Checkout, server-side transaction verification, IPN processing, refunds, and reconciliation. This gateway/mode is accepted as a future direction, not an integration approval. No MVP tasks or estimates. | No; future | Merchant onboarding/current API contract, callback-authentication behavior, legal/security review, approved cancellation/refund policy and reconciliation ownership, dependent E6 booking model where needed, then separate API/implementation authorization | `SEC-025`–`SEC-028`, `SEC-036`; accepted future direction in ADR-0015 |

### Completed implementation slices

| Slice | Scope | Status | Evidence |
|---|---|---|---|
| Step 1 passenger signup | Better Auth + MongoDB signup; name, email, password, confirmation; server-assigned role; navbar Sign in/Sign up; ignored `.env.local` and placeholder `.env.example`. | Implemented 6 December 2026 | ADR-0017; `R-F-018`–`R-F-022`; `SEC-027`–`SEC-028`; `MVP-15`; lint, typecheck, and build passed. The default role was changed to `user` in Step 3 and restored to `passenger` by ADR-0020. |
| Step 2 passenger sign-in | Better Auth email/password sign-in; accessible client validation; generic invalid-credential errors; redirect to `/`; link to signup; no session-aware header/sign-out, recovery, verification, or social login. | Implemented 7 December 2026 | ADR-0018; `R-F-021`; `MVP-15`; lint, typecheck, and build passed; browser validation checked; runtime sign-in was initially blocked locally because MongoDB was unavailable and was verified in the Step 3 runtime pass |
| Step 3 session auth and roles | Signup/sign-in/sign-out; persistent MongoDB sessions; guest-only `/signin` and `/signup`; protected `/account`; admin-only `/admin`; server-assigned `passenger` default; server-assigned `operator`/`admin` role records; sanitized post-login redirects; session-aware header; Mongo auth-collection initialization. | Implemented 7 December 2026; role model updated 9 December 2026 | ADR-0019, ADR-0020; `R-F-019`–`R-F-023`; `MVP-15`; lint, typecheck, and build passed; runtime checks recorded in the implementation readiness report |
| Temporary dashboard and role assignment | Public `/dashboard` preview; responsive dashboard shell; session-required, non-admin-only `/dashboard/roles`; server-validated role assignment for `passenger`/`operator`/`admin`; role totals and account list; planned modules disabled; `/admin` remains admin-only. | Implemented 11 December 2026; non-MVP temporary demo | ADR-0021; `DEC-MVP-016`; lint, typecheck, and build passed; runtime role/authorization checks recorded in the implementation readiness report |
| Operator train create/list demo | Fictional train create/list form; Better Auth Operator check in same-origin BFF; HMAC-signed scoped identity to separate API; API-derived immutable creator and owner-filtered listing. | Implemented 12 December 2026; owner-authorized non-MVP exception; API tests/typecheck/build, web lint/typecheck/build, and OpenAPI YAML parse pass | ADR-0022; `R-F-024`, `R-NF-011`, `SEC-040`, `OD-T01`–`OD-T06`; no MongoDB integration or Vercel deployment verification |

## Ordered tasks and dependencies

`Depends on` lists actual prerequisites; tasks not listed as dependencies can proceed independently once their milestone opens. M0 gates all implementation tasks. Effort is estimated in person-days as **low / likely / high** for one experienced full-stack engineer, including implementation and focused verification but excluding owner decision latency, external procurement, and extended review/rework.

| Task | Epic | Actionable task | Depends on | Effort (pd low / likely / high) | Completion evidence |
|---|---|---|---|---|---|
| PL-01 | E0 | Obtain explicit owner authorization before any remaining MVP implementation. Step 1 passenger signup was authorized on 6 December 2026 (ADR-0017); Step 2 sign-in and Step 3 session/role enforcement on 7 December 2026 (ADR-0018/0019); the three-role model on 9 December 2026 (ADR-0020); the temporary dashboard demo on 11 December 2026 (ADR-0021); and only train create/list with owner isolation on 12 December 2026 (ADR-0022). | None | 0.5 / 1 / 2 | Written authorization and scope boundary recorded; train authorization is limited to fictional create/list, not broader Operator or passenger MVP work. |
| PL-02 | E0 | Resolve or explicitly defer each Stage 2/API/UI blocker that affects the MVP: passenger fields/validation and clearing; route directions/stops; train identity; date range; zero-is-unavailable and remaining-count display; Bangla notice/naming; browser/viewport and Lighthouse config; fixture owner; station-choice catalog source and synchronization. | None | 2 / 4 / 7 | Every MVP input `MI-001`–`MI-015`, `MI-019`, and `MI-021` has an owner decision or an explicitly accepted no-invention behavior recorded in its source document. |
| PL-03 | E0 | Confirm compatible Node.js/Next.js and API runtime/framework versions; select package/workspace and repository strategy, Vercel project roots/regions/domains, API routing/CORS, CI service, and minimal test toolchain. | PL-01 | 1 / 2 / 4 | Approved runtime/deployment/tooling decisions and pinned initial tool versions; no dependency installation during planning. |
| PL-04 | E0 | Appoint a fixture curator and approve the fictional fixture set, provenance labels, corridor coverage, directions/stops, and date examples. | PL-02 | 1 / 2 / 4 | Reviewed fixture specification covers each approved direction/date case and labels every value as fictional; owner is named. |
| PL-05 | E0 | Freeze the implementation traceability set: map each Must requirement to owner-approved acceptance evidence and test case IDs; select applicable ASVS controls for MVP; review the approved multi-train/data-source extension boundary without expanding MVP scope. | PL-02, PL-03 | 1 / 2 / 3 | Every Must requirement maps to a test/evidence ID or approved exclusion; `MVP-T28` passes; no unresolved acceptance decision is silently treated as pass. |
| PL-11 | E1 | Scaffold the Next.js frontend and separate TypeScript API projects with their Vercel project roots and CI checks; add type-check, lint/build, unit/API test commands, dependency scanning, and secret scanning using the approved toolchain. | PL-01, PL-03, PL-05 | 3 / 5 / 8 | Clean frontend and API builds succeed; all configured checks execute and fail on a deliberate failing test/type/lint or secret-scan finding. |
| PL-12 | E1 | Implement the semantic application shell, independent-demo disclosure, English default, Bangla/English language switcher, and responsive global layout. | PL-11, PL-02 | 2 / 3 / 5 | Disclosure and switcher appear on every core screen; all shell strings exist in both locales; English is initial locale; shell keyboard/landmark checks pass. |
| PL-21 | E2 | Define and validate the fixture schema and typed domain representation for one-leg journeys, ordered stops, local schedule/day offset, classes, sample fares, and sample availability. | PL-04, PL-11 | 2 / 3 / 5 | All approved fixtures pass schema validation; intentionally missing/invalid required values fail; timezone, currency, demo labels, and stop order match the contract. |
| PL-22 | E2 | Implement deterministic single-train search over fixtures for origin, destination, and date, including stop order and zero/no-result behavior. | PL-21 | 2 / 3 / 5 | `MVP-T01`–`MVP-T06` pass for approved cases; reversed/unsupported requests do not create a result; no fixture value is synthesized. |
| PL-23 | E2 | Implement the single documented read-only search endpoint in the API project with strict schema validation, bounded JSON body, status/error mapping, request correlation, no-store, and demo marker. | PL-22, PL-03 | 3 / 5 / 8 | OpenAPI 3.1 validates; applicable `MVP-T07`–`MVP-T13` and `MVP-T29` pass or are explicitly blocked pending approved routing; exact documented behavior is observed. |
| PL-31 | E3 | Implement search form and results states, result summary, sample labels, unavailable classes, loading, no-results, rate-limit, and service-error recovery. Use the approved station-choice source and IDs aligned with API fixtures. | PL-12, PL-23, PL-02 | 4 / 6 / 10 | Component checks plus `MVP-T17` and `MVP-T18` result-state checks pass; error/empty states are recoverable, station IDs match API fixtures, and no external data request occurs. Full-flow E2E waits for PL-33. |
| PL-32 | E3 | Implement selection and passenger-details entry using only the field list/rules approved in PL-02; retain values in browser memory and implement the approved clear/reset lifecycle. | PL-31, PL-02 | 2 / 4 / 7 | Field-level/component checks and `MVP-T19` pass; only approved fields exist and values stay client-side. Full lifecycle/privacy case `MVP-T20` is completed after PL-33. |
| PL-33 | E3 | Implement the final review and exact English completion notice, adding only owner-approved Bangla text; ensure the state is informational and not persisted as a booking. | PL-32, PL-02 | 1 / 2 / 4 | `MVP-T15`, `MVP-T16`, `MVP-T20`, and `MVP-T21` pass; exact English and approved Bangla copy match; no booking/payment/ticket state is persisted. |
| PL-41 | E4 | Complete keyboard, screen-reader, error announcement, focus, contrast, zoom/reflow, and agreed viewport reviews; remediate findings. | PL-31, PL-32, PL-33, PL-02 | 3 / 5 / 8 | `MVP-T22`–`MVP-T24` pass; zero critical/serious automated findings, no unresolved manual A/AA blocker, and no overflow at approved viewports. |
| PL-42 | E4 | Complete MVP security/privacy verification: body/schema validation, safe rendering, request limits, proxy trust, cross-project routing/CORS, cache/headers, errors, logs, dependency/secret scans, and data-flow inspection. | PL-23, PL-32, PL-33, PL-03 | 3 / 5 / 8 | `MVP-T09`–`MVP-T14`, `MVP-T20`–`MVP-T21`, `MVP-T27`, and `MVP-T29` pass; no P1 failure, secret, unapproved integration, or passenger-data leakage. |
| PL-43 | E4 | Run baseline/load characterization for the public endpoint and five cold mobile Lighthouse audits per agreed route/template; optimize assets/rendering and rerun until gates pass. | PL-31, PL-33, PL-02, PL-03 | 3 / 5 / 9 | `MVP-T25`–`MVP-T26` pass against pinned configuration and owner-approved load thresholds; all run evidence is archived. |
| PL-51 | E5 | Execute the complete MVP regression suite on the release candidate, collect test/scan/a11y/performance evidence, and verify all Must requirements and demo disclosures. | PL-41, PL-42, PL-43 | 2 / 3 / 5 | All applicable MVP cases pass; no blocked release gate, unresolved P1 defect, or unapproved exception; evidence maps to every Must requirement. |
| PL-52 | E5 | Prepare release handoff: supported environment, known limitations, fixture provenance, monitoring/security ownership, rollback method, and open decisions. | PL-51 | 1 / 2 / 3 | Owner accepts a handoff checklist with named owners, rollback steps, limitations, fixture provenance, and explicit release decision. |

## Milestones

| Milestone | Includes | Measurable completion criteria | Required tests/evidence |
|---|---|---|---|
| M0 — Implementation-ready | PL-01–PL-05 | MVP inputs `MI-001`–`MI-015`, `MI-019`, and `MI-021` are decided or explicitly gated with an approved safe behavior; the two Vercel projects, API runtime/routing, station-catalog synchronization, toolchain, and fixture owner are recorded; each Must requirement maps to a case/evidence; `MVP-T28` passes; separate implementation authorization is recorded. Future-only `MI-016`–`MI-018` and `MI-020` may remain gated; no MVP-critical input may remain unresolved without an approved safe behavior. | Decision log and traceability review; no silent assumptions; owner-reviewed test configuration. No coding before this gate. |
| M1 — Foundation | PL-11–PL-12 | Clean frontend and API CI builds succeed; type-check/lint/build, test runner, dependency scan, and secret scan execute for both projects; every core screen has persistent demo disclosure and locale switch; English default and both shell catalogs present. | Foundation smoke/component checks; shell keyboard/landmark check; CI reports all configured checks successful. |
| M2 — Search contract | PL-21–PL-23 | 100% of approved fictional fixtures validate; all three approved corridors are represented according to decided direction/stop/date coverage; OpenAPI validates; API behavior and frontend integration match every applicable schema/status/cache/body/rate/routing rule; no unapproved external integration occurs. | Applicable `MVP-T01`–`MVP-T13` pass; `MVP-T29` passes when routing is approved; OpenAPI 3.1 validator output; blocked cases resolved before the gate is declared complete. |
| M3 — Complete guest flow | PL-31–PL-33 | English/Bangla guest path reaches final review for an available sample; zero-availability and no-result paths cannot falsely progress; exact English notice and owner-approved Bangla notice appear; no booking/payment/ticket state exists; only approved data is collected and clearing behavior is shown. | `MVP-T14`–`MVP-T21` pass; redacted browser/network/privacy evidence; no blocked field/localization decision. |
| M4 — Quality gates | PL-41–PL-43 | Every case `MVP-T22`–`MVP-T27` has PASS status under approved configuration; zero unresolved critical/serious accessibility findings or security P1 failures; contrast and responsive thresholds met; Lighthouse median ≥90 for every target; approved load/error/latency thresholds met. | `MVP-T22`–`MVP-T27` results, manual review log, five Lighthouse scores per route/template, load report, security/dependency/secret-scan evidence. Any unresolved configuration/target means BLOCKED, not complete. |
| M5 — Release candidate | PL-51–PL-52 | 100% of applicable Must requirements have passing evidence or formally approved, time-bounded exception; zero blocked gate, unresolved P1 defect, or unapproved scope addition; release owner signs the decision. | Full MVP regression, requirement-to-case trace, security/performance/accessibility reports, `MVP-T28` architecture evidence, known-limitations and rollback handoff, owner release decision. |

## Dependencies and critical path

### Dependency outline

```mermaid
flowchart LR
    PL01["PL-01 Implementation authorization"] --> PL03["PL-03 Stack/host/tools"]
    PL02["PL-02 Resolve MVP decisions"] --> PL04["PL-04 Approve fictional fixtures"]
    PL02 --> PL05["PL-05 Traceability and ASVS selection"]
    PL03 --> PL05
    PL01 --> PL11["PL-11 Scaffold and CI"]
    PL03 --> PL11
    PL05 --> PL11
    PL11 --> PL12["PL-12 Shell/localization"]
    PL02 --> PL12
    PL04 --> PL21["PL-21 Fixture/domain schema"]
    PL11 --> PL21
    PL21 --> PL22["PL-22 Search logic"]
    PL22 --> PL23["PL-23 Search API"]
    PL12 --> PL31["PL-31 Search/results UI"]
    PL23 --> PL31
    PL31 --> PL32["PL-32 Details/state"]
    PL02 --> PL32
    PL32 --> PL33["PL-33 Review/completion"]
    PL02 --> PL33
    PL31 --> PL41["PL-41 A11y/responsive"]
    PL32 --> PL41
    PL33 --> PL41
    PL02 --> PL41
    PL33 --> PL42
    PL23 --> PL42["PL-42 Security/privacy"]
    PL32 --> PL42
    PL03 --> PL42
    PL31 --> PL43
    PL33 --> PL43["PL-43 Performance/load"]
    PL02 --> PL43
    PL03 --> PL43
    PL41 --> PL51["PL-51 Release regression"]
    PL42 --> PL51
    PL43 --> PL51
    PL51 --> PL52["PL-52 Handoff"]
```

### Critical path

Based on the likely effort estimates and current dependency graph, the provisional longest dependency chain is:

**PL-01 → PL-03 → PL-05 → PL-11 → PL-21 → PL-22 → PL-23 → PL-31 → PL-32 → PL-33 → PL-41/PL-43 → PL-51 → PL-52 (about 43 person-days of critical-chain effort).**

PL-02 → PL-04 → PL-21 is a near-critical prerequisite chain (about 39 person-days end-to-end at likely estimates); late fixture decisions can therefore move the finish. PL-12 can proceed after PL-11 while E2 is underway. PL-42 runs in parallel after its prerequisites; all three E4 gates join at PL-51. These are dependency-based planning estimates, not a statistically calculated schedule: actual criticality changes with staffing, rework, and approvals. The effort range assumes work can be parallelized; a single engineer will serialize tasks and should use the whole-roadmap estimate below.

### Estimate basis and schedule range

- **Unit:** person-days (pd), one pd = one focused engineer workday. Per-task low/likely/high values include implementation and focused verification, not just coding.
- **Baseline:** one experienced full-stack engineer, approved requirements/stack, ordinary CI access, existing Stage 8 documents, and one part-time reviewer. Use the likely estimates as the planning baseline.
- **Exclusions:** owner/approver response time, hiring/procurement, legal review, production support setup, major redesign, new requirements, third-party outages, and post-release operations. Those may dominate calendar time.
- **MVP effort:** approximately **36.5 / 62 / 105 pd (low / likely / high)** across PL-01–PL-52, including the two-project foundation effort. Treat the high case as a risk range, not a commitment.
- **Single-engineer calendar:** likely 62 pd is about 12.4 five-day workweeks before contingency. Plan approximately **13–15 working weeks after decisions and implementation authorization**, including roughly 20% schedule allowance. A high-case delivery can exceed 20 working weeks. Decision/review latency is additional.
- **Confidence:** low-to-medium before MVP inputs MI-001–MI-015, MI-019, and MI-021 close and before project-root, API routing, runtime, and toolchain selections are completed. The frontend/API technology direction and two-project topology are approved; re-estimate after M0 and again after M2. Do not promise calendar dates from these values.
- **Future E6–E8:** not estimated; scope depends on new product, policy, provider, data, and security decisions, and is outside this MVP baseline.

## Deferred epics and entry conditions

- **E6 — Persistent booking and inventory:** future scope only. Entry requires owner-approved inventory semantics, seat assignment/reuse, hold/payment state machine, official/source identifier strategy, retention, Atlas topology/network access, and transaction design. There is no MVP task or estimate. `FUT-T04`–`FUT-T06` and `FUT-T14` are future verification candidates only.
- **E7 — Authentication and role management:** future scope only. Entry requires Passenger-account requirements, Better Auth placement/session/cookie policy, approved identity provider/method, transactional email provider, token/session lifetime, MFA/recovery, revocation window, privacy, and permission matrix. Preserve approved architecture (opaque secure HttpOnly cookie; server-side token/session management; conditional JWT; rotating/revocable refresh; server-side RBAC). No MVP task or estimate. `FUT-T01`–`FUT-T03` and `FUT-T13` cover future checks.
- **E8 — Payment and integrations:** future scope only. SSLCOMMERZ Hosted Checkout is the approved preferred future direction. Entry requires merchant onboarding and current API/callback-authentication contract review, server-side transaction validation, an approved booking/payment/refund state model, cancellation/refund rules, security/legal review, reconciliation ownership, and (for booking-linked payment) approved E6 persistence/inventory. No MVP task or estimate. `FUT-T07`–`FUT-T09` cover initiation/IPN/state checks and `FUT-T11`–`FUT-T12` cover refunds/reconciliation; no such behavior may be simulated in MVP.

## Open planning inputs

| Input | Current assumption / safe default | Must be resolved by | Blocks |
|---|---|---|---|
| `MI-001` Passenger fields and validation | Collect no fields beyond the owner-approved minimum; do not infer official passenger requirements. | Owner before PL-32 | PL-32; MVP-T14, T19, T20 |
| `MI-002` Clearing/retention lifecycle | Browser memory only; do not persist or transmit; exact clearing points require owner decision. | Owner before PL-32/release | PL-32; MVP-T20 |
| `MI-003` Train names/numbers | Prefer clearly synthetic identity unless owner approves real identity paired with prominent fictional-data notice. | Owner/data curator before PL-04 | PL-04; MVP-T03, T07, T15 |
| `MI-004` Direction and intermediate stops | Include only approved directional fixtures; validate destination order in fixture stops. | Owner/data curator before PL-04 | PL-04; MVP-T01, T02, T07 |
| `MI-005` Date range and overnight schedules | A result exists only for a matching fixture date; no matching fixture is not live unavailability. | Owner/data curator before PL-04 | PL-04; MVP-T02, T05, T07, T08 |
| `MI-006` Availability presentation | Follow approved zero-is-unavailable behavior and current API count/status shape unless owner changes it. | Owner before PL-04 | Fixture/UI criteria; MVP-T04, T17 |
| `MI-007` Bangla final notice | Do not publish an unreviewed translation. | Owner/localization reviewer before PL-12/PL-33 | PL-12, PL-33; MVP-T16 |
| `MI-008` Localized names and user values | English/Bangla fixture names; exact transliteration and user-entered-value handling need approval. | Owner/localization reviewer before PL-04/PL-12 | PL-04, PL-12; MVP-T06, T16 |
| `MI-009` Lighthouse configuration | Five cold mobile runs and median ≥90 per route/template; pin tools, host, and settings. | Owner/QA before PL-43 | PL-43; MVP-T25 |
| `MI-010` Browser/viewport matrix | Treat documented viewport list as proposed, not final; agree supported engines and assistive-technology sampling. | Owner/QA before PL-41 | PL-41; MVP-T22–T24 |
| `MI-011` Fixture owner/provenance | Use deterministic fictional data only and identify a named curator/reviewer. | Owner before PL-04 | PL-04; MVP-T01–T08, T13 |
| `MI-012` Stack/deployment/toolchain | Next.js + TypeScript + shadcn/ui frontend, separate TypeScript API, and two Vercel projects are approved; choose compatible versions, API runtime/framework, roots/regions/domains, package/workspace strategy, CI service, and test tools before implementation. | Owner/engineering lead before PL-11 | PL-03, PL-11; implementation tests |
| `MI-013` API framework/runtime | TypeScript API is approved; choose supported Vercel runtime, API framework/entrypoint, route organization, and Node.js version before implementation. | Owner/engineering lead before PL-11 | PL-03, PL-11, PL-23 |
| `MI-014` Repository/workspace roots | Decide one repository/workspace versus separate repositories and configure each Vercel project root/build/install strategy. | Owner/engineering lead before PL-11 | PL-03, PL-11, CI |
| `MI-015` Frontend/API origins and routing | Choose direct browser-to-API requests with exact production/preview CORS allowlists or a same-origin server-side proxy; select domains and preflight policy. | Owner/engineering lead before PL-23/PL-42 | PL-03, PL-23, PL-42; MVP-T29 |
| `MI-016` Better Auth session architecture (future) | Better Auth is selected as a future library; decide handler placement, server-side session persistence, opaque-cookie/BFF interaction, cookie domain/SameSite, CORS/CSRF, and identity-provider/method before E7. | Owner/security lead before E7 | E7; FUT-T13 |
| `MI-017` Transactional email provider (future) | Select provider and define sender domain, templates/locales, delivery/retry/idempotency, privacy, bounce handling, and operational owner before enabling verification/recovery or booking messages. | Owner/operations before E7/email capability | E7; FUT-T15 |
| `MI-018` MongoDB Atlas connection design (future) | Decide Atlas region/tier, Vercel network/IP allowlist or private connectivity, least-privilege app user, connection lifecycle, backup/restore, and data-residency obligations before E6. | Owner/operations/security before E6 | E6; FUT-T14 |
| `MI-019` shadcn/ui implementation details | Select supported component base/primitives and styling configuration; review dependency and accessibility implications before frontend scaffolding. | Owner/engineering lead before PL-11 | PL-03, PL-11, accessibility gates |
| `MI-020` SSLCOMMERZ callback contract (future) | Confirm current merchant-specific callback authentication/signature (if any), server-side transaction validation, retries/acknowledgement, and reconciliation behavior before E8. | Owner/payment provider/security before E8 | E8; FUT-T07–FUT-T12 |
| `MI-021` Station-choice source and parity | Decide how the frontend's bounded station choices are generated or maintained against the API's canonical static fixture IDs; do not add a station-list endpoint unless scope is separately approved. | Owner/engineering lead before PL-31 | PL-02, PL-21, PL-31; MVP-T29 |
| `TMI-001` API rate/proxy policy | Proposed 60 requests/minute per IP, burst 20; validate against shared NAT and trusted-proxy configuration before use. | Owner/engineering lead before PL-23/PL-42 | MVP-T12, T26 |
| `TMI-002` Load workload/limits | No RPS, p95 latency, error-rate, resource, or uptime goal is approved; define numeric limits before pass/fail. | Owner/operations before PL-43 | PL-43; MVP-T26 |
| `TMI-003` Security exception authority | Proposed bar: zero unresolved Critical/High findings and P1 security failures unless formally accepted with owner, expiry, and controls. | Owner/security lead before PL-42 | PL-42; MVP-T27 |
| Release/operations ownership | Named release approver, CI owner, incident contact, monitoring and rollback responsibility are not yet assigned. | Owner before PL-52 | PL-52 and release decision |

These are planning assumptions, not new business rules. An unresolved input is **BLOCKED** at the task/gate where it becomes necessary; it is not considered resolved by a passing unrelated test.

## References

- [Requirements](../02-requirements/REQUIREMENTS.md), [User Stories](../02-requirements/USER_STORIES.md), and [MVP Scope](../02-requirements/MVP_SCOPE.md)
- [API specification](../05-api/API_SPECIFICATION.md) and [OpenAPI contract](../05-api/openapi.yaml)
- [UI flows](../06-ui-ux/USER_FLOWS.md), [wireframes](../06-ui-ux/WIREFRAMES.md), and [design system](../06-ui-ux/DESIGN_SYSTEM.md)
- [Threat Model](../07-security/THREAT_MODEL.md) and [Security Requirements](../07-security/SECURITY_REQUIREMENTS.md)
- [OWASP ASVS 5.0.0](https://github.com/OWASP/ASVS/tree/v5.0.0)
- [Playwright](https://playwright.dev/docs/intro), [Vitest](https://vitest.dev/guide/), and [Next.js testing guidance](https://nextjs.org/docs/app/guides/testing) — candidate references only; test-tool selection remains open.

