# ADR-0012: Minimize Future Passenger Data and Defer Retention Periods

- **Status:** Proposed for project-owner approval
- **Date:** 4 December 2026
- **Decision owners:** Project owner

## Context

The MVP collects only owner-approved demonstration fields, has no database, and must avoid unnecessary passenger-data persistence. Exact MVP fields and clearing behavior remain open. Research has not verified current official Bangladesh Railway passenger-field requirements, identity verification, notification rules, or retention obligations.

## Decision

### MVP

- Persist no passenger details in a database, cookie, local/session storage, application log, analytics, or shared cache.
- Keep only the owner-approved demonstration fields in temporary browser memory; the field list and clearing lifecycle still require approval.
- Never collect payment credentials or imply that a final review is a booking.

### Possible future real booking

Use an explicit allowlist derived from an authorized current provider contract and privacy/legal review. The proposed minimum candidate is:

- **Per passenger:** passenger name only if the operator/provider requires it; passenger category only if needed for fare or eligibility.
- **Per booking:** one contact method only if required for ticket delivery or mandatory transaction notices.
- **Exclude by default:** national identity/passport number, date of birth, gender, postal address, copies of identity documents, unrelated profile data, and raw payment credentials. Add any excluded field only when an authoritative requirement is documented, the purpose cannot be met with less data, and the owner approves its handling.

Keep sensitive passenger details separate from booking/payment records where that supports narrower access and independent deletion. Retain details only for the approved operational purpose and documented legal/accounting/dispute obligations; then delete or irreversibly anonymize them. Do not invent a number of days/years. Define backup expiry and deletion behavior before production persistence.

## Rationale

- Collecting the fewest fields reduces breach impact and avoids turning historical or assumed Railway requirements into product policy.
- Separating passenger data from booking state enables tighter access and retention controls.
- Exact statutory, provider, ticket-delivery, and dispute retention requirements depend on the eventual jurisdiction and integration contract; guessing a duration would be unsafe.

## Alternatives considered

- **Persist all conceivable passenger fields for future flexibility:** rejected; unjustified collection and retention risk.
- **Require NID/passport, DOB, gender, phone, and address by default:** rejected; no current authoritative requirement was verified.
- **Keep all passenger fields embedded indefinitely in booking documents:** rejected as a default; it couples PII lifetime to financial/audit records and limits selective deletion.
- **Set a generic retention duration now:** rejected; the applicable legal and provider obligations are unknown.

## Consequences

- The future booking flow cannot be finalized until required fields and retention obligations are confirmed.
- Data deletion/anonymization, access control, encryption, audit, backup expiry, and support workflows need a privacy/security review before persistence.
- Payment references may be retained separately for approved reconciliation/accounting; raw payment secrets are never persisted.
- MongoDB TTL is not a substitute for policy-driven deletion: it is delayed cleanup and does not by itself address backups, audit requirements, or field-level erasure.

## Sources and evidence limits

- [Bangladesh Railway e-ticketing instructions](https://railway.gov.bd/pages/static-pages/691997d2933eb65569ddf747), last updated 27 March 2022; the reviewed page does not establish current passenger-field or retention requirements.
- [Official e-ticket portal](https://eticket.railway.gov.bd/en); current detailed passenger/privacy policy was not verified in the reviewed research.
- [OWASP Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) — minimize and protect session-related sensitive data; this is engineering guidance, not a Railway policy.
- No legal retention period or mandatory identity field is inferred from these sources.
