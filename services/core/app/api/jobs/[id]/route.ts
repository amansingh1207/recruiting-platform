import { NextResponse } from "next/server";
import { pool } from "@cps-template/shared";

interface RouteParams {
  params: Promise<{ id: string }>;
}

interface PatchBody {
  status?: unknown;
}

// jobs.id is a uuid column: a malformed id answers 404 before any query runs,
// instead of reaching Postgres and answering 500.
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const JOB_STATUSES = ["open", "closed"];

export async function PATCH(request: Request, { params }: RouteParams): Promise<NextResponse> {
  const { id } = await params;
  const companyId = request.headers.get("x-auth-company-id");

  if (!UUID_RE.test(id)) {
    return notFound();
  }

  // A JSON `null` body parses fine, so it is read with `?.` like a missing status.
  const body = (await request.json().catch(() => ({}))) as PatchBody | null;
  const status = body?.status;

  if (typeof status !== "string" || !JOB_STATUSES.includes(status)) {
    return NextResponse.json(
      { error: { code: "VALIDATION", message: "status must be open or closed" } },
      { status: 400 },
    );
  }

  const result = await pool.query(
    `UPDATE jobs SET status = $1
     WHERE id = $2 AND company_id = $3
     RETURNING id, title, description, status, headcount, created_at`,
    [status, id, companyId],
  );
  const job = result.rows[0];

  if (!job) {
    return notFound();
  }

  return NextResponse.json(job);
}

function notFound(): NextResponse {
  return NextResponse.json(
    { error: { code: "NOT_FOUND", message: "job not found" } },
    { status: 404 },
  );
}
