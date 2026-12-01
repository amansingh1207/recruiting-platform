import { NextResponse } from "next/server";
import { getJobApplicants } from "../../../../../../../src/modules/candidates/index";
import { rankApplicants } from "../../../../../../../src/modules/ranking/index";

interface RouteParams {
  params: Promise<{ id: string }>;
}

const DEFAULT_TOP = 10;
const MAX_TOP = 50;
// jobs.id is a uuid column: a malformed id answers 404 before any query runs.
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// GET /api/jobs/:id/ranking?top=N: the job's top N applicants, best first,
// each with a score from 0 to 1 and a sentence quoted from their own resume.
// Applicants are read fresh on every request, so a new one is ranked at once.
export async function GET(request: Request, { params }: RouteParams): Promise<NextResponse> {
  const { id } = await params;
  const companyId = request.headers.get("x-auth-company-id");

  const topParam = new URL(request.url).searchParams.get("top");
  const top = topParam === null ? DEFAULT_TOP : Number(topParam);
  if (!Number.isInteger(top) || top < 1 || top > MAX_TOP) {
    return NextResponse.json(
      { error: { code: "VALIDATION", message: `top must be a whole number from 1 to ${MAX_TOP}` } },
      { status: 400 },
    );
  }

  if (!UUID_RE.test(id)) {
    return notFound();
  }

  // Only the caller's own company's job is found; another company's is a 404.
  const data = await getJobApplicants(id, companyId);
  if (!data) {
    return notFound();
  }

  const ranked = await rankApplicants(data.job, data.applicants, top);
  const stageOf = new Map(data.applicants.map((applicant) => [applicant.application_id, applicant.stage]));

  return NextResponse.json(
    {
      job: { id: data.job.id, title: data.job.title },
      top,
      total_applicants: data.applicants.length,
      ranking: ranked.map((applicant, index) => ({
        rank: index + 1,
        ...applicant,
        stage: stageOf.get(applicant.application_id) ?? null,
      })),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

function notFound(): NextResponse {
  return NextResponse.json(
    { error: { code: "NOT_FOUND", message: "job not found" } },
    { status: 404 },
  );
}
