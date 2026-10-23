import { NextResponse } from "next/server";
import { pool, validateTag } from "@cps-template/shared";

interface RouteParams {
  params: Promise<{ id: string }>;
}

interface CreateTagBody {
  tag?: unknown;
}

// Client errors must never reach Postgres as a 500: a malformed id answers
// 404 before any query runs.
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function candidateExistsForCompany(id: string, companyId: string | null): Promise<boolean> {
  const result = await pool.query(
    "SELECT 1 FROM candidates WHERE id = $1 AND company_id = $2",
    [id, companyId],
  );
  return result.rows.length > 0;
}

export async function GET(request: Request, { params }: RouteParams): Promise<NextResponse> {
  const { id } = await params;
  const companyId = request.headers.get("x-auth-company-id");

  if (!UUID_RE.test(id) || !(await candidateExistsForCompany(id, companyId))) {
    return NextResponse.json(
      { error: { code: "NOT_FOUND", message: "candidate not found" } },
      { status: 404 },
    );
  }

  const result = await pool.query<{ tag: string }>(
    "SELECT tag FROM candidate_tags WHERE candidate_id = $1 ORDER BY created_at, tag",
    [id],
  );
  return NextResponse.json({ tags: result.rows.map((row) => row.tag) });
}

export async function POST(request: Request, { params }: RouteParams): Promise<NextResponse> {
  const { id } = await params;
  const companyId = request.headers.get("x-auth-company-id");

  if (!UUID_RE.test(id) || !(await candidateExistsForCompany(id, companyId))) {
    return NextResponse.json(
      { error: { code: "NOT_FOUND", message: "candidate not found" } },
      { status: 404 },
    );
  }

  // A JSON `null` body parses fine, so it skips the catch and must not be
  // dereferenced — it answers the same 400 as a missing tag.
  const requestBody = (await request.json().catch(() => ({}))) as CreateTagBody | null;
  const validation = validateTag(requestBody?.tag);
  if (!validation.ok) {
    return NextResponse.json(
      { error: { code: validation.code, message: validation.message } },
      { status: 400 },
    );
  }

  // Race-safe: the (candidate_id, tag) primary key makes duplicate rows
  // impossible, so a double click or two parallel requests are an idempotent
  // no-op and still answer 201.
  await pool.query(
    `INSERT INTO candidate_tags (company_id, candidate_id, tag)
     VALUES ($1, $2, $3)
     ON CONFLICT (candidate_id, tag) DO NOTHING`,
    [companyId, id, validation.tag],
  );
  return NextResponse.json({ tag: validation.tag }, { status: 201 });
}
