import { NextResponse } from "next/server";
import { pool } from "@cps-template/shared";

interface RouteParams {
  params: Promise<{ id: string }>;
}

interface CreateNoteBody {
  body?: unknown;
}

export async function POST(request: Request, { params }: RouteParams): Promise<NextResponse> {
  const { id } = await params;
  const companyId = request.headers.get("x-auth-company-id");
  const authorId = request.headers.get("x-auth-sub");
  const requestBody = (await request.json().catch(() => ({}))) as CreateNoteBody;
  const { body } = requestBody;

  if (typeof body !== "string" || body.length === 0) {
    return NextResponse.json(
      { error: { code: "VALIDATION", message: "body is required" } },
      { status: 400 },
    );
  }

  const result = await pool.query(
    `INSERT INTO notes (company_id, application_id, author_id, body)
     VALUES ($1, $2, $3, $4)
     RETURNING id, application_id, author_id, body, created_at`,
    [companyId, id, authorId, body],
  );
  return NextResponse.json(result.rows[0], { status: 201 });
}
