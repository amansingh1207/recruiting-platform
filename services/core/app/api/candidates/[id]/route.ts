import { NextResponse } from "next/server";
import { getCandidate, isCandidateId } from "../../../../../../src/modules/candidates/index";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, { params }: RouteParams): Promise<NextResponse> {
  const { id } = await params;
  const companyId = request.headers.get("x-auth-company-id");

  // candidates.id is a uuid column: a malformed id answers 404 before any
  // query runs, instead of reaching Postgres and answering 500.
  if (!isCandidateId(id)) {
    return NextResponse.json(
      { error: { code: "NOT_FOUND", message: "candidate not found" } },
      { status: 404 },
    );
  }

  const candidate = await getCandidate(id, companyId);

  if (!candidate) {
    return NextResponse.json(
      { error: { code: "NOT_FOUND", message: "candidate not found" } },
      { status: 404 },
    );
  }

  return NextResponse.json(candidate);
}
