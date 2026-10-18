# Frontend brief

You build the frontend for the hiring app. By the end, a recruiter can do their daily work in a browser, with no curl or Postman.

Read `docs/PROJECT-BRIEF.md` again before you start. Its working rules apply here too.

No machine grades this, and it is not part of any milestone's mark. It is worth 5% of the course. You show it from your deployed system in a 10-minute presentation, and a person grades it by hand.

## Task 1: feature, the recruiter's frontend

The repo has no frontend: no page, no component and no route for one. Build it against the API listed under "HTTP surface" in `docs/ARCHITECTURE.md`. You choose the structure, for example server-rendered pages or a single-page app, and one route or twelve. We grade the app, not your file layout.

A recruiter can:

1. Sign in.
2. See the jobs their company has open.
3. See and search their company's candidates.
4. See the applications for a job grouped by stage: applied, screening, interview, offer, hired and rejected.
5. Move an application to a different stage.
6. Open one application, read its notes and add a new note.

That is the minimum. Two teams can build all six flows and still differ a lot in how good the app is to use, which is why a person grades it.

In the presentation you show each flow live and explain the choices you made, including what you traded away. Expect questions about what you would change with more time.

The public apply flow is optional. `POST /public/apply` already exists, and a page for it gives you a second kind of user to demonstrate. It earns nothing on its own if the six flows above are weak.

## What we're not asking for yet

This brief grades no API work and no automated tests. If a flow needs an endpoint the API lacks, add it in its own pull request like any other change.
