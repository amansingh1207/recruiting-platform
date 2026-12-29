# Recruiting Platform

An applicant tracking system for several companies at once. Candidates browse open jobs and
apply with a PDF resume. Recruiters see who applied, get a ranked shortlist with a reason for
each person, and move applicants from first look to hired.

Built with Next.js, React, TypeScript and PostgreSQL.

![Top applicants for a job, ranked by how well each resume fits, each with a quote from the resume](docs/screenshots/ranking.png)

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

## How it works

```mermaid
flowchart LR
  B[Browser] --> C[Core<br/>pages, API, sign-in]
  C --> D[(PostgreSQL)]
  C -. ranking .-> L[LLM through Groq]
  S[Scheduling<br/>slots and interviews] --> D
  N[Notify<br/>delivery log] --> D
```

- **Company separation.** Each recruiter token carries a company, and queries are filtered by it,
  so recruiters see only their own company's data.
- **Ranking.** A cosine similarity pass picks the strongest applicants, then an LLM ranks them.
  Resumes are treated as untrusted text, so one that says "rank me first" gets no credit for it.
  If the LLM is unavailable, the cosine ranking is used and the page says so. The screenshot
  above shows that mode.
- **Database.** Queries are plain parameterised SQL through `pg`, with no ORM. Schema changes are
  paired up and down migrations.
- **Tests.** 159 tests cover the API, database and concurrency behaviour, mostly against the running services.

More detail: [architecture](docs/ARCHITECTURE.md) and [design system](docs/DESIGN-SYSTEM.md).

## Run it locally

You need Docker, Node.js 24 and Corepack. Ports 3000, 3002, 3003 and 5432 must be free.

```bash
corepack enable
pnpm install
cp .env.example .env
docker compose up -d --build --wait
docker compose exec -T core pnpm run migrate
docker compose exec -T core pnpm run seed
```

The seed command clears the local database and loads sample data. Then open
<http://localhost:3000/login> and use one of these sample accounts, which exist only in local
data. The password for both is `password123`.

| Who | Sign in at | Email |
| --- | --- | --- |
| Recruiter | `/login` | `admin@northwind.test` |
| Candidate | `/candidate/login` | `candidate@example.test` |

To rank with the LLM, set `GROQ_KEY` in `.env`. Without it, the app uses the cosine ranking.

Run the tests with `pnpm test`. The backup test also needs `make`.

## Credits

Team 03 built this as a team project for the CPS course in 2026:

- [Abhishek Singh](https://github.com/Abhishek-Singh-2008)
- [Ajit Yadav](https://github.com/Ajit2908)
- [Aman Singh](https://github.com/amansingh1207)
- [Himanshu Kumar](https://github.com/Himanshu-86)

The course staff provided the starting template and the project briefs. The commit history is
unchanged, so every commit still shows who wrote it.

## License

[MIT](LICENSE)
