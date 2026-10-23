import { NextResponse } from "next/server";
import { pool, validateTag } from "@cps-template/shared";

interface RouteParams {
  params: Promise<{ id: string; tag: string }>;
}

// Client errors must never reach Postgres as a 500: a malformed id answers
// 404 before any query runs.
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function DELETE(request: Request, { params }: RouteParams): Promise<NextResponse> {
  const { id, tag } = await params;
  const companyId = request.headers.get("x-auth-company-id");

  const notFound = { error: { code: "NOT_FOUND", message: "candidate not found" } };

  // candidates.id is a uuid column, so a malformed id must be rejected
  // before the lookup runs — otherwise the query itself throws 22P02
  // (invalid input syntax for type uuid) and the route answers 500.
  // Same short-circuit pattern as the GET/POST routes.
  if (!UUID_RE.test(id)) {
    return NextResponse.json(notFound, { status: 404 });
  }

  const candidate = await pool.query(
    "SELECT 1 FROM candidates WHERE id = $1 AND company_id = $2",
    [id, companyId],
  );
  if (candidate.rows.length === 0) {
    return NextResponse.json(notFound, { status: 404 });
  }

  // A tag in the database is always trimmed (POST stores the trimmed value),
  // so the lookup path must trim too — otherwise " python " can never match.
  // Invalid tags (empty after trim / over 30 chars) answer the same 400
  // VALIDATION as POST.
  const validation = validateTag(tag);
  if (!validation.ok) {
    return NextResponse.json(
      { error: { code: validation.code, message: validation.message } },
      { status: 400 },
    );
  }

  const result = await pool.query("DELETE FROM candidate_tags WHERE candidate_id = $1 AND tag = $2", [
    id,
    validation.tag,
  ]);
  if ((result.rowCount ?? 0) === 0) {
    return NextResponse.json({ error: { code: "NOT_FOUND", message: "tag not found" } }, { status: 404 });
  }
  return new NextResponse(null, { status: 204 });
}
