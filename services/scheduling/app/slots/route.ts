import { NextResponse } from "next/server";
import { pool } from "@cps-template/shared";

export async function GET(request: Request): Promise<NextResponse> {
  const jobId = new URL(request.url).searchParams.get("job_id");

  const result = await pool.query(
    `SELECT id, company_id, job_id, interviewer_id, starts_at, ends_at, capacity, created_at
     FROM interview_slots WHERE job_id = $1 ORDER BY starts_at`,
    [jobId],
  );
  return NextResponse.json(result.rows);
}
