import { NextResponse } from "next/server";
import { pool } from "@cps-template/shared";

export async function GET(request: Request): Promise<NextResponse> {
  const searchParams = new URL(request.url).searchParams;
  // `application_ids` is a comma-separated list, so a caller can fetch the
  // interviews for a whole page of applications in one request.
  const applicationIds = searchParams.get("application_ids")?.split(",").filter(Boolean)
    ?? [searchParams.get("application_id")];

  const result = await pool.query(
    `SELECT id, company_id, application_id, slot_id, created_at
     FROM interviews WHERE application_id = ANY($1::uuid[]) ORDER BY created_at`,
    [applicationIds],
  );
  return NextResponse.json(result.rows);
}

interface CreateInterviewBody {
  application_id?: unknown;
  slot_id?: unknown;
}

export async function POST(request: Request): Promise<NextResponse> {
  const body = (await request.json().catch(() => ({}))) as CreateInterviewBody;
  const { application_id, slot_id } = body;

  if (typeof application_id !== "string" || typeof slot_id !== "string") {
    return NextResponse.json(
      { error: { code: "VALIDATION", message: "application_id and slot_id are required" } },
      { status: 400 },
    );
  }

  const slotResult = await pool.query(
    "SELECT company_id, capacity FROM interview_slots WHERE id = $1",
    [slot_id],
  );
  const slot = slotResult.rows[0] as { company_id: string; capacity: number } | undefined;

  if (!slot) {
    return NextResponse.json(
      { error: { code: "NOT_FOUND", message: "slot not found" } },
      { status: 404 },
    );
  }

  const countResult = await pool.query(
    "SELECT count(*) FROM interviews WHERE slot_id = $1",
    [slot_id],
  );
  const bookedCount = Number(countResult.rows[0].count);

  if (bookedCount >= slot.capacity) {
    return NextResponse.json(
      { error: { code: "CONFLICT", message: "slot is full" } },
      { status: 409 },
    );
  }

  const result = await pool.query(
    `INSERT INTO interviews (company_id, application_id, slot_id)
     VALUES ($1, $2, $3)
     RETURNING id, application_id, slot_id, created_at`,
    [slot.company_id, application_id, slot_id],
  );
  return NextResponse.json(result.rows[0], { status: 201 });
}
