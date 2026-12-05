# CI/CD and Deployment

## Status and assumptions

The owner approved two separate Vercel projects: one Next.js frontend and one TypeScript API. GitHub Actions remains only a candidate CI provider; the repository and CI provider are not selected. The project currently has no Git repository, workflow, application build, or Vercel project configured. No workflow or deployment has been created.

## Branch and change strategy

- Use a protected `main` branch as the releasable line. Work on short-lived branches named `feature/<topic>`, `fix/<topic>`, `docs/<topic>`, or `chore/<topic>`.
- Require pull requests for `main`, successful required checks, and at least one independent review where team size permits. Do not use long-lived `develop`, `staging`, or `production` branches; environments represent deployment stages.
- Prefer small pull requests with a clear requirement/ADR reference and test evidence. Squash-merge with a Conventional Commit-style title if that matches the selected repository policy.
- Suggested commit types: `feat`, `fix`, `docs`, `test`, `refactor`, `perf`, `build`, and `chore`. Release tags may use `vMAJOR.MINOR.PATCH` if the owner adopts versioned releases.
- Do not force-push protected branches. Repository branch rules and reviewer counts must be configured by the repository owner.

## Continuous integration gates

Run pull-request checks for both applications and repeat required checks on updates to `main`. The baseline pipeline should:

1. Check out the exact commit and configure the pinned Node.js version.
2. Install the exact lockfile with the chosen package manager (`npm ci` if npm is selected).
3. Validate formatting, lint, and TypeScript types independently for the frontend and API.
4. Run unit/integration tests for both applications, verify their API contract compatibility, and validate the OpenAPI 3.1 document.
5. Run E2E and accessibility checks with deterministic fictional data.
6. Produce a production build and run dependency and secret scanning.
7. Publish concise test/scan artifacts without passenger data, environment secrets, or unredacted logs.

Every required check must fail the workflow on a non-zero result. Do not treat a skipped or unavailable check as passing. PR workflows must not receive production credentials, including for fork-originated changes.

No MongoDB Atlas service, booking/payment provider, identity provider, email provider, or railway API is needed or permitted for MVP CI. The expected frontend-to-API integration is tested against local/staging fixtures; block other outbound network access where practical, while allowing only package and action sources approved by the project.

## GitHub Actions security baseline (if selected)

- Set `GITHUB_TOKEN` permissions to read-only by default and grant only the narrow permission required by a specific job.
- Pin third-party actions to verified full commit SHAs or an owner-approved equivalent immutable reference; review action source and upgrades.
- Do not interpolate untrusted pull-request fields directly into shell scripts. Pass values as environment variables and validate them.
- Do not expose secrets to pull-request code. Use protected environments and required reviewers for deployment credentials where available.
- Prefer OIDC federation with short-lived cloud credentials over stored long-lived deployment keys when supported by the selected provider.
- Protect workflow changes with code review. Keep CI logs free of source secrets and user-provided passenger values.

## Deployment stages

| Stage | Trigger (proposed) | Required controls |
|---|---|---|
| Pull request | Open/update PR | Build/test frontend and API; Vercel preview deployments may be generated for both projects once configured; no integration/production secrets |
| Staging | Successful merge to protected `main` | Deploy compatible frontend and API releases to isolated staging projects/environments; verify API origin/routing, search contract, and disclosure using fictional fixtures |
| Production | Explicit release approval after staging evidence | Promote/deploy both projects from the reviewed commit using a documented compatibility/release sequence; verify each project's health and end-to-end guest search |

Vercel is the selected deployment platform and separate-project topology. Project roots, production/preview domains, regions, API framework/runtime, frontend/API origin or proxy route, deployment protection, runtime limits, monitoring, and availability target remain open. Do not assume the API framework or runtime is compatible with a future database/auth workload until that capability is separately planned.

## Release, rollback, and incident handling

- Record the source commit, build identifier, test evidence, and release approver for each project's production deployment.
- Keep known-good frontend and API deployments available for rollback. Because the MVP has no database, rollback does not require data recovery; verify frontend/API contract compatibility during rollback.
- After deploy, verify HTTPS, API origin/routing and CORS/proxy policy, the search contract, demo disclosure, bilingual shell, and absence of unapproved external requests. If a release gate fails, roll back both projects to a compatible pair and record the failure.
- Define alerting, incident ownership, retention, and log access only after a monitoring provider and operational owners are approved. Do not add analytics or user-session replay to the MVP by default.
- For credential exposure, revoke/rotate the credential, limit affected access, inspect audit logs, and document remediation. Never rely on deleting a workflow run as the only response.

## Quality gates

CI is **PASS** only when all required checks run against the intended commit and succeed. It is **FAIL** if a required check reports a defect. It is **BLOCKED** if a required tool, threshold, permission, or environment is missing or unresolved. This aligns with the Stage 8 testing strategy; a skipped check is never a pass.

At release, the owner must review the Stage 8 MVP regression evidence, privacy/security gates, agreed Lighthouse and load thresholds, accessibility findings, known limitations, and rollback readiness. No deployment approval implies permission to add a future-scope feature.

## References

- [GitHub Flow](https://docs.github.com/en/get-started/using-github/github-flow)
- [GitHub Actions: Building and testing Node.js](https://docs.github.com/en/actions/tutorials/build-and-test-code/nodejs)
- [GitHub Actions: Deployments and environments](https://docs.github.com/en/actions/reference/deployments-and-environments)
- [GitHub Actions: Secure use reference](https://docs.github.com/en/actions/reference/security/secure-use)
- [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/)
- [Next.js: Self-hosting](https://nextjs.org/docs/app/guides/self-hosting)
- [Vercel Projects and Services](https://vercel.com/docs/services) — Vercel services share a deployment; this baseline uses two projects.
- [Vercel project settings](https://vercel.com/docs/project-configuration/project-settings)
- [Vercel environment variables](https://vercel.com/docs/environment-variables)
- [Vercel CORS guidance](https://vercel.com/kb/guide/how-to-enable-cors)
