import { NextResponse } from "next/server";
import { getCandidate } from "../../../../../../src/modules/candidates/index";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, { params }: RouteParams): Promise<NextResponse> {
  const { id } = await params;
  const companyId = request.headers.get("x-auth-company-id");

  const candidate = await getCandidate(id, companyId);

  if (!candidate) {
    return NextResponse.json(
      { error: { code: "NOT_FOUND", message: "candidate not found" } },
      { status: 404 },
    );
  }

  return NextResponse.json(candidate);
}
