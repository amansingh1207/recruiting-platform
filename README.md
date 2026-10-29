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
