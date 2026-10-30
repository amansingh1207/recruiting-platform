import { NextResponse } from "next/server";
import { pool } from "@cps-template/shared";
import { schedulingGet } from "../../../../../src/lib/internal-http";

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 200;

interface ApplicationRow {
  id: string;
  candidate_id: string;
  job_id: string;
  stage: string;
  created_at: string;
  updated_at: string;
  interviews?: unknown[];
}

export async function GET(request: Request): Promise<NextResponse> {
  const companyId = request.headers.get("x-auth-company-id");
  const url = new URL(request.url);
  const stage = url.searchParams.get("stage");
  const include = url.searchParams.get("include");
  const limit = Math.min(Number(url.searchParams.get("limit") ?? DEFAULT_LIMIT) || DEFAULT_LIMIT, MAX_LIMIT);
  const offset = Number(url.searchParams.get("offset") ?? 0) || 0;

  const params: unknown[] = [companyId];
  let where = "company_id = $1";
  if (stage) {
    params.push(stage);
    where += ` AND stage = $${params.length}`;
  }
  params.push(limit, offset);
  const limitIndex = params.length - 1;
  const offsetIndex = params.length;

  const result = await pool.query<ApplicationRow>(
    `SELECT id, candidate_id, job_id, stage, created_at, updated_at FROM applications
     WHERE ${where} ORDER BY created_at LIMIT $${limitIndex} OFFSET $${offsetIndex}`,
    params,
  );
  const applications = result.rows;

  if (include === "interviews") {
    // One request for the whole page instead of one per application.
    const interviews =
      applications.length > 0
        ? await schedulingGet<{ application_id: string }[]>(
            `/interviews?application_ids=${applications.map((a) => a.id).join(",")}`,
          )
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

  return NextResponse.json(applications);
}
