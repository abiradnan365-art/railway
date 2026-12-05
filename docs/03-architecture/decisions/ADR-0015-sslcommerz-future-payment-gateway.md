# ADR-0015: SSLCOMMERZ as Preferred Future Payment Gateway

- **Status:** Accepted as the preferred future gateway/checkout direction; detailed integration remains unresolved
- **Date:** 4 December 2026
- **Decision owners:** Project owner

## Context

The approved MVP is guest-only, database-free, and ends at an informational review. It has no booking, hold, payment, ticket, or gateway integration. The project owner selected SSLCOMMERZ Hosted Checkout as the preferred future payment direction. This does not approve merchant onboarding, payment requirements, legal terms, new application APIs, or implementation.

Future payment must be tied to a separately approved booking/hold lifecycle. The booking state and payment-attempt state are distinct. Amount, currency, expiry, cancellation eligibility, refund entitlement, passenger fields, and settlement obligations must be verified and approved before live transactions.

## Decision

1. Use **SSLCOMMERZ Hosted Checkout** as the preferred gateway and integration mode for future evaluation and implementation. This is not a signed merchant agreement or implementation approval.
2. Keep the user on SSLCOMMERZ's hosted payment page rather than collecting card or wallet credentials in the application. Initiate the provider session from the server with server-held credentials and an amount calculated from the authoritative server-side booking/quote. The browser receives only the redirect/session material required by the provider flow.
3. Use server-to-server transaction validation as the payment authority. Treat browser return navigation and the contents of an IPN/callback as untrusted notifications, not proof of payment.
4. Persist the local payment attempt before the outbound provider call. Use a unique merchant-generated `tran_id` and a local idempotency key. A timeout with an unknown provider outcome remains pending/reconciliation-required; do not retry with a new transaction identity or show success until the existing attempt is reconciled.
5. Keep notification processing, provider status queries, and refunds idempotent with unique local records and conditional state transitions. Never perform payment/refund network calls inside a database transaction.
6. Never store card number, CVV, PIN, OTP, or other payment credentials. Hosted checkout reduces direct handling but does not by itself establish the merchant's PCI scope or compliance status.
7. Keep this gateway and all related flows outside the MVP. Do not add application routes/endpoints, webhook listeners, payment UI, payment simulation, or provider credentials before separate API, security, business, and implementation approvals.

## Future initiation and verification flow

1. An approved booking service creates a booking/hold and derives the exact payable amount in BDT from its server-owned state. A client-supplied amount is never authoritative.
2. The server creates a payment intent/attempt and commits its local `tran_id`, booking reference, expected amount/currency, idempotency key, and initial state before contacting SSLCOMMERZ.
3. The server calls SSLCOMMERZ's documented session-initiation API using environment-specific credentials and a fixed sandbox or production base URL. Validate the response schema and bind the returned session/redirect data to the existing attempt.
4. Redirect the passenger to the SSLCOMMERZ-hosted payment page. Do not collect or proxy payment credentials through the application's forms.
5. SSLCOMMERZ may send an IPN to the configured server listener and separately redirect the passenger to a success, failure, or cancellation return. Both are notification/navigation paths only. The server retrieves/validates the transaction with the provider's Order/Transaction Validation API.
6. Accept a payment transition only when the server-side validation result matches the stored `tran_id`, merchant/store identity, exact BDT amount, currency, provider transaction references, and a valid state transition. Store the provider response as a minimal allowlisted record; do not trust unvalidated IPN fields.
7. Only a verified successful payment can move the payment attempt to `Succeeded`. The booking may be confirmed only if its hold is still valid and the approved booking transition succeeds atomically. A verified late success after expiry/release enters reconciliation; it must not reclaim inventory.
8. The passenger-facing return page reads the application's current server-side payment/booking state. A browser redirect alone never displays “paid”, “ticketed”, or “confirmed”.

The public SSLCOMMERZ Integration API guide documents a server-to-server IPN POST followed by a call to its Transaction Validation API. The guide reviewed does not document an HMAC/raw-body signature scheme for IPN. Before integration, obtain the current merchant-specific callback-authentication contract. Do not invent a signature format or treat source-IP allowlisting as sufficient authentication. If SSLCOMMERZ documents an IPN signature for the selected API version, verify it over the provider-defined bytes in addition to server-side transaction validation.

## Outcomes and state transitions

Keep booking, payment, and refund state separate. This table is an engineering state model, not an official Railway cancellation/refund policy.

| Provider/business outcome | Local handling |
|---|---|
| Session request accepted | Record provider session reference; payment remains pending until verified transaction status is available. |
| Payment success | Require server-side validation and exact local amount/currency/reference match. Transition once to `Succeeded`; confirm only a still-valid booking hold. |
| Definitive provider failure | After server-side verification, transition the attempt to `Failed`. Release the hold only under the separately approved hold policy. |
| Passenger cancellation | Treat the return and callback as signals only. Verify provider status; transition to `Cancelled` only for an authoritative cancellation outcome. A pending/ambiguous state stays pending and is reconciled. |
| Provider timeout, missing IPN, unknown status, or mismatch | Keep the attempt non-successful and non-final (`Pending` or `ReconciliationRequired`). Query the provider and investigate; do not create a replacement attempt blindly. |
| Late verified success after hold expiry | Record the success and reconcile/compensate under an approved policy. Do not automatically restore inventory or confirm the booking. |
| Refund requested | Require a separately approved cancellation/refund decision and authorization. Create a unique local refund record and merchant `refund_trans_id`; enforce that cumulative refunds cannot exceed the verified captured amount. |
| Refund API reports accepted/processing | Keep refund state `Pending`/`Processing`; this is not proof that funds have reached the customer. Query the provider using its returned refund reference and reconcile to a verified terminal status. |
| Refund failure or unknown result | Preserve the original payment as `Succeeded`, keep refund separate, and reconcile before retrying. Reuse the same refund identity for safe retries; do not issue a second refund with a new identity until the first is resolved. |

Cancellation rights, full versus partial refunds, fees, deadlines, eligibility, and who may authorize a refund remain open business decisions. Provider documentation describes technical operations, not the project's customer policy.

## Idempotency, transaction records, and reconciliation

- **Payment intent/attempt:** persist an internal ID, booking/hold ID, merchant `tran_id`, idempotency key, expected amount as an exact decimal/minor-unit value, `BDT`, status, creation/expiry times, and safe provider references. Enforce uniqueness on `(provider, tran_id)` and the relevant idempotency-key scope.
- **IPN/validation receipt:** retain only allowlisted identifiers, validation result/status, timestamps, and processing outcome. Since the reviewed SSLCOMMERZ guide does not establish a stable event ID, deduplicate on the verified merchant transaction/reference and conditional state transition; repeated IPNs must not repeat side effects. Keep callback receipts distinct if needed for diagnosis.
- **Refund record:** store an internal refund ID, original payment/booking reference, unique `refund_trans_id`, requested amount/currency, approved reason category/actor, provider `refund_ref_id`, status, and timestamps. Enforce uniqueness for the merchant refund identity and provider refund reference when available.
- **Reconciliation record:** record the comparison time, local and verified provider references/status/amount/currency, discrepancy category, resolution state, and authorized resolver. Do not store raw card data or unbounded raw IPN/request/response bodies.
- **Atomicity:** persist local intent/receipt and state transitions in short database transactions. Make provider HTTP calls outside those transactions. Use a durable inbox/outbox or equivalent retry-safe mechanism if required by the selected architecture.
- **Scheduled/manual reconciliation:** find attempts stuck in pending/unknown states, missing notifications, unmatched provider transactions, amount/currency/reference mismatches, duplicate notifications, and refund requests without verified terminal results. Compare local records with SSLCOMMERZ validation/refund-query results and the merchant reporting panel. Escalate discrepancies; never silently “fix” them by marking a payment successful.
- **Retention:** store only data needed for booking, accounting, dispute, and reconciliation purposes under an approved retention schedule. No raw payment credentials are retained. Data residency, audit retention, backup expiry, and legal/accounting retention are unresolved.

These are conceptual future records only. No MongoDB collections or payment schema are created by this ADR.

## Security and failure handling

- Keep store credentials in a managed server-side secret store; separate sandbox and production credentials and endpoints, restrict access/egress, rotate/revoke credentials, and never expose them to the browser or logs.
- Use TLS and the provider's currently supported API version and transport requirements. The public integration guide specifies TLS 1.2 or newer; revalidate the current requirement and host support before integration.
- Use fixed provider URLs, bounded timeouts/body sizes, strict response validation, and safe error mapping. Do not let user input choose a provider destination.
- Verify provider-reported status, merchant identity, `tran_id`, booking reference, exact amount, and currency against the local attempt before any state change. Treat risk flags as a separately approved risk policy; do not silently ignore them.
- Enforce CSRF protections and authorization on future payment/refund commands. Never accept client-controlled amounts, status, merchant references, refund amounts, or privileged refund decisions.
- Log correlation IDs, internal attempt/refund IDs, safe status, and outcome only. Exclude credentials, signatures if any, payment data, full callback bodies, and passenger details.
- Apply bounded retry/backoff only to safe reads or idempotent requests. For an ambiguous session/refund submission, query/reconcile by the existing merchant ID/reference before any new operation.
- On provider outage, keep status pending, present a safe non-success message, preserve the attempt for reconciliation, and avoid repeated charges. No success-shaped fallback is allowed.

## Alternatives considered

- **No gateway for the MVP:** required by approved scope; accepted.
- **SSLCOMMERZ Easy Checkout/client-side collection:** not preferred for the initial future design because a hosted page reduces the application's direct handling of payment credentials. Re-evaluate only with a documented security/PCI assessment and current provider contract.
- **Another payment gateway:** remains a valid future alternative if merchant onboarding, coverage, service levels, fees, technical controls, legal terms, or support make SSLCOMMERZ unsuitable. The preference is not exclusivity.
- **Trust success/failure return URLs:** rejected; browser navigation can be forged, skipped, replayed, or lost.
- **Trust IPN fields without validation:** rejected; IPN is an untrusted trigger until independently validated server-to-server.
- **Assume HMAC signature on IPN:** rejected until the selected SSLCOMMERZ API version/merchant contract documents the exact signature mechanism.
- **Mark refund complete when the refund request is accepted:** rejected; initiation/processing and final refund status are separate.

## Consequences and unresolved decisions

- A real booking lifecycle, database transaction strategy, API contract, privacy requirements, and operator/refund authorization are prerequisites.
- Verify merchant onboarding, supported payment modes/currency, transaction limits/fees, settlement, risk handling, callback authentication/retry behavior, API version, and refund/query semantics with current SSLCOMMERZ merchant documentation and agreement.
- Select the required customer fields only after provider requirements are verified and reconcile them with the project's data-minimization decision.
- Confirm if an IPN signature or source IP allowlist is available; confirm validation API availability for all relevant statuses, duplicate notifications, cancellation, and ambiguous outcomes.
- Approve cancellation/refund rules, partial-refund policy, limits, authorization, turnaround communication, chargebacks, and reconciliation ownership.
- Decide final idempotency-key scope, retry limits, pending/expiry policy, audit retention, and operational service levels.
- The gateway and hosted-checkout direction are accepted future technology choices. No payment, payment test mode, additional API endpoint, database, dependency, or MVP scope change follows from this ADR.

## References

- [SSLCOMMERZ Integration API v4](https://developer.sslcommerz.com/doc/v4/) — session initiation, hosted payment, IPN, transaction validation, and refund APIs. The page identifies its overview as version 4.00 and shows a 2019 update; verify the current merchant-specific contract before implementation.
- [SSLCOMMERZ FAQ](https://sslcommerz.com/faq/) — merchant reporting panel, refund request/partial-refund guidance, and indicative bank/MFS refund timing; not a project refund policy or service-level commitment.
- [MongoDB transactions](https://www.mongodb.com/docs/manual/core/transactions/) — future short transaction boundaries; no database selected for MVP.
- [OWASP Webhook Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Webhook_Security_Cheat_Sheet.html) — general callback trust, replay, and idempotency guidance.
- [OWASP Secrets Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html) — server-side secret storage and lifecycle.
