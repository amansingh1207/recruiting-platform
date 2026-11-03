import { NextResponse } from "next/server";
import { searchCandidates } from "../../../../../../src/modules/candidates/index";

export async function GET(request: Request): Promise<NextResponse> {
  const companyId = request.headers.get("x-auth-company-id");
  const q = new URL(request.url).searchParams.get("q") ?? "";

  const candidates = await searchCandidates(companyId, q);
  return NextResponse.json(candidates);
}
