# Development Setup

## Status and prerequisites

The repository now contains the documentation, a Next.js + TypeScript + shadcn/ui frontend in `web/`, and a separate TypeScript/Express API in `api/`. Steps 1–3 authentication, the temporary dashboard demo, and the owner-authorized non-MVP train create/list demo are implemented. The API requires MongoDB configuration at runtime; no live database or Vercel deployment is verified by these instructions. Frontend and API remain independent deployables.

| Prerequisite | Guidance |
|---|---|
| Runtime | Use an Active or Maintenance LTS Node.js release compatible with the installed Next.js and Express/TypeScript toolchains; record/pin the version before deployment. |
| Package manager | `npm` is currently used in `web/` and `api/`; each application has its own package manifest. Confirm lockfile and deployment-root policy before CI/Vercel setup. |
| Source control | Git is initialized for this repository; `web/` is a separate Git repository. Preserve the existing repository boundary. |
| Editor | Any editor with TypeScript and ESLint support; editor extensions are optional conveniences, not build dependencies. |
| Browser | Use the owner-approved browser/viewport matrix once selected in Stage 8 planning inputs. |

Node.js release guidance recommends production use of Active or Maintenance LTS versions. Re-check the current release schedule when choosing the implementation version rather than pinning a version in this proposal.

## Future first-run sequence

Run each application from its own directory after installing dependencies from its own lockfile:

1. `cd web; npm ci`, configure ignored `web/.env.local` from `.env.example`, then run `npm run dev`. Web checks: `npm run lint`, `npm run typecheck`, and `npm run build`.
2. `cd api; npm ci`, configure the API environment from `.env.example`, then run `npm run dev`. API checks: `npm test`, `npm run typecheck`, and `npm run build`.
3. Configure `RAILWAY_API_URL` in the web environment to the API origin, and configure `MONGODB_URI` plus the same `INTERNAL_API_SECRET` in both server environments. Use only a local or isolated test database for development.

The repo has no live MongoDB integration test or verified Vercel deployment. Do not describe those as validated by the unit/build checks.

## Environment and configuration policy

| Environment | Purpose | Data and integrations |
|---|---|---|
| Local development | Run frontend and API together; auth and authorized train-demo paths use MongoDB | Synthetic accounts and fictional train data only; use a local/isolated MongoDB database; no Railway, email, or payment integration |
| CI/test | Reproducible validation of both applications and their integration | Synthetic data; no production secrets/passenger data; only expected frontend-to-API requests and approved dependency sources |
| Staging | Verify compatible frontend/API release candidates on two Vercel projects | Isolated test data and separate project credentials; no Railway, email, or payment integration |
| Production | Serve the independent demonstration through two Vercel projects, if separately configured and approved | Fictional data only; auth and limited train-demo persistence use MongoDB; HTTPS and operational monitoring configured per project |

Use the same immutable build artifact when promoting between environments where the selected host supports it. Keep environment-specific server configuration outside the artifact. Because `NEXT_PUBLIC_*` values are inlined at build time, do not use them for secrets or values expected to vary after build.

### Environment variables

- The authorized train demo requires server-side `MONGODB_URI`, optional `MONGODB_DB` (default `railwayDB`), `API_PORT` (local API default 5000), `RAILWAY_API_URL` in the web project, and the same high-entropy `INTERNAL_API_SECRET` in both projects. The web application also requires its Better Auth secret and database URI. These values must not be exposed with `NEXT_PUBLIC_*`.
- Next.js loads `.env*` files from the project root, including when source code is under `src/`. Ignore local `.env*` files except a safe `.env.example`.
- `NODE_ENV` is framework/build controlled. Do not use it as an arbitrary deployment-name variable.
- `PORT` and other host-provided settings are deployment-specific; document them only after selecting the host.
- `NEXT_PUBLIC_*` is a public build-time interface, not a secret store. Add a variable there only when its value is safe to disclose to every browser user.
- Keep `MONGODB_URI`, `BETTER_AUTH_SECRET`, and `INTERNAL_API_SECRET` server-side and out of source, browser bundles, and logs. API and web environment values must be isolated by deployment environment. Email-provider, SSLCOMMERZ, and Railway credentials remain out of scope.
- When a future required setting is approved, document its purpose, owner, required/optional status, and exposure boundary in `.env.example` without putting a real value there. Validate required server settings at startup.

### Secrets

- Local secrets, if any become necessary, belong only in an ignored local secret store or `.env.local`; never commit them, paste them into issues, or print them in logs.
- CI secrets are not expected for pull-request validation. If deployment requires credentials, scope them to a protected environment and use short-lived OIDC federation instead of long-lived cloud keys when supported.
- Separate staging and production credentials. Restrict access to the smallest required set of maintainers and rotate credentials after suspected exposure.
- If a secret is exposed, revoke/rotate it first, then remove the exposure and inspect affected logs/artifacts; repository history cleanup alone does not revoke a credential.

## Local quality workflow

The eventual project scripts should cover:

- formatting verification and ESLint;
- TypeScript type checking;
- unit and integration test suites;
- E2E checks for guest search, zero availability, bilingual display, final review, and privacy-clearing behavior;
- production build and OpenAPI contract validation.

Use deterministic fixtures and a fixed timezone (`Asia/Dhaka`) in date-sensitive tests. Tests must not depend on live railway, payment, identity, email/SMS, or analytics services.

## Operational assumptions to resolve before implementation

- Exact Node.js/Next.js and API framework/runtime versions, lockfile policy, Vercel project roots/domains/regions, frontend/API origin, deployment/rollback mechanism, and API hosting adapter.
- API and web MongoDB Atlas connection method, credentials and network access, production `INTERNAL_API_SECRET` provisioning/rotation, and API origin allowlist.
- Better Auth session architecture, MongoDB Atlas network/region/credential setup, transactional email provider, and SSLCOMMERZ callback verification remain future-scope decisions.
- Browser support matrix and Lighthouse configuration.
- Whether a production monitoring service is permitted; if so, its data collection and retention must satisfy the approved privacy requirements.

## References

- [Next.js: Environment variables](https://nextjs.org/docs/app/guides/environment-variables)
- [Node.js release schedule](https://nodejs.org/en/about/previous-releases)
- [npm `ci`](https://docs.npmjs.com/cli/v11/commands/npm-ci)
- [Next.js: Self-hosting](https://nextjs.org/docs/app/guides/self-hosting)
- [Vercel Node.js Functions](https://vercel.com/docs/functions/runtimes/node-js)
- [Vercel environment variables](https://vercel.com/docs/environment-variables)
- [Vercel CORS guidance](https://vercel.com/kb/guide/how-to-enable-cors)
- [Better Auth session management](https://better-auth.com/docs/concepts/session-management)
- [MongoDB Atlas cluster security](https://www.mongodb.com/docs/atlas/setup-cluster-security/)
