## Team
- (Lead 1) Abhishek Singh : https://github.com/Abhishek-Singh-2008
- (Lead 2) Ajit Yadav : https://github.com/Ajit2908
- (Lead 3) Aman Singh : https://github.com/amansingh1207
- (Lead 4) Himanshu Kumar : https://github.com/Himanshu-86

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

## Where things are documented

- `docs/PROJECT-BRIEF.md` describes the app and how your team works. Start there.
- `docs/MILESTONE-1-BRIEF.md` lists the tasks for Milestone 1.
- `docs/ARCHITECTURE.md` explains how the three services and the database fit
  together, lists the HTTP endpoints, and says what you must not change.
- `CLAUDE.md` is empty. Fill it in as you learn the codebase.

## Production

Every push to `main` runs `.github/workflows/deploy.yml`: the CI checks, then
`pnpm migrate` against the managed database, then `railway up --ci --service
core`. The deploy job sets `environment: production`, so each run is recorded
under the repo's Deployments on GitHub. Deploy only this way; a deploy from
the Railway dashboard or a laptop is not recorded.

The workflow needs, in the repo's `production` environment or repository
secrets:

- `RAILWAY_TOKEN`: a Railway project token.
- `MIGRATION_DATABASE_URL`: the Supabase Session pooler string, ending in
  `?sslmode=no-verify`.

The Railway `core` service itself holds `DATABASE_URL` (the Transaction pooler
string) and a private `JWT_SECRET`. Its start command is
`pnpm --dir services/core dev`, its healthcheck path is `/healthz`, and its
public domain on port 3000 is `production.url` in `deployment.yml`.
