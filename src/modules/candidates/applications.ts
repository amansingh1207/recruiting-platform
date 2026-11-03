import { pool } from "@cps-template/shared";
import { listInterviewsForApplications } from "../scheduling/index";
import type { NewCandidate } from "./candidates";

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

export interface ApplicationListOptions {
  stage: string | null;
  limit: number;
  offset: number;
  includeInterviews: boolean;
}

// A company's applications, oldest first, one page at a time. With
// includeInterviews, each application carries its interviews.
export async function listApplications(
  companyId: string | null,
  options: ApplicationListOptions,
): Promise<Application[]> {
  const params: unknown[] = [companyId];
  let where = "company_id = $1";
  if (options.stage) {
    params.push(options.stage);
    where += ` AND stage = $${params.length}`;
  }
  params.push(options.limit, options.offset);
  const limitIndex = params.length - 1;
  const offsetIndex = params.length;

  const result = await pool.query<Application>(
    `SELECT id, candidate_id, job_id, stage, created_at, updated_at FROM applications
     WHERE ${where} ORDER BY created_at LIMIT $${limitIndex} OFFSET $${offsetIndex}`,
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

// The public apply form: creates the candidate and their application in the
// job's company. Returns null when there is no job with that id.
export async function applyToJob(jobId: string, candidate: NewCandidate): Promise<Application | null> {
  const job = await pool.query<{ id: string; company_id: string }>(
    "SELECT id, company_id FROM jobs WHERE id = $1",
    [jobId],
  );
  const companyId = job.rows[0]?.company_id;

  if (!companyId) {
    return null;
  }

  const created = await pool.query<{ id: string }>(
    `INSERT INTO candidates (company_id, name, email, resume_text)
     VALUES ($1, $2, $3, COALESCE($4, ''))
     RETURNING id`,
    [companyId, candidate.name, candidate.email, candidate.resume_text],
  );

  const application = await pool.query<Application>(
    `INSERT INTO applications (company_id, candidate_id, job_id)
     VALUES ($1, $2, $3)
     RETURNING id, candidate_id, job_id, stage, created_at, updated_at`,
    [companyId, created.rows[0].id, jobId],
  );
  return application.rows[0];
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
