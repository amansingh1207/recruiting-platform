# CLAUDE.md

This file contains mandatory repository-specific instructions for Claude and other AI coding assistants working in this project. Follow them throughout every task, including exploration, implementation, validation, and reporting. Do not treat them as optional suggestions. Higher-priority system, safety, or explicit user instructions take precedence; if instructions conflict or cannot be followed, explain the conflict and ask before proceeding rather than silently ignoring a repository rule.

Before editing, read the project overview in `README.md`, the architectural constraints in `docs/ARCHITECTURE.md`, and—when the task is part of a course milestone—the relevant milestone brief and `docs/PROJECT-BRIEF.md`. Treat those briefs as the source of truth for task scope, sequencing, team workflow, and milestone-specific constraints.

## Project overview

This repository is a TypeScript/Next.js multi-service applicant tracking system with:

- `services/core`: public API and auth flow on port `3000`
- `services/scheduling`: internal scheduling service on port `3002`
- `services/notify`: internal notification service on port `3003`
- one shared Postgres database and a shared workspace package at `packages/shared`

The project intentionally uses raw `pg` queries and node-pg-migrate for schema changes. Keep these conventions unless the architecture docs explicitly say otherwise.

## Local setup and common workflow

- Requirements: Node.js `24.x` and pnpm `12.11.2` (use Corepack so the repo's pinned version is used).
- Install dependencies: `pnpm install`
- Create local environment config: `cp .env.example .env` (PowerShell: `Copy-Item .env.example .env`)
- Start the database and all services: `make up`
- Apply schema changes: `make migrate`
- Seed deterministic fixtures: `make seed`
- Run the visible suite: `make test`
- Stop the stack and remove database volumes: `make down`

Keep port `3000` for core, `3002` for scheduling, and `3003` for notify. Do not install a host Postgres client; database work must run through Docker Compose containers.

## Repository layout

- `services/core`: public APIs, auth routes, and proxying logic
- `services/scheduling`: interview slot and booking endpoints
- `services/notify`: delivery log and notification endpoints
- `packages/shared/src`: configuration, DB pool, hashing, JWT helpers, and shared code
- `db`: migration and seed runners
- `migrations`: versioned SQL migrations
- `tests`: integration tests and helper utilities
- `docs`: project brief, milestone brief, and architecture documentation
- `src`: shared app modules and internal HTTP wrappers
- root config files: `package.json`, `docker-compose.yml`, `Makefile`, `tsconfig*.json`, `.env.example`

## Validation commands

Use the repository scripts and local Docker workflows that already exist:

- `pnpm run lint`
- `pnpm run typecheck`
- `pnpm test` (or `make test` for the project-standard visible suite)
- `make boundaries` to run dependency-cruiser checks when a change affects module boundaries

If you are validating a single file or behavior, prefer the narrowest relevant command. Do not broaden validation unnecessarily, but do run the checks needed to confirm the changed behavior and keep regression risk low.

## Coding expectations for AI assistants

- Apply every relevant instruction in this file before and during the task. Check the actual repository state and relevant source/docs rather than relying on assumptions; do not claim a check or requirement is satisfied unless you verified it.
- Follow the active milestone brief and project workflow for milestone work. Identify the specific task/report, acceptance criteria, required order of work, and constraints before implementation; do not assume an older milestone's requirements apply to later milestones.
- Understand the relevant code and docs before changing anything. Read the specific route, helper, migration, or test involved before patching.
- Keep changes focused and scoped to the task. Avoid unrelated refactors, cleanup, or policy changes that are not required for the issue at hand.
- Follow the existing architecture and service boundaries. Do not bypass `services/core` for public API traffic or change protected runtime contracts without a clear, documented reason.
- Preserve established API contracts, database conventions, and route-handler patterns. Keep `pg` parameterization and migration-based schema changes intact.
- Do not overwrite user work or use destructive Git commands without explicit authorization. Check the working tree before making changes and keep edits surgical.
- Add or update tests for behavior you change where appropriate. Keep test names and ordering stable because the grader compares JUnit node IDs.
- Keep secrets out of source control. Use `.env` and environment variables; do not hardcode credentials or tokens.
- Report what you changed, the validation you ran, any remaining uncertainty, and any behavior that was not verified.

## Milestone workflow

- For milestone tasks, read the current milestone brief and `docs/PROJECT-BRIEF.md` before starting. Keep work within the assigned task and its acceptance criteria. If you find an unrelated issue, record or report it for a separate issue rather than expanding the change.
- Follow the project brief's GitHub workflow: one branch and pull request per issue, with the issue linked in the pull request. For reported defects, follow the brief's required reproduction-test, fix, validation, and pull request evidence sequence.
- Respect milestone-specific exclusions and dependencies. Do not implement future-milestone work early or change protected contracts simply because a change seems beneficial.
- Before reporting completion, compare the result with the relevant milestone acceptance criteria and accurately state any unmet or unverified items.

## Protected constraints and project rules

Do not change the following without explicit approval and clear project direction:

- the protected `Makefile` targets and workflow (`up`, `down`, `migrate`, `seed`, `test`, and related guardrails)
- the `/healthz` response contract and service port conventions (`3000`, `3002`, `3003`)
- test fixtures and seed data expectations that the grader depends on
- deployment and compose constraints described in `docs/ARCHITECTURE.md`
- OpenTelemetry passthrough settings in `docker-compose.yml`
- Postgres access patterns: keep all database operations inside Docker Compose containers, never through a host Postgres client

## Security and environment notes

- `JWT_SECRET` is required for signing and verifying JWTs. The repository provides a local-development-only default in `.env.example`; never reuse that value outside local development.
- Keep private config in `.env` and avoid committing secrets or environment-specific values.
- Prefer parameterized SQL and validated inputs over ad hoc database or API logic.

## Practical reminder

When in doubt, prefer the repository's existing patterns over introducing new tools, abstractions, or conventions. The safest code changes are the ones that follow the architecture, pass the relevant tests, and leave the rest of the system untouched.
