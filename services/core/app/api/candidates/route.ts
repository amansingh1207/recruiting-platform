import { NextResponse } from "next/server";
import { createCandidate, listCandidates, validateNewCandidate } from "../../../../../src/modules/candidates/index";

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 200;

export async function GET(request: Request): Promise<NextResponse> {
  const companyId = request.headers.get("x-auth-company-id");
  const url = new URL(request.url);
  const limit = Math.min(Number(url.searchParams.get("limit") ?? DEFAULT_LIMIT) || DEFAULT_LIMIT, MAX_LIMIT);
  const offset = Number(url.searchParams.get("offset") ?? 0) || 0;

  const candidates = await listCandidates(companyId, limit, offset);
  return NextResponse.json(candidates);
}

interface CreateCandidateBody {
  name?: unknown;
  email?: unknown;
  resume_text?: unknown;
}

export async function POST(request: Request): Promise<NextResponse> {
  const companyId = request.headers.get("x-auth-company-id");
  const body = (await request.json().catch(() => ({}))) as CreateCandidateBody;

  const candidate = validateNewCandidate(body.name, body.email, body.resume_text);
  if (!candidate) {
    return NextResponse.json(
      { error: { code: "VALIDATION", message: "name and email are required" } },
      { status: 400 },
    );
  }

  const created = await createCandidate(companyId, candidate);
  return NextResponse.json(created, { status: 201 });
}
