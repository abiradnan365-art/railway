# Development Setup

## Status and prerequisites

This document describes a future local setup for two applications: a Next.js + TypeScript + shadcn/ui frontend and a separate TypeScript API. The current workspace contains documentation only and is not a Git repository; there is no application manifest, lockfile, environment file, or runnable script. Vercel is the selected deployment platform, but no projects exist. Do not run setup or install dependencies until implementation is explicitly authorized.

| Prerequisite | Guidance |
|---|---|
| Runtime | Select an Active or Maintenance LTS Node.js release supported by the approved Next.js frontend and chosen TypeScript API framework/runtime. Pin versions for both applications. |
| Package manager | **Open decision.** Choose single-repository workspace/lockfile strategy or separate application repositories; if a monorepo is selected, define how both Vercel project roots install compatible dependencies. |
| Source control | Git and an approved GitHub repository/remote. The current folder has no Git metadata; initializing it is outside this documentation task. |
| Editor | Any editor with TypeScript and ESLint support; editor extensions are optional conveniences, not build dependencies. |
| Browser | Use the owner-approved browser/viewport matrix once selected in Stage 8 planning inputs. |

Node.js release guidance recommends production use of Active or Maintenance LTS versions. Re-check the current release schedule when choosing the implementation version rather than pinning a version in this proposal.

## Future first-run sequence

Only after the implementation stage is authorized and a repository/toolchain is created:

1. Clone the approved repository and use the exact Node.js version recorded in the project version file.
2. Install from the committed lockfile using the approved workspace/package-manager strategy.
3. Copy `.env.example` to the framework's ignored local `.env.local` file if local configuration is needed.
4. Start the development server and run the project's documented lint, type-check, unit, integration, and E2E scripts.
5. Before submitting changes, verify the same checks that CI will enforce.

The command names and scripts are intentionally not specified as executable today because no package manifest or test toolchain exists yet.

## Environment and configuration policy

| Environment | Purpose | Data and integrations |
|---|---|---|
| Local development | Run frontend and API together and inspect their contract/integration | Fictional static fixtures only; no Atlas, Better Auth, email, payment, real passenger dataset, Railway API, or analytics |
| CI/test | Reproducible validation of both applications and their integration | Synthetic data; no production secrets/passenger data; only expected frontend-to-API requests and approved dependency sources |
| Staging | Verify compatible frontend/API release candidates on Vercel | Same product boundaries as MVP; synthetic fixtures only; separate project environments and credentials from production |
| Production | Serve the independent demonstration through two Vercel projects | Static fictional fixtures; no persistence or integrations; HTTPS and operational monitoring configured per project |

Use the same immutable build artifact when promoting between environments where the selected host supports it. Keep environment-specific server configuration outside the artifact. Because `NEXT_PUBLIC_*` values are inlined at build time, do not use them for secrets or values expected to vary after build.

### Environment variables

- No application-specific secret is required by the approved MVP. If the browser directly calls the API, a public API base URL may be needed; if a same-origin proxy is selected, configuration differs. Decide before implementation.
- Next.js loads `.env*` files from the project root, including when source code is under `src/`. Ignore local `.env*` files except a safe `.env.example`.
- `NODE_ENV` is framework/build controlled. Do not use it as an arbitrary deployment-name variable.
- `PORT` and other host-provided settings are deployment-specific; document them only after selecting the host.
- `NEXT_PUBLIC_*` is a public build-time interface, not a secret store. Add a variable there only when its value is safe to disclose to every browser user.
- Do not add Atlas connection strings/credentials, Better Auth secrets, email-provider credentials, SSLCOMMERZ keys, Railway credentials, or analytics keys to the MVP environment. Future server secrets belong only to the API project's server-side environment; frontend build variables are public.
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

- Exact Node.js/Next.js and API framework/runtime versions, package manager/workspace layout, and test-tool versions.
- Repository hosting, branch protection, CI provider, Vercel project roots/domains/regions, frontend/API origin or proxy, CORS allowlist, environment layout, and deployment/rollback mechanism.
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
