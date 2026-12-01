## Team
- (Lead 1) Abhishek Singh (M3 lead) : https://github.com/Abhishek-Singh-2008
- (Lead 2) Ajit Yadav : https://github.com/Ajit2908
- (Lead 3) Aman Singh (M3 lead) : https://github.com/amansingh1207
- (Lead 4) Himanshu Kumar (M3 lead) : https://github.com/Himanshu-86

## Demo
- App: https://team-03-core.vercel.app
- Team pitch (3 min max): https://www.loom.com/share/d772c8b8dfbb4ba290b15220933e86ab
- Abhishek Singh (90 s max): https://www.loom.com/share/d13d8d9ca9864bd0a60f5a1bc0c2bc16
- Aman Singh (90 s max): https://www.loom.com/share/b0cb6de1960d48988132539b55e5c734
- Ajit Yadav (90 s max): https://www.loom.com/share/e96d23013d144e8bb8c50d727d41d55a
- Himanshu Kumar (90 s max): https://youtu.be/aOJ46H_BYpA

# cps-template

A multi-tenant applicant tracking system: three Node services (`svc-core`,
`svc-scheduling`, `svc-notify`) sharing one Postgres database, built with
Next.js, TypeScript, and raw `pg` (no ORM). See `docs/ARCHITECTURE.md` for
how the pieces fit together and what you may not change.

## Quickstart

```bash
pnpm install
cp .env.example .env
make up        # start Postgres + all services, block until healthy
make migrate   # apply migrations
make seed      # load deterministic seed data
make test      # run the visible test suite
```

Ports 3000, 3002, 3003 and 5432 must be free on your machine. A Postgres you
already run on 5432 stops `make up`.

`make down` stops everything and removes volumes. `make boundaries` runs the
module-boundary check. Nothing Postgres-related needs to be installed on your
host. Every database command runs through the compose `db` container.

## Feature flags

`GET /flags` (no token) returns every flag as `{ "<name>": true | false }`.
Flags live in the `feature_flags` table and are read on every request, so a
change takes effect with no redeploy. To flip one, update its row:

```bash
# locally
docker compose exec -T db psql -U postgres -d ats \
  -c "UPDATE feature_flags SET enabled = true, updated_at = now() WHERE name = 'maintenance_banner'"
```

In production, run the same `UPDATE` against the managed database (for
example in the Supabase SQL editor). Add a new flag with an `INSERT` in a new
migration.

## Where things are documented

- `docs/PROJECT-BRIEF.md` describes the app and how your team works. Start there.
- `docs/MILESTONE-1-BRIEF.md` lists the tasks for Milestone 1.
- `docs/ARCHITECTURE.md` explains how the three services and the database fit
  together, lists the HTTP endpoints, and says what you must not change.
- `CLAUDE.md` is empty. Fill it in as you learn the codebase.

## Production

Production runs at https://team-03-core.vercel.app: `/healthz` for health and
`/flags` for the feature flags.

Core runs on Vercel. After each merge to `main`, once the CI workflow passes
on that commit, `.github/workflows/deploy.yml` runs `pnpm migrate` against the
managed database and then deploys core with the Vercel CLI. The deploy job
sets `environment: production`, so each run is recorded under the repo's
Deployments on GitHub. Deploy only this way: Vercel's Git deploys are turned
off in `services/core/vercel.json`, and a deploy from the Vercel dashboard or
a laptop is not recorded.

The workflow needs these repository secrets:

- `VERCEL_TOKEN`: a Vercel access token.
- `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID`: the core project's IDs.
- `MIGRATION_DATABASE_URL`: the Supabase Session pooler string, ending in
  `?sslmode=no-verify`.

The Vercel project's root directory is `services/core`. Its production
environment holds `DATABASE_URL` (the Supabase Transaction pooler string) and
a private `JWT_SECRET`. Its https domain is `production.url` in
`deployment.yml`.
