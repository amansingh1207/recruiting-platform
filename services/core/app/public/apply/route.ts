import { NextResponse } from "next/server";
import { applyToJob } from "../../../../../src/modules/candidates/index";

interface PublicApplyBody {
  job_id?: unknown;
  name?: unknown;
  email?: unknown;
  resume_text?: unknown;
}

export async function POST(request: Request): Promise<NextResponse> {
  const body = (await request.json().catch(() => ({}))) as PublicApplyBody;
  const { job_id, name, email, resume_text } = body;

  if (
    typeof job_id !== "string" ||
    job_id.length === 0 ||
    typeof name !== "string" ||
    name.length === 0 ||
    typeof email !== "string" ||
    email.length === 0
  ) {
    return NextResponse.json(
      { error: { code: "VALIDATION", message: "job_id, name, and email are required" } },
      { status: 400 },
    );
  }

  const application = await applyToJob(job_id, {
    name,
    email,
    resume_text: typeof resume_text === "string" ? resume_text : null,
  });

  if (!application) {
    return NextResponse.json(
      { error: { code: "NOT_FOUND", message: "job not found" } },
      { status: 404 },
    );
  }

  return NextResponse.json(application, { status: 201 });
}
