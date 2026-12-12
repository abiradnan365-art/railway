# REST API Specification

## Status and scope

Stage 5 API contract updated to reflect the approved technology baseline: the Next.js frontend and TypeScript API are separate Vercel projects. Updated 12 December 2026: Steps 1–3 account signup, email/password sign-in, sign-out, persistent sessions, and `passenger`/`operator`/`admin` role records with server-side route enforcement are implemented by Better Auth in the web application at `/api/auth/*`; those endpoints are outside this journey API contract. The public, unauthenticated, read-only `GET /journeys/catalog` returns static fictional fixtures and a minimal public projection of route-matching fictional Operator train records from MongoDB. This owner-authorized catalog extension creates no journey/booking persistence, reservation, payment, or ticket issuance. On 12 December 2026, the owner separately authorized a narrow non-MVP Operator demo exception: create fictional train records and list only the signed-in Operator's own records. These records do not enable production schedule, fare, availability, booking, or ticket operations.

The Stage 3/4 future MongoDB booking model is not exposed as an MVP API. SSLCOMMERZ Hosted Checkout is the approved preferred future payment direction, but this does not add payment to the journey scope or authorize integration. Booking/hold/payment/refund operations and payment notifications remain outside the MVP API; merchant onboarding, business rules, callback authentication, and verification details are unresolved.

The normative machine-readable contract is [OpenAPI 3.1](openapi.yaml).

## API conventions

- **Base path:** `/api/v1`, a logical API contract path. The API deployment origin and browser routing are undecided.
- **Media type:** request and response JSON use `application/json`; errors use `application/problem+json` following RFC 9457, extended with a stable application `code`.
- **Transport:** HTTPS in deployed environments.
- **Authentication/authorization:** journey search is public and read-only. Train-management endpoints are not browser-accessible: the same-origin Next.js BFF validates the Better Auth session and Operator role, then sends a short-lived, HMAC-signed, server-only identity assertion to the API. The API derives the creator from the verified assertion subject; it never trusts an owner ID from request data.
- **Passenger data:** no passenger details, payment credentials, or booking state are accepted by or returned from this API. The approved demonstration review remains client-side.
- **Identifiers:** `POST /journeys/search` station IDs and response journey/service IDs are opaque demonstration identifiers, not official Bangladesh Railway codes or ticket numbers. The catalog query uses origin and destination display names.
- **Station choices:** the public catalog returns distinct station names found in static fixture endpoints and fictional Operator train origins/destinations. `/search` uses those values as suggestions but accepts free-form station names; catalog matching is case-insensitive. `POST /journeys/search` continues to use opaque station IDs from the static fixture catalog.
- **Demo labeling:** every successful response identifies its dataset as `DEMONSTRATION`; the UI remains responsible for showing the approved disclosure text and clearly labeling fare/availability values.
- **Timezone:** `Asia/Dhaka`. Request travel dates are calendar dates in this timezone; returned schedule times are local wall-clock values in the same timezone.
- **Currency:** sample fares use `BDT` and the display symbol `৳`. Values remain fictional demonstration data, not current fares.
- **Localized names:** train, station, and class display names include both `en` and `bn` values; the client chooses the active language without another search request.
- **Zero availability:** include matching trains even when all classes have zero sample seats, mark the journey `UNAVAILABLE`, and mark each zero-count class `UNAVAILABLE`; clients must not allow selection of an unavailable class.
- **Persistence:** only the explicitly authorized fictional train demo records are stored in MongoDB. `GET /journeys/catalog` reads matching records but returns only their public summary fields; it also includes matching static fixtures. `POST /journeys/search` continues to use static fixtures. No journey, booking, passenger, payment, or ticket data is stored.
- **Caching:** search and train-list responses return `Cache-Control: no-store`. They are request-specific and must not be shared-cached.
- **Versioning:** breaking contract changes require a new versioned base path. Additive response changes remain subject to client compatibility review.

### Separate-project deployment boundary

The API is deployed from a separate Vercel project. `/api/v1` is the logical contract base path; it does not select a production hostname or establish that browser calls are same-origin. Before implementation, choose either direct browser-to-API requests with an exact environment-specific CORS allowlist, or a same-origin server-side proxy. Define production and preview origins separately. Do not use wildcard credentialed CORS. No auth cookie is used by the MVP.

## Endpoint inventory

| Method and path | Purpose | MVP |
|---|---|---|
| `GET /api/v1/journeys/catalog` | Return station suggestions from the static and MongoDB catalogs, and optionally matching static fixtures and public summaries of fictional Operator records by case-insensitive origin/destination. Journey date is not applied. | Static catalog included; MongoDB source is an owner-authorized non-MVP extension |
| `POST /api/v1/journeys/search` | Search static fixtures by origin, destination, and travel date. | Included |
| `GET /api/v1/trains` | List fictional train records created by the authenticated Operator. Internal BFF-to-API only. | Owner-authorized non-MVP exception |
| `POST /api/v1/trains` | Create a fictional train record; creator is taken from the authenticated Operator identity. Internal BFF-to-API only. | Owner-authorized non-MVP exception |

No separate station-list endpoint is defined; station suggestions are part of the read-only journey catalog. No endpoint is defined for account management, booking, seat holds, payment initiation, payment callbacks/IPN/webhooks, ticket issuance, cancellation, refunds, administrative data editing, or live Railway integration. Train update, individual-read, and delete operations remain future work and must use the same creator scope. The TypeScript API currently uses the existing Express/MongoDB scaffold; deployment/runtime adaptation and API public origin remain undecided.

## `GET /api/v1/journeys/catalog`

Returns distinct station names in every response, combining static fixture endpoints with the origins and destinations in MongoDB's fictional `trains` collection. With no query parameters, `trains` is empty and `totalCount` is `0`; this mode loads suggestions before a route is entered. To search, provide both non-empty `origin` and `destination` parameters. Matching is exact apart from letter case, and surrounding query whitespace is trimmed. The API combines matching static fixtures with fictional MongoDB train records, using a case-insensitive database collation for stored records. The selected journey date is intentionally not sent or applied. Unsupported or duplicate query parameters, only one route parameter, and blank route values return `400`; this endpoint does not infer a date or route direction.

The endpoint is public and read-only. `stations` contains trimmed, case-insensitively unique origin/destination names only. Each returned train is restricted to `id`, `name`, `number`, `origin`, and `destination`; creator identity and stored schedule, operating-day, status, fare, class, availability, and intermediate-stop fields are not exposed by this catalog. The `/search` page can select one displayed summary in page state only; it does not send or persist the selection. MongoDB records remain fictional Operator demo data, not official or live railway information. The response uses `Cache-Control: no-store` and contains `dataMode: "DEMONSTRATION"`, `totalCount`, `trains`, and `stations`; `totalCount` must equal the number of records in `trains`. No passenger or payment data is accepted or returned.

## `POST /api/v1/journeys/search`

### Request

```json
{
  "originStationId": "demo-dhaka-id",
  "destinationStationId": "demo-chattogram-id",
  "travelDate": "2026-12-20"
}
```

All fields are required. Station IDs refer only to the fixture catalog. They are opaque internal demo identifiers and must not be inferred from station names or presented as official codes. `travelDate` is an ISO 8601 calendar date interpreted in `Asia/Dhaka`.

The API rejects unknown properties to avoid accidentally accepting passenger details or future booking fields. Origin and destination must differ. The request contains no passenger count, class selection, name, contact information, or payment data.

### Successful response

`200 OK` returns all matching single-train fixture results. A valid search with no matching fixture returns `200 OK` with an empty `results` array; it is not an API error and does not imply live unavailability.

```json
{
  "dataMode": "DEMONSTRATION",
  "timeZone": "Asia/Dhaka",
  "travelDate": "2026-12-20",
  "results": [
    {
      "journeyId": "demo-journey-id",
      "train": {
        "displayName": {
          "en": "Demo Express",
          "bn": "ডেমো এক্সপ্রেস"
        },
        "displayNumber": "DEMO-01"
      },
      "availabilityStatus": "AVAILABLE",
      "origin": {
        "stationId": "demo-origin-id",
        "displayName": {
          "en": "Dhaka",
          "bn": "ঢাকা"
        }
      },
      "destination": {
        "stationId": "demo-destination-id",
        "displayName": {
          "en": "Chattogram",
          "bn": "চট্টগ্রাম"
        }
      },
      "departure": {
        "localTime": "08:00",
        "dayOffset": 0
      },
      "arrival": {
        "localTime": "14:30",
        "dayOffset": 0
      },
      "durationMinutes": 390,
      "classes": [
        {
          "classCode": "DEMO-CLASS",
          "displayName": {
            "en": "Sample class",
            "bn": "নমুনা শ্রেণি"
          },
          "sampleFare": {
            "amount": "500.00",
            "currencyCode": "BDT",
            "currencySymbol": "৳"
          },
          "sampleAvailability": {
            "status": "AVAILABLE",
            "sampleSeats": 42
          }
        }
      ]
    }
  ]
}
```

Values above are schema examples only and are not approved sample schedules, train identities, classes, fares, or availability. Currency is fixed to BDT by the owner; fare amounts remain fictional. `sampleAvailability` is a static fixture value, not calculated from a database or reservation inventory. Include a class with zero sample seats as `UNAVAILABLE`. Set a journey's `availabilityStatus` to `AVAILABLE` if at least one class has a positive sample count, otherwise `UNAVAILABLE`; clients must disable selection for zero-count classes and must not treat a sample count as reservable inventory.

`localTime` is a scheduled wall-clock time in `HH:mm` form in `Asia/Dhaka`. Departure `dayOffset` is always zero because `travelDate` is the local departure date; arrival `dayOffset` indicates the number of calendar days after that date and supports overnight arrival. English and Bangla names are both required fixture fields. Display names remain fictional/sample content and are not official identifiers.

## Operator train demo endpoints

These endpoints implement only the separately authorized demonstration capability. They do not change journey-search fixtures and do not represent operational train management.

### Trust boundary and owner scope

The browser calls same-origin `/api/trains` on the Next.js application. The BFF checks the Better Auth session and the current server-side `operator` role, then signs an assertion with the server-only `INTERNAL_API_SECRET`. It calls the separate API using `RAILWAY_API_URL`; the assertion has issuer `railway-web`, audience `railway-api`, an Operator subject, a method-specific train scope, a 30-second lifetime, and a unique request identifier. The API verifies its HMAC signature, expiration, audience, role, and scope before accessing MongoDB. The browser never receives this assertion or the shared secret.

`createdBy` is persisted from the verified assertion subject. Client bodies containing `createdBy`, `operatorId`, or any other unknown property are rejected. The list query always filters by `createdBy`; no API request parameter can select another owner. The creator identifier is retained in MongoDB but is not returned in train responses. Any future read-by-ID, update, and delete operation must query and mutate with both the record ID and the authenticated `createdBy`.

The BFF rejects cross-origin state-changing requests, bounds the request body to 20 KiB, and uses no-store responses. The API accepts only the internal BFF assertion on train routes; it does not enable credentialed browser CORS. These server-only settings are configured independently in the web and API environments. Production deployment must use HTTPS and a strong secret shared only by the two server workloads.

### `POST /api/v1/trains`

Creates one fictional demo train owned by the authenticated Operator. The JSON object contains exactly:

| Field | Type | Constraints |
|---|---|---|
| `name`, `number`, `origin`, `destination` | string | Maximum 160, 80, 160, and 160 characters respectively. Empty strings are accepted; required-field/business validation has not been approved. |
| `intermediateStops`, `coachClasses`, `sampleFares`, `sampleAvailability` | string | Each is free text, maximum 4,000 characters; values are fictional/demo content only. |
| `operatingDays` | array of strings | Unique members from Monday through Sunday; zero to seven entries. |
| `departureTime`, `arrivalTime` | string | Empty or 24-hour `HH:mm`. |
| `status` | enum or null | `active`, `cancelled`, `temporarily-unavailable`, or `null`. |

Unknown fields are rejected. The server assigns the immutable MongoDB `createdBy`, `createdAt`, and `updatedAt` values. No train-number uniqueness, route policy, fare format, or required-field business rule is assumed. The API returns `201` with the created record excluding `createdBy`.

### `GET /api/v1/trains`

Returns the signed-in Operator's records only, newest first. The database query is always `{ createdBy: authenticatedSubject }`; there is no owner filter parameter. The response is `200` with `{ "data": [...] }`, including an empty array when the Operator has no records. Responses use `Cache-Control: no-store`. This initial endpoint has no pagination contract.

### Train endpoint errors

Responses use `application/problem+json` with a stable `code`. A missing/invalid identity assertion returns `401`; an assertion with the wrong scope returns `401`; missing Operator authorization is blocked by the BFF with `401` or `403`; malformed JSON returns `400`; oversized JSON returns `413`; unsupported media type returns `415`; schema/unknown-property errors return `422`; unavailable identity configuration returns `503`; and unexpected internal failures return a generic `500`. Do not include raw train values, authorization headers, secrets, database errors, or stack traces in error bodies or logs.

### Validation and errors

Errors use a Problem Details object with a stable `code` and optional field-level error list. Do not include raw request bodies, passenger data, stack traces, fixture internals, or secrets in error responses or logs. Validate `Content-Type`, JSON syntax, body size (maximum 4 KiB), optional `X-Request-ID` syntax, required fields, ISO calendar-date validity, station IDs, and origin/destination inequality before fixture lookup.

| Status | When returned |
|---|---|
| `200` | Search completed, including an empty results array. |
| `400` | Malformed JSON, invalid request framing, or malformed `X-Request-ID`. |
| `413` | Request body exceeds 4 KiB. |
| `415` | Unsupported content type; only JSON is accepted. |
| `422` | Missing/invalid field, invalid calendar date, identical origin/destination, or station ID not present in the demo catalog. A valid but unsupported route/date with known stations returns `200` and no results. |
| `429` | Edge/API rate limit exceeded; include `Retry-After` when available. |
| `500` | Unexpected internal error; response contains only a generic message and trace identifier. |
| `503` | Application temporarily unavailable or fixture catalog cannot be loaded safely. |

`401 Unauthorized` and `403 Forbidden` are not expected for the public MVP endpoint. If auth is introduced later, it requires a new requirements and API review.

### Pagination

The MVP fixture set is intentionally bounded, so the endpoint returns the complete matching list and has no pagination parameters or cursor. Add cursor pagination only if real data volumes and stable sort semantics justify it. Do not add a page/limit contract that implies a live production timetable.

### Idempotency and retries

Search is read-only and has no side effects; it requires no `Idempotency-Key`. Retrying the same request against the same fixture version returns the same result set. A client may supply a syntactically restricted `X-Request-ID` for correlation, but it is not an idempotency key and must contain no personal data. The server may generate the ID when absent.

Any later command that creates a hold, booking, payment intent, or refund must use a separately approved design, a scoped idempotency key, unique local constraints, and replay-safe state transitions. For future SSLCOMMERZ use, generate and persist a unique merchant transaction/refund identity before calling the provider; do not assume the provider makes duplicate initiation/refund requests idempotent. No such command is part of this API.

### Rate limiting

Because search is unauthenticated, apply an edge/API token bucket per source IP, with a global overload guard. Proposed initial limit: **60 requests per minute per IP, burst up to 20**. Treat these as application-abuse controls, not railway purchase limits; verify/tune them under load testing and account for shared NAT/mobile carrier networks before deployment. Return `429` with `Retry-After` seconds. Derive the client IP from the hosting ingress or a correctly configured trusted proxy; never trust a client-supplied `X-Forwarded-For` value directly.

## Authentication and authorization

No authentication or authorization applies to the journey-search API. Search reads public fictional fixtures, and passenger/review state remains in the browser. Do not issue session cookies or add roles for this endpoint. Steps 1–3 account signup, email/password sign-in, sign-out, sessions, and server-side role checks are hosted separately by Better Auth at `/api/auth/*` in the web application; their MongoDB session storage and cookie/CORS/CSRF policy are documented in ADR-0017, ADR-0018, ADR-0019, and ADR-0020 and remain an implementation slice, not a final API topology. Operator authorization and administrative fixture editing require separate approved requirements and API design.

## Payment webhook verification

There is **no payment notification/IPN endpoint in the MVP or this OpenAPI document**. Adding one would violate the current no-payment scope. SSLCOMMERZ Hosted Checkout is the approved preferred future direction only; the requirements below are design notes, not an endpoint contract or implementation approval.

If real payment is approved in a later stage, define a provider-specific contract and API changes in a new approval cycle before adding any path. The current SSLCOMMERZ integration guide documents an IPN HTTP POST followed by a server-side Order/Transaction Validation API call. The reviewed public guide does not document an IPN HMAC/raw-body signature scheme; do not invent one. Obtain current merchant-specific documentation and confirm callback authentication before integration. Future verification requirements:

- Treat the IPN body and all browser return parameters as untrusted notifications. Use the provider's server-side transaction-validation API to establish authoritative status; verify the selected contract's signature mechanism if one is documented, but never assume one.
- Match the verified merchant/store, `tran_id`, internal booking/payment attempt, exact amount and currency (`BDT` for this product), provider transaction references, and expected state before applying a transition.
- Persist a unique local payment attempt and merchant transaction identity before session initiation. Use a scoped local idempotency key. A timeout is ambiguous: query/reconcile the existing transaction before retrying; do not create a replacement attempt blindly.
- Since a stable IPN event identifier is not established by the public guide, deduplicate using verified transaction/reference and conditional state transitions. If the current contract provides a stable event ID, persist it under a unique constraint too.
- Do not trust browser redirects as payment confirmation. Process verified events with a short database transaction; payment network calls must not run inside that transaction.
- A late success after an expired/released hold must enter reconciliation; it must not automatically reclaim or confirm inventory.
- Redact credentials, any signatures if specified, payment data, passenger values, and raw callback bodies from logs. IP allowlisting may supplement the provider's documented validation mechanism but is not a substitute.
- Acknowledge the notification according to the provider contract only after durable receipt/queueing for idempotent processing; retry and acknowledgement behavior must be confirmed before integration.
- For any separately approved refund flow, create a unique merchant refund identity and local record, distinguish refund request acceptance/processing from final settlement, and verify final status via the provider refund-query operation. Refund eligibility, partial-refund rules, and authorization remain owner decisions.
- Reconcile pending/unknown transactions and refunds against provider validation/query results and merchant reporting records. Mismatches never become success through fallback; keep them pending/reconciliation-required for authorized resolution.

## Traceability to approved requirements

| Requirement | API/design treatment |
|---|---|
| `R-F-002` to `R-F-004` | Search input and fixture-only single-train matching. |
| `R-F-005` to `R-F-006` | Result shape includes train, endpoints, times, duration, sample classes/fares/availability, and demo mode. |
| `R-F-007` to `R-F-010` | Passenger fields and final review remain client-side; no booking/payment/ticket endpoint. |
| `R-F-011` to `R-F-012` | API accepts no passenger or payment details and persists nothing. |
| `R-F-015` | Opaque journey/service identifiers and versioned API path leave future extension possible without promising multi-train MVP results. |
| `R-F-017` | No-result search is `200` with `results: []`. |
| `R-NF-005` and `R-NF-008` | Fixture-only response, no external Railway/payment request, explicit demonstration marker. |
| `R-TC-004` | No segment inventory, hold, booking, payment, cancellation, or refund rule is implemented by this API. |

## Open decisions before implementation

1. Approved fictional train names/numbers, station display names in both languages, and intermediate-stop content (`MI-003`, `MI-004`, `MI-008`).
2. Supported travel-date range and fixture-version policy (`MI-004`, `MI-005`); timezone is approved as `Asia/Dhaka`.
3. Sample class vocabulary and exact fare values; currency is approved as BDT/৳. Zero-availability behavior is approved as unavailable.
4. Validate the proposed 60/minute per-IP, burst-20 limit against hosting, load tests, and shared-NAT usage.
5. SSLCOMMERZ Hosted Checkout is the approved preferred future payment direction, but merchant onboarding, current API version, callback authentication/signature behavior, server-side validation/retry guarantees, refund semantics, settlement/risk terms, and reconciliation ownership remain unresolved. Any future booking, payment, passenger data, notification endpoint, or transaction endpoint requires separate approval; it is not an API omission to fill by assumption.
6. Select the backend API framework/runtime, production/preview API origins, and direct-CORS versus same-origin-proxy routing before implementation. Better Auth, Atlas, email, and payment remain outside the current MVP.

## References

- [OpenAPI Specification 3.1.0](https://spec.openapis.org/oas/v3.1.0.html)
- [RFC 9457: Problem Details for HTTP APIs](https://www.rfc-editor.org/rfc/rfc9457.html)
- [Next.js Route Handlers](https://nextjs.org/docs/app/getting-started/route-handlers)
- [Vercel Node.js Functions](https://vercel.com/docs/functions/runtimes/node-js) — TypeScript API runtime options; framework/runtime not selected.
- [Vercel CORS guidance](https://vercel.com/kb/guide/how-to-enable-cors) — direct cross-origin calls require deliberate response headers; a server-side proxy is an alternative.
- [Vercel Services](https://vercel.com/docs/services) — reference for Vercel multi-service deployment; this project uses the owner-selected separate-project topology.
- [Better Auth session management](https://better-auth.com/docs/concepts/session-management) — Steps 1–3 auth session behavior is hosted by Better Auth in the web app; no auth contract is included in this journey API.
- [SSLCOMMERZ Integration API v4](https://developer.sslcommerz.com/doc/v4/) — session initiation, IPN, transaction validation, and refund operations; confirm current merchant-specific contract details before implementation.
- [SSLCOMMERZ FAQ](https://sslcommerz.com/faq/) — merchant reporting/refund information; not a project cancellation or refund policy.
