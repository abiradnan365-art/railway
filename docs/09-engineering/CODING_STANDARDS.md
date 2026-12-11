# Coding Standards

## Status

These are implementation standards for the approved Next.js App Router + TypeScript stack. The web application now has source files, dependencies, lint, typecheck, and build commands; `api/` remains a placeholder.

## TypeScript and module boundaries

- Enable TypeScript `strict` mode. Prefer narrow domain types, discriminated unions for state, and `unknown` plus validation for untrusted input. Avoid `any`, non-null assertions, and type casts unless an adjacent explanation establishes why the invariant is safe.
- TypeScript types do not validate HTTP data at runtime. Parse and validate every request against the approved OpenAPI schema before business logic runs.
- Keep each module responsible for one feature or technical boundary. Avoid circular imports and cross-feature access to private implementation details.
- Treat the search fixture as immutable input. UI availability values are demonstration-only and must never be treated as an inventory claim.
- Keep Server Components as the default. Use Client Components only for the interactive search, locale switch, and review form state; never pass secrets or server-only modules to the client.
- Do not add database, authentication, role management, payment, ticketing, or real Railway integration code to the MVP without separate authorization. Steps 1–3 authentication and the temporary dashboard/role-assignment demo are separately authorized exceptions; the remaining MVP is not.

## Naming and file conventions

| Element | Convention | Example |
|---|---|---|
| React components and component types | PascalCase | `JourneyResultCard` |
| Variables, functions, hooks, and object properties | camelCase | `searchJourneys`, `useSearchForm` |
| TypeScript type aliases and interfaces | PascalCase; name domain concepts, not implementation details | `JourneySearchRequest` |
| Boolean values | `is`, `has`, `can`, or `should` prefix | `isUnavailable` |
| Non-framework source filenames | kebab-case; use required Next.js filenames for routes | `journey-search.ts`; `route.ts` |
| Environment variables | UPPER_SNAKE_CASE | `APP_LOG_LEVEL` only if later approved |
| Translation keys | Stable semantic keys grouped by feature | `search.submit`, `review.disclaimer` |
| Tests | `*.test.ts(x)` for unit/integration; `*.spec.ts` for E2E | `search-results.test.tsx` |

Use complete names over unexplained abbreviations. Keep UI labels, messages, and the final notice in the English/Bangla catalogs rather than inline literals. The English completion notice must preserve the approved exact wording; any Bangla equivalent requires owner review.

## Formatting and static analysis

- **Proposed formatter:** Prettier, 2-space indentation, single quotes, no semicolons, trailing commas where valid, and a 100-character print width. Put these rules in one checked-in formatter configuration after toolchain approval.
- **Proposed linter:** ESLint flat config with the Next.js `core-web-vitals` rules and TypeScript-aware rules. Run the ESLint CLI explicitly; do not assume `next build` performs linting.
- Keep formatting and linting responsibilities separate. Resolve any formatter/linter rule conflict deliberately rather than disabling broad rule sets.
- CI and local scripts should expose consistent `format:check`, `lint`, `typecheck`, `test`, and `build` commands. Their actual scripts depend on the authorized package/tool versions.
- No lint suppressions for whole files or broad rules without a narrow scope and rationale. Remove obsolete suppressions.

## UI, accessibility, and localization

- Use semantic HTML elements and native form controls where suitable. Every input has a programmatic label; errors are associated with fields and announced accessibly.
- Interactive elements must work with keyboard alone, retain visible focus, and communicate state without color alone. Verify contrast, zoom/reflow, and Bangla font rendering against the approved UI requirements.
- Use design tokens for color, spacing, typography, and focus styles. Avoid one-off hard-coded colors that bypass contrast checks.
- Keep English as the default locale and provide a complete Bangla catalog for every user-visible string before release. Do not concatenate translated fragments where word order can vary.
- Preserve user-entered names as text; render them as text, never HTML. Do not expose passenger details in URLs, error messages, logs, telemetry, or persistent browser storage.

## API and error handling

- Keep the API entrypoint thin: validate method/content type/body size/schema, call the search module, then serialize the documented response or error. Do not implement the search endpoint in a Next.js frontend Route Handler.
- Return only documented status codes and error shapes. Use the API contract's no-store behavior and demo-data marker. Do not add booking, payment, webhook, or admin endpoints.
- Map known validation/rate-limit failures to safe client errors. Unexpected failures return a generic server message and correlation ID; never expose stack traces, framework internals, fixture file paths, or secrets.
- Handle errors explicitly. Do not swallow exceptions, return success-shaped fallbacks, or silently replace malformed data with defaults.
- Validate environment configuration at process startup and fail clearly when a required value is absent or invalid; never substitute a plausible secret or service URL.

## Security, privacy, and logging

- Collect only owner-approved demonstration fields. Do not collect payment credentials or government identifiers.
- Avoid logging request/response bodies, passenger input, cookies, authorization headers, secrets, or full URLs containing user values. Prefer structured records with timestamp, severity, route name, safe error code, request ID, status, and duration.
- Generate or propagate a request correlation ID at the server boundary, subject to trusted-proxy rules. Do not treat arbitrary client headers as trusted identity.
- Keep all secrets server-side. Only explicitly approved, non-sensitive build-time values may use a `NEXT_PUBLIC_` prefix.
- Add security headers and caching behavior according to `docs/07-security/SECURITY_REQUIREMENTS.md`; verify behavior in the deployed environment rather than assuming framework defaults.
- Comments should explain non-obvious constraints or rationale, not restate the code.

## Review and change discipline

- Keep changes focused and trace them to an approved requirement, acceptance criterion, ADR, or defect.
- Add targeted tests for behavior and edge cases, not tests that merely assert implementation constants.
- Review dependency additions for maintenance, security, license, browser impact, and whether a native platform capability suffices.
- Update the relevant existing documentation and OpenAPI contract when an approved behavior changes. Do not silently change business rules in code.

## References

- [TypeScript: TSConfig `strict`](https://www.typescriptlang.org/tsconfig/#strict)
- [Next.js: ESLint](https://nextjs.org/docs/app/api-reference/config/eslint)
- [Next.js: Environment variables](https://nextjs.org/docs/app/guides/environment-variables)
- [OWASP ASVS 5.0.0](https://github.com/OWASP/ASVS/tree/v5.0.0)
- [OWASP Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)
- [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/)
