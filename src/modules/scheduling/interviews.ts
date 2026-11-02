import { pool } from "@cps-template/shared";

// One row of table interviews.
export interface Interview {
  id: string;
  company_id: string;
  application_id: string;
  slot_id: string;
  created_at: Date;
}

// The interview a booking returns. It leaves out company_id.
export type BookedInterview = Omit<Interview, "company_id">;

export interface NewBooking {
  application_id: string;
  slot_id: string;
}

export type BookingResult =
  | { ok: true; interview: BookedInterview }
  | { ok: false; reason: "slot_not_found" | "slot_full" };

// The interviews for a whole page of applications in one query, oldest first.
export async function listInterviewsForApplications(applicationIds: (string | null)[]): Promise<Interview[]> {
  const result = await pool.query<Interview>(
    `SELECT id, company_id, application_id, slot_id, created_at
     FROM interviews WHERE application_id = ANY($1::uuid[]) ORDER BY created_at`,
    [applicationIds],
  );
  return result.rows;
}

// Returns the input as a NewBooking when both ids are strings, otherwise null.
export function validateNewBooking(applicationId: unknown, slotId: unknown): NewBooking | null {
  if (typeof applicationId !== "string" || typeof slotId !== "string") {
    return null;
  }
  return { application_id: applicationId, slot_id: slotId };
}

// Books an interview into a slot that exists and still has room.
export async function bookInterview({ application_id, slot_id }: NewBooking): Promise<BookingResult> {
  const slotResult = await pool.query(
    "SELECT company_id, capacity FROM interview_slots WHERE id = $1",
    [slot_id],
  );
  const slot = slotResult.rows[0] as { company_id: string; capacity: number } | undefined;

  if (!slot) {
    return { ok: false, reason: "slot_not_found" };
  }

  const countResult = await pool.query(
    "SELECT count(*) FROM interviews WHERE slot_id = $1",
    [slot_id],
  );
  const bookedCount = Number(countResult.rows[0].count);

  if (bookedCount >= slot.capacity) {
    return { ok: false, reason: "slot_full" };
  }

  const result = await pool.query<BookedInterview>(
    `INSERT INTO interviews (company_id, application_id, slot_id)
     VALUES ($1, $2, $3)
     RETURNING id, application_id, slot_id, created_at`,
    [slot.company_id, application_id, slot_id],
  );
  return { ok: true, interview: result.rows[0] };
}
