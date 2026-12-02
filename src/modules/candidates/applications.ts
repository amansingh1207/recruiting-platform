import { pool } from "@cps-template/shared";
import { listInterviewsForApplications } from "../scheduling/index";
import type { NewCandidate } from "./candidates";
import type { Note } from "./notes";

// One row of table applications, as the API returns it.
export interface Application {
  id: string;
  candidate_id: string;
  job_id: string;
  stage: string;
  created_at: Date;
  updated_at: Date;
  interviews?: unknown[];
}

// One row of GET /api/applications: the application plus its candidate's name
// and email.
export interface ApplicationListItem extends Application {
  candidate_name: string;
  candidate_email: string;
}

// One application with its candidate, its job and its notes, as
// GET /api/applications/:id returns it.
export interface ApplicationDetail extends Application {
  candidate: { id: string; name: string; email: string };
  job: { id: string; title: string };
  notes: Note[];
}

export interface ApplicationListOptions {
  stage: string | null;
  jobId: string | null;
  limit: number;
  offset: number;
  includeInterviews: boolean;
}

// A company's applications, oldest first, one page at a time, each with its
// candidate's name and email. With includeInterviews, each application carries
// its interviews. Many rows share a created_at (the seed inserts them in
// batches), so id breaks ties and paging never repeats or skips a row.
export async function listApplications(
  companyId: string | null,
  options: ApplicationListOptions,
): Promise<ApplicationListItem[]> {
  const params: unknown[] = [companyId];
  let where = "a.company_id = $1";
  if (options.stage) {
    params.push(options.stage);
    where += ` AND a.stage = $${params.length}`;
  }
  if (options.jobId) {
    params.push(options.jobId);
    where += ` AND a.job_id = $${params.length}`;
  }
  params.push(options.limit, options.offset);
  const limitIndex = params.length - 1;
  const offsetIndex = params.length;

  const result = await pool.query<ApplicationListItem>(
    `SELECT a.id, a.candidate_id, c.name AS candidate_name, c.email AS candidate_email,
            a.job_id, a.stage, a.created_at, a.updated_at
     FROM applications a
     JOIN candidates c ON c.id = a.candidate_id AND c.company_id = a.company_id
     WHERE ${where} ORDER BY a.created_at, a.id LIMIT $${limitIndex} OFFSET $${offsetIndex}`,
    params,
  );
  const applications = result.rows;

  if (options.includeInterviews) {
    // One query for the whole page instead of one per application.
    const interviews =
      applications.length > 0
        ? await listInterviewsForApplications(applications.map((a) => a.id))
        : [];
    const byApplication = new Map<string, unknown[]>();
    for (const interview of interviews) {
      const list = byApplication.get(interview.application_id) ?? [];
      list.push(interview);
      byApplication.set(interview.application_id, list);
    }
    for (const application of applications) {
      application.interviews = byApplication.get(application.id) ?? [];
    }
  }

  return applications;
}

// Why a public application was not created: the job id is unknown, or the job
// is closed. The route turns each into friendly copy.
export type ApplyToJobResult =
  | { status: "created"; application: Application }
  | { status: "not_found" }
  | { status: "closed" };

// One of the company's jobs with every application to it, for ranking. Each
// applicant carries the resume text the ranking reads.
export interface JobApplicants {
  job: { id: string; title: string; description: string | null };
  applicants: {
    application_id: string;
    candidate_id: string;
    name: string;
    stage: string;
    resume_text: string | null;
  }[];
}

// Read fresh on every call, so a new applicant is ranked at once. Returns null
// when the company has no job with that id.
export async function getJobApplicants(jobId: string, companyId: string | null): Promise<JobApplicants | null> {
  const job = await pool.query<JobApplicants["job"]>(
    "SELECT id, title, description FROM jobs WHERE id = $1 AND company_id = $2",
    [jobId, companyId],
  );
  if (!job.rows[0]) {
    return null;
  }

  const applicants = await pool.query<JobApplicants["applicants"][number]>(
    `SELECT a.id AS application_id, a.candidate_id, c.name, a.stage, c.resume_text
     FROM applications a
     JOIN candidates c ON c.id = a.candidate_id AND c.company_id = a.company_id
     WHERE a.job_id = $1 AND a.company_id = $2
     ORDER BY a.created_at, a.id`,
    [jobId, companyId],
  );
  return { job: job.rows[0], applicants: applicants.rows };
}

// The public apply form: creates the candidate and their application in the
// job's company. Only open jobs accept applications; a closed job is refused
// with "closed" instead of creating a candidate nobody can review.
export async function applyToJob(jobId: string, candidate: NewCandidate): Promise<ApplyToJobResult> {
  const job = await pool.query<{ company_id: string; status: string }>(
    "SELECT company_id, status FROM jobs WHERE id = $1",
    [jobId],
  );
  const row = job.rows[0];

  if (!row) {
    return { status: "not_found" };
  }
  if (row.status !== "open") {
    return { status: "closed" };
  }

  const created = await pool.query<{ id: string }>(
    `INSERT INTO candidates (company_id, name, email, resume_text)
     VALUES ($1, $2, $3, COALESCE($4, ''))
     RETURNING id`,
    [row.company_id, candidate.name, candidate.email, candidate.resume_text],
  );

  const application = await pool.query<Application>(
    `INSERT INTO applications (company_id, candidate_id, job_id)
     VALUES ($1, $2, $3)
     RETURNING id, candidate_id, job_id, stage, created_at, updated_at`,
    [row.company_id, created.rows[0].id, jobId],
  );
  return { status: "created", application: application.rows[0] };
}

// Returns the application with its candidate, job and notes (newest first), or
// null when the company has no application with that id.
export async function getApplicationDetail(
  id: string,
  companyId: string | null,
): Promise<ApplicationDetail | null> {
  const result = await pool.query<
    Application & { candidate_name: string; candidate_email: string; job_title: string }
  >(
    `SELECT a.id, a.candidate_id, a.job_id, a.stage, a.created_at, a.updated_at,
            c.name AS candidate_name, c.email AS candidate_email, j.title AS job_title
     FROM applications a
     JOIN candidates c ON c.id = a.candidate_id
     JOIN jobs j ON j.id = a.job_id
     WHERE a.id = $1 AND a.company_id = $2`,
    [id, companyId],
  );
  const row = result.rows[0];

  if (!row) {
    return null;
  }

  // Seeded notes share one created_at, so id breaks ties for a stable order.
  const notes = await pool.query<Note>(
    `SELECT id, application_id, author_id, body, created_at FROM notes
     WHERE application_id = $1 AND company_id = $2
     ORDER BY created_at DESC, id DESC`,
    [id, companyId],
  );

  return {
    id: row.id,
    candidate_id: row.candidate_id,
    job_id: row.job_id,
    stage: row.stage,
    created_at: row.created_at,
    updated_at: row.updated_at,
    candidate: { id: row.candidate_id, name: row.candidate_name, email: row.candidate_email },
    job: { id: row.job_id, title: row.job_title },
    notes: notes.rows,
  };
}

// Returns the updated application, or null when the company has none with that id.
export async function updateApplicationStage(
  id: string,
  companyId: string | null,
  stage: string,
): Promise<Application | null> {
  const result = await pool.query<Application>(
    `UPDATE applications SET stage = $1, updated_at = now()
     WHERE id = $2 AND company_id = $3
     RETURNING id, candidate_id, job_id, stage, created_at, updated_at`,
    [stage, id, companyId],
  );
  return result.rows[0] ?? null;
}
