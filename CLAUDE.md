# CLAUDE.md

This file contains mandatory repository-specific instructions for Claude and other AI coding assistants. Follow them throughout every task, including exploration, implementation, validation, and reporting. Do not treat them as optional. Higher-priority system, safety, or explicit user instructions take precedence; if instructions conflict or cannot be followed, explain the conflict and ask before proceeding rather than silently ignoring a repository rule.

## How to run

- Requirements: Node.js `24.x` and pnpm `12.11.2`; use Corepack to run the version pinned in `package.json`.
- Install dependencies with `pnpm install`.
- Create local environment config by copying `.env.example` to `.env` (`Copy-Item .env.example .env` in PowerShell).
- Start the database and services with `make up`.
- Apply migrations with `make migrate`, then load deterministic seed data with `make seed`.
- Core is published on `http://localhost:3000` by default; scheduling and notify use ports `3002` and `3003`.
- Run `make down` to stop services and remove database volumes.
- Database administration must run through Docker Compose. Do not install or use a host Postgres client.

For the project overview and architecture details, see `README.md`, `docs/PROJECT-BRIEF.md`, and `docs/ARCHITECTURE.md`.

## Test command

- Run the visible integration suite with `make test` (equivalent to `pnpm test`). It requires Compose services and seeded data and writes `junit.xml` at the repository root.
- Run one test file with `pnpm exec vitest run tests/auth.test.ts`; it also requires the services and seed data.
- Run static checks with `pnpm run typecheck` and `pnpm run lint`.
- Run `make boundaries` when a change affects module boundaries.
- Prefer the narrowest relevant validation, and report the exact commands run and their results. State explicitly what was not run or verified.
- Preserve existing test names and order because the grader compares stable JUnit test node IDs.

## Directory map

- `services/core`: public API and authentication route handlers.
- `services/scheduling`: interview slot and booking endpoints.
- `services/notify`: notification and delivery endpoints.
- `packages/shared/src`: shared configuration, database pool, password hashing, JWT helpers, and other shared code.
- `db`: migration and seed runners.
- `migrations`: versioned SQL schema changes.
- `tests`: integration tests and shared test helpers.
- `docs`: project, milestone, and architecture briefs.
- `src`: shared application modules and internal HTTP helpers.

## Conventions

- Before editing, inspect the relevant source, tests, and documentation. Read `README.md` and `docs/ARCHITECTURE.md`; for milestone work, also read `docs/PROJECT-BRIEF.md` and the active milestone brief. Use those briefs as the source of truth for scope, acceptance criteria, sequence, team workflow, and exclusions.
- Follow the active milestone and project workflow. Identify the task, acceptance criteria, required order, and constraints before implementation. Keep changes within the assigned scope; report unrelated issues separately instead of expanding the change. Do not implement future-milestone work early.
- Use TypeScript, ESM, and existing Next.js App Router route-handler patterns. Follow established service boundaries and API contracts.
- Keep database access parameterized through `pg`; schema changes belong in paired timestamped migration files managed by node-pg-migrate.
- API errors use `{ "error": { "code", "message" } }`. Authenticated core API routes receive claims from the auth headers set by `services/core/proxy.ts`.
- Core imports use real `.ts` extensions; shared package imports use `.js` specifiers to match the compiled package.
- Keep changes focused. Avoid unrelated refactoring, cleanup, or new tools and abstractions unless required by the task.
- Check the working tree before changes. Preserve user edits and do not use destructive Git operations without explicit authorization.
- Never force-push (`git push --force`, `--force-with-lease`) and never rebase (`git rebase`, `git pull --rebase`, history rewrites such as `commit --amend` on pushed commits). The grader reads the GitHub history, so it must only grow. To bring `main` into a branch, merge it (`git merge origin/main` or GitHub's "Update branch").
- Add or update tests for changed behavior where appropriate. Follow the project brief's GitHub workflow: one branch and pull request per issue, with the issue linked in the pull request. For reported defects, follow the milestone brief's required reproduce-test, fix, validation, and evidence sequence.
- Keep secrets out of source control. Use environment variables and local `.env` configuration; never hardcode credentials or tokens.
- Never add an AI tag or AI attribution anywhere in this project: no `Co-Authored-By` trailer naming an AI assistant, and no "Generated with ..." or similar AI credit in commit messages, pull request titles or bodies, issues, review comments, code, code comments, or docs. This applies to every contributor and every AI tool. `.claude/settings.json` sets `"attribution": false` for everyone; do not remove it. AI trailers already in `main`'s history stay as they are, because removing them would need a history rewrite.
- Follow these instructions throughout the task. Verify repository state and relevant requirements rather than relying on assumptions. Before reporting completion, compare the result with acceptance criteria and accurately state changes, test results, remaining uncertainty, and unverified behavior.

## Do not touch

Do not change these protected contracts without explicit approval and clear project direction:

- Keep the protected Makefile target names and shipped recipes for `up`, `down`, `migrate`, `seed`, and `test`.
- Preserve the `/healthz` response contract and service ports: core `3000`, scheduling `3002`, notify `3003`.
- Preserve required seed fixtures, including both company/admin fixtures and the `password123` seeded-user password.
- Keep the deployment manifest schema and Docker Compose host-access restrictions.
- Keep the OpenTelemetry exporter passthrough in Compose and out of `.env.example`.
- Keep Postgres operations inside Compose containers; do not add host database-client requirements.

Consult `docs/ARCHITECTURE.md` for the detailed protected contracts and milestone-specific constraints.

## Known issues

- `JWT_SECRET` is required for signing and verifying tokens. `.env.example` provides a local-development-only value so a fresh local setup can log in; never use that value outside local development.
