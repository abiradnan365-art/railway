# ADR-0010: Bounded Holds and Separate Booking/Payment Lifecycles

- **Status:** Proposed for project-owner approval
- **Date:** 4 December 2026
- **Decision owners:** Project owner

## Context

No booking or payment exists in the approved MVP. A future service that owns inventory must coordinate temporary seat claims with an external payment provider without holding a database transaction open over the network. SSLCOMMERZ Hosted Checkout is the approved preferred future direction in ADR-0015, but merchant onboarding, API version/contract, payment deadlines, official Railway payment rules, cancellation rules, and refund policy remain unverified.

## Decision

For a future transactional release, recommend:

- Create a bounded hold and all seat claims atomically in MongoDB.
- Proposed initial hold duration: **10 minutes from successful hold commit**, with no extension on request retries. This is a product default proposal, not an official Railway deadline; it must be confirmed against the selected provider before implementation.
- Keep booking and payment-attempt statuses separate.
- Prefer SSLCOMMERZ hosted checkout if its current merchant contract and security requirements are accepted. Initiate sessions from the server with a server-computed amount and environment-specific credentials; never collect payment credentials in the application.
- Call payment services outside database transactions. Persist a unique merchant transaction ID and local idempotency key before initiation; do not assume the provider makes retries idempotent.
- Treat browser return URLs and incoming IPNs as untrusted notifications. Use SSLCOMMERZ's server-side Order/Transaction Validation API and compare the verified transaction, merchant, booking reference, amount, and currency against local state before any transition.
- The public SSLCOMMERZ guide reviewed documents IPN POST followed by transaction validation, but does not document an IPN signature scheme. Confirm callback authentication in the current merchant contract; do not invent a signature format or rely on IP allowlisting alone.
- Confirm only after verified payment success while the hold is still valid. If payment success arrives after expiry/release, do not reclaim or confirm inventory automatically; place the payment in reconciliation and resolve/refund according to an approved provider policy.
- Release claims through an explicit conditional transaction. TTL deletion is not the business mechanism for expiry.
- Treat verified failure/cancellation as separate payment outcomes. Cancellation/refund eligibility, partial-refund rules, approval authority, and deadlines remain unapproved business policy.
- For any separately authorized refund, persist a unique merchant refund identity; treat a refund API acceptance/processing response as pending and verify the terminal status using the provider's refund-query operation.

## Proposed state model

```mermaid
stateDiagram-v2
    state "Booking" as Booking {
        [*] --> Held: inventory claim commits
        Held --> PaymentPending: provider intent created
        Held --> Expired: hold deadline wins
        PaymentPending --> Confirmed: verified success before expiry
        PaymentPending --> PaymentFailed: definitive failure
        PaymentPending --> Cancelled: verified cancellation
        PaymentPending --> Expired: expiry wins before success
        PaymentPending --> ReconciliationRequired: late/ambiguous success
        Expired --> ReconciliationRequired: late verified payment success
        PaymentFailed --> ReconciliationRequired: out-of-order success event
        PaymentFailed --> [*]
        Expired --> [*]
        Confirmed --> [*]
        ReconciliationRequired --> [*]
    }

    state "Payment attempt" as Payment {
        [*] --> Created
        Created --> Pending: valid provider session response
        Created --> Failed: definitive session rejection
        Created --> ReconciliationRequired: timeout or unknown submission result
        Pending --> Succeeded
        Pending --> Failed
        Pending --> Cancelled
        Pending --> ReconciliationRequired
        Succeeded --> RefundPending: only if refund approved
        RefundPending --> Refunded
        RefundPending --> RefundFailed
        RefundPending --> ReconciliationRequired
        Failed --> [*]
        Refunded --> [*]
        RefundFailed --> [*]
        ReconciliationRequired --> [*]
    }
```

The diagram is a proposed baseline, not a complete provider contract. A failed payment attempt may release the hold only under the separately approved hold policy; a retry may require a new hold. Cancellation, partial cancellation, chargeback, and refund eligibility/amount rules are not decided here. Payment and refund API details are further documented in ADR-0015, whose gateway/checkout direction is approved but whose integration remains future-only.

## Concurrency and expiry rules

1. An availability response is advisory. A hold command rechecks and claims inventory under a unique occupancy index.
2. Hold creation writes the booking/hold and every seat claim in one short transaction. Any duplicate claim aborts the entire transaction and returns a conflict/no-availability outcome.
3. Hold `expiresAt` is derived from the approved duration and committed hold timestamp. Repeated client requests with the same idempotency key return the same hold and do not extend it.
4. Expiration and payment-success processing use conditional state transitions. Exactly one transaction may win the `PAYMENT_PENDING` race.
5. The winning expiry transaction changes the booking state and releases all its claims atomically. If a later success event arrives, it is recorded and reconciled; inventory is not silently reacquired.
6. A claim stays conservatively blocking until its hold is transitioned and the claim is released. TTL is allowed only as delayed cleanup for eligible transient data, never as the mechanism that makes a seat sellable.
7. Retry transient MongoDB transaction errors within a bounded policy. A unique-key collision is inventory contention, not a transient success case.

## Alternatives considered

- **Long/unbounded hold until payment completes:** rejected; can strand inventory and create denial of availability.
- **TTL-only expiry:** rejected; TTL deletion is asynchronous and does not atomically update booking/payment state or release every claim.
- **Database transaction around payment HTTP call:** rejected; external latency/failure makes a long transaction unsafe and cannot provide distributed atomicity.
- **Confirm on client redirect:** rejected; confirmation must rely on verified provider outcome, not a browser return.
- **Auto-confirm after late payment:** rejected; a released seat may have been reassigned. Require reconciliation and provider-defined compensation.

## Consequences

- The 10-minute value, failed-attempt release, and late-success handling require explicit product/provider approval.
- Provider IPNs must be treated as untrusted until the server-side transaction-validation result is checked against the local attempt. Use idempotent local transitions; apply cryptographic callback-signature checks only if the selected provider API documents the exact scheme.
- Payment state and booking state may temporarily diverge; reconciliation is a required operational capability.
- The MVP remains unaffected: it has no hold, provider call, confirmation, or payment-success state.

## References

- [MongoDB transactions](https://www.mongodb.com/docs/manual/core/transactions/)
- [MongoDB transaction production considerations](https://www.mongodb.com/docs/manual/core/transactions-production-consideration/)
- [MongoDB TTL indexes](https://www.mongodb.com/docs/manual/core/index-ttl/) — expiration deletion can be delayed; not a precise hold-release mechanism.
- [OWASP Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) — do not expose sensitive session state through logs/caches.
- [SSLCOMMERZ Integration API v4](https://developer.sslcommerz.com/doc/v4/) — provider session, IPN, validation, and refund operations; verify the current merchant contract before use.
- [SSLCOMMERZ FAQ](https://sslcommerz.com/faq/) — merchant reporting and refund information; not a project cancellation/refund policy.
