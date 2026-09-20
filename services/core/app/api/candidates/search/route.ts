import { NextResponse } from "next/server";
import { pool } from "@cps-template/shared";

export async function GET(request: Request): Promise<NextResponse> {
  const companyId = request.headers.get("x-auth-company-id");
  const q = new URL(request.url).searchParams.get("q") ?? "";

  const result = await pool.query(
    `SELECT id, name, email, resume_uri, created_at FROM candidates
     WHERE company_id = $1
       AND (name ILIKE '%${q}%' OR email ILIKE '%${q}%' OR resume_text ILIKE '%${q}%')
     ORDER BY created_at LIMIT 50`,
    [companyId],
  );
  return NextResponse.json(result.rows);
}
