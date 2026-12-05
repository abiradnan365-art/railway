# ADR-0005: No Railway or Payment Integration in MVP

- **Status:** Accepted
- **Date:** 4 December 2026
- **Decision owners:** Project owner

The project owner reaffirmed the no-payment MVP boundary on 4 December 2026. SSLCOMMERZ Hosted Checkout is the approved preferred future payment direction documented in ADR-0015; the integration remains unapproved.

## Context

The project is independent, assumes no access to official Bangladesh Railway APIs, and the approved MVP uses fictional sample schedules, fares, and availability. It ends at review and must not process or simulate payment success.

## Decision

Make **no external calls** to Bangladesh Railway, Rail Sheba, payment providers, identity providers, email/SMS, or live data services from the MVP. Use static fictional fixtures only. Do not add a fake payment provider or generate a ticket/booking.

Future Railway-data or payment connections require explicit approval, provider/source agreements, requirements, security review, data contracts, and separate ADRs.

The project owner approved SSLCOMMERZ Hosted Checkout as the preferred future payment direction. That decision is recorded in [ADR-0015](ADR-0015-sslcommerz-future-payment-gateway.md); it does not change this MVP boundary, approve merchant onboarding, or authorize any payment endpoint or integration.

## Rationale

- Directly enforces the approved no-real-data/no-transaction product boundary.
- Prevents a demonstration result from being mistaken for live availability or a confirmed reservation.
- Avoids dependence on undocumented, unauthorized, or unavailable services.

## Alternatives considered

- **Scrape or call public Railway pages:** rejected; no supported API or permission is assumed, and freshness is uncertain.
- **Mock payment-success state:** rejected by the approved requirement.
- **Provider integration in MVP:** rejected; no operational need or provider is approved.

## Consequences

- Results are deterministic and clearly fictional.
- No integration credentials, webhook handlers, payment callbacks, reconciliation, or external-service availability risks exist in MVP.
- Future adapters may be designed only after an authorized interface is known; this ADR does not promise integration feasibility.
- Future payment design must use current provider documentation and contract terms; the SSLCOMMERZ preference remains subject to that validation and separate approval.
