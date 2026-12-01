import { NextResponse } from "next/server";
import { pool } from "@cps-template/shared";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface OpenJob {
  id: string;
  title: string;
  description: string;
  status: "open";
  headcount: number;
  company_name: string;
  created_at: Date;
}

// GET /public/jobs/:id: one open job for the apply page. A closed or unknown
// job is a 404, so an old link cannot start an application.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  const { id } = await params;

  if (!UUID_PATTERN.test(id)) {
    return NextResponse.json(
      { error: { code: "NOT_FOUND", message: "job not found" } },
      { status: 404 },
    );
  }

  const result = await pool.query<OpenJob>(
    `SELECT j.id, j.title, j.description, j.status, j.headcount, j.created_at,
            c.name AS company_name
     FROM jobs j
     JOIN companies c ON c.id = j.company_id
     WHERE j.id = $1 AND j.status = 'open'`,
    [id],
  );
  const job = result.rows[0];

  if (!job) {
    return NextResponse.json(
      { error: { code: "NOT_FOUND", message: "job not found or no longer open" } },
      { status: 404 },
    );
  }
  return NextResponse.json(job);
}
