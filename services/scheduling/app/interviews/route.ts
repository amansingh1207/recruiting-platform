import { NextResponse } from "next/server";
import {
  bookInterview,
  listInterviewsForApplications,
  validateNewBooking,
} from "../../../../src/modules/scheduling/index";

export async function GET(request: Request): Promise<NextResponse> {
  const searchParams = new URL(request.url).searchParams;
  // `application_ids` is a comma-separated list, so a caller can fetch the
  // interviews for a whole page of applications in one request.
  const applicationIds = searchParams.get("application_ids")?.split(",").filter(Boolean)
    ?? [searchParams.get("application_id")];

  const interviews = await listInterviewsForApplications(applicationIds);
  return NextResponse.json(interviews);
}

interface CreateInterviewBody {
  application_id?: unknown;
  slot_id?: unknown;
}

export async function POST(request: Request): Promise<NextResponse> {
  const body = (await request.json().catch(() => ({}))) as CreateInterviewBody;

  const booking = validateNewBooking(body.application_id, body.slot_id);
  if (!booking) {
    return NextResponse.json(
      { error: { code: "VALIDATION", message: "application_id and slot_id are required" } },
      { status: 400 },
    );
  }

  const result = await bookInterview(booking);
  if (!result.ok && result.reason === "slot_not_found") {
    return NextResponse.json(
      { error: { code: "NOT_FOUND", message: "slot not found" } },
      { status: 404 },
    );
  }
  if (!result.ok) {
    return NextResponse.json(
      { error: { code: "CONFLICT", message: "slot is full" } },
      { status: 409 },
    );
  }

  return NextResponse.json(result.interview, { status: 201 });
}
