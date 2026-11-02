import { NextResponse } from "next/server";
import { listSlotsForJob } from "../../../../src/modules/scheduling/index";

export async function GET(request: Request): Promise<NextResponse> {
  const jobId = new URL(request.url).searchParams.get("job_id");

  const slots = await listSlotsForJob(jobId);
  return NextResponse.json(slots);
}
