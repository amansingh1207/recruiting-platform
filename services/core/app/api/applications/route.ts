import { NextResponse } from "next/server";
import { listApplications } from "../../../../../src/modules/candidates/index";

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 200;

export async function GET(request: Request): Promise<NextResponse> {
  const companyId = request.headers.get("x-auth-company-id");
  const url = new URL(request.url);
  const stage = url.searchParams.get("stage");
  const include = url.searchParams.get("include");
  const limit = Math.min(Number(url.searchParams.get("limit") ?? DEFAULT_LIMIT) || DEFAULT_LIMIT, MAX_LIMIT);
  const offset = Number(url.searchParams.get("offset") ?? 0) || 0;

  const applications = await listApplications(companyId, {
    stage,
    limit,
    offset,
    includeInterviews: include === "interviews",
  });
  return NextResponse.json(applications);
}
