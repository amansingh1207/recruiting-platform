# Recruiting Platform

An applicant tracking system for several companies at once. Candidates browse open jobs and
apply with a PDF resume. Recruiters see who applied, get a ranked shortlist with a reason for
each person, and move applicants from first look to hired.

Built with Next.js, React, TypeScript and PostgreSQL.

![Top applicants for a job, ranked by how well each resume fits, each with a quote from the resume](docs/screenshots/ranking.png)

## Demo video

[![Sped-up preview of the demo: a candidate applies, then a recruiter finds them in the ranking](docs/demo/preview.gif)](docs/demo/recruiting-platform-demo.mp4)

[Watch the full demo](docs/demo/recruiting-platform-demo.mp4) (about 1 minute, captions, no sound), or
[open the live site](https://recruiting-platform-snowy.vercel.app/candidate/jobs).

The video was recorded on a local copy without an AI key, so it shows the backup keyword ranking.
The live site ranks with an AI model.

## What it does

**For recruiters**

- Browse jobs by status, and search candidates by name, email or resume text.
- See a job's applications on a six-stage board: applied, screening, interview, offer, hired
  and rejected.
- Open **Top applicants** to see the best matches. Each one comes with a score and a sentence
  quoted from their own resume.
- Keep notes on each application.

**For candidates**

- Browse open jobs from every company without an account.
- Apply with a PDF resume. An account fills in the name and email.

## Screenshots

| Hiring board | Open jobs |
| --- | --- |
| ![Applications for one job, grouped into six stages](docs/screenshots/board.png) | ![Open jobs page with job cards](docs/screenshots/open-jobs.png) |

| Sign in | On a phone |
| --- | --- |
| ![Recruiter sign-in page showing the hiring stages](docs/screenshots/sign-in.png) | <img src="docs/screenshots/phone-open-jobs.png" alt="Open jobs page on a phone" width="260"> |

| Apply for a job | Jobs list |
| --- | --- |
| ![Application form with a name, email and PDF resume](docs/screenshots/apply.png) | ![Recruiter's jobs list with status and headcount](docs/screenshots/jobs.png) |

| Notes on an application | Candidate search |
| --- | --- |
| ![One application with a recruiter's note](docs/screenshots/notes.png) | ![Candidates found by a word in their resume](docs/screenshots/candidate-search.png) |

All names and jobs in the screenshots are sample data.

## My contributions

I'm [Aman Singh](https://github.com/amansingh1207), one of four students on the team. These are
the main pieces I built. Each link opens the merge commit.

| Area | What I did |
| --- | --- |
| Interview booking | Stopped a slot from being overbooked when many requests arrive at once, by counting and booking inside one transaction that locks the slot row ([a97cbe4](https://github.com/amansingh1207/recruiting-platform/commit/a97cbe4)) |
| Top applicants | Built the ranking endpoint and the recruiter page that shows the top applicants with reasons, on top of my teammates' ranking logic ([9228e58](https://github.com/amansingh1207/recruiting-platform/commit/9228e58)) |
| Candidate search | Fixed an SQL injection by binding the search text as a query parameter ([8de9740](https://github.com/amansingh1207/recruiting-platform/commit/8de9740)) |
| Candidate paging | Made the order stable. Before the fix, 278 of 2,524 sample candidates never appeared and others showed up twice ([259d4a7](https://github.com/amansingh1207/recruiting-platform/commit/259d4a7)) |
| Applications API | Replaced one request per application with a single batched request when loading interviews ([e59f652](https://github.com/amansingh1207/recruiting-platform/commit/e59f652)) |
| Recruiter pages | Built the jobs list ([4f4f48a](https://github.com/amansingh1207/recruiting-platform/commit/4f4f48a)) and the candidate list with search ([c1cc657](https://github.com/amansingh1207/recruiting-platform/commit/c1cc657)) |
| Database | Added backup and restore ([673445f](https://github.com/amansingh1207/recruiting-platform/commit/673445f)), made every migration reversible ([95f5a42](https://github.com/amansingh1207/recruiting-platform/commit/95f5a42)) and set up managed Postgres ([bb00b8b](https://github.com/amansingh1207/recruiting-platform/commit/bb00b8b)) |

**After the course,** I redesigned the recruiter and candidate pages. The
[`course-final`](https://github.com/amansingh1207/recruiting-platform/tree/course-final) tag
marks the team's finished version, so everything after it is my own later work.

[All my commits](https://github.com/amansingh1207/recruiting-platform/commits/main?author=amansingh1207)

## Credits

The four team members below built this as a team project for the CPS course in 2026. The course
staff provided the starting template and the project briefs. The commit history is unchanged, so
every commit still shows who wrote it.

## Team
- [Abhishek Singh](https://github.com/Abhishek-Singh-2008)
- [Ajit Yadav](https://github.com/Ajit2908)
- [Aman Singh](https://github.com/amansingh1207)
- [Himanshu Kumar](https://github.com/Himanshu-86)

## Demo
- App: https://recruiting-platform-snowy.vercel.app
- Video: [1-minute demo](docs/demo/recruiting-platform-demo.mp4)

## How to use

Open https://recruiting-platform-snowy.vercel.app. Two demo accounts are ready:

| Who | Sign in at | Email | Password |
|---|---|---|---|
| Recruiter (Northwind Talent) | `/login` | `admin@northwind.test` | `password123` |
| Candidate | `/candidate/login` | `candidate@example.test` | `password123` |

These accounts are shared and hold sample data only, so please don't enter real personal details.

### As a candidate: apply to a job

1. Go to https://recruiting-platform-snowy.vercel.app/candidate/signup and create an account
   (or sign in at `/candidate/login` with the candidate login above).
2. Open **Browse open jobs** (`/candidate/jobs`) and pick a job, for example
   **Senior Backend Engineer** at Northwind Talent. Click **Apply**.
3. Your name and email are filled in. Attach your resume as a PDF (up to 4 MB)
   and click **Send application**. You see "Application sent".

### As a recruiter: see who to call first

1. Sign in at https://recruiting-platform-snowy.vercel.app/login with the recruiter login.
2. On **Jobs**, open **Senior Backend Engineer**. Its board shows every
   application by stage.
3. Click **Top applicants**. The applicants are ranked best first by an LLM,
   each with a match score and a reason quoted from their own resume. Use
   **Show** to pick the top 5, 10, 20 or 50.
4. When a new candidate applies, click **Refresh**: they appear in the ranking
   where their resume puts them. Click a name to open that application.

If the LLM is unavailable or over its daily limit, the page still works: it
ranks by keyword match with the job description and says so above the list.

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

Production runs at https://recruiting-platform-snowy.vercel.app: `/healthz` for health and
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
