import { NextResponse } from "next/server";
import { listApplications } from "../../../../../src/modules/candidates/index";

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 200;
// applications.job_id is a uuid column: a malformed job_id answers 400 before
// any query runs, instead of reaching Postgres and answering 500.
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(request: Request): Promise<NextResponse> {
  const companyId = request.headers.get("x-auth-company-id");
  const url = new URL(request.url);
  const stage = url.searchParams.get("stage");
  const jobId = url.searchParams.get("job_id");
  const include = url.searchParams.get("include");
  const limit = Math.min(Number(url.searchParams.get("limit") ?? DEFAULT_LIMIT) || DEFAULT_LIMIT, MAX_LIMIT);
  const offset = Number(url.searchParams.get("offset") ?? 0) || 0;

  if (jobId !== null && !UUID_RE.test(jobId)) {
    return NextResponse.json(
      { error: { code: "VALIDATION", message: "job_id must be a valid UUID" } },
      { status: 400 },
    );
  }

  const applications = await listApplications(companyId, {
    stage,
    jobId,
    limit,
    offset,
    includeInterviews: include === "interviews",
  });
  return NextResponse.json(applications);
}
