import { NextResponse } from "next/server";
import { pool } from "@cps-template/shared";

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 200;

export async function GET(request: Request): Promise<NextResponse> {
  const companyId = request.headers.get("x-auth-company-id");
  const url = new URL(request.url);
  const limit = Math.min(Number(url.searchParams.get("limit") ?? DEFAULT_LIMIT) || DEFAULT_LIMIT, MAX_LIMIT);
  const offset = Number(url.searchParams.get("offset") ?? 0) || 0;

  const result = await pool.query(
    "SELECT id, name, email, resume_uri, created_at FROM candidates WHERE company_id = $1 ORDER BY created_at LIMIT $2 OFFSET $3",
    [companyId, limit, offset],
  );
  return NextResponse.json(result.rows);
}

interface CreateCandidateBody {
  name?: unknown;
  email?: unknown;
  resume_text?: unknown;
}

export async function POST(request: Request): Promise<NextResponse> {
  const companyId = request.headers.get("x-auth-company-id");
  const body = (await request.json().catch(() => ({}))) as CreateCandidateBody;
  const { name, email, resume_text } = body;

  if (typeof name !== "string" || name.length === 0 || typeof email !== "string" || email.length === 0) {
    return NextResponse.json(
      { error: { code: "VALIDATION", message: "name and email are required" } },
      { status: 400 },
    );
  }

  const result = await pool.query(
    `INSERT INTO candidates (company_id, name, email, resume_text)
     VALUES ($1, $2, $3, COALESCE($4, ''))
     RETURNING id, name, email, resume_uri, created_at`,
    [companyId, name, email, typeof resume_text === "string" ? resume_text : null],
  );
  return NextResponse.json(result.rows[0], { status: 201 });
}
