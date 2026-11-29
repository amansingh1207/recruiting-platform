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
//
// The count and the insert run in one transaction that first locks the slot
// row (SELECT ... FOR UPDATE). Concurrent bookings for the same slot therefore
// wait for each other, and each one counts the interviews the previous one
// committed, so a slot never holds more interviews than its capacity.
export async function bookInterview({ application_id, slot_id }: NewBooking): Promise<BookingResult> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const slotResult = await client.query(
      "SELECT company_id, capacity FROM interview_slots WHERE id = $1 FOR UPDATE",
      [slot_id],
    );
    const slot = slotResult.rows[0] as { company_id: string; capacity: number } | undefined;

    if (!slot) {
      await client.query("ROLLBACK");
      return { ok: false, reason: "slot_not_found" };
    }

    const countResult = await client.query(
      "SELECT count(*) FROM interviews WHERE slot_id = $1",
      [slot_id],
    );
    const bookedCount = Number(countResult.rows[0].count);

    if (bookedCount >= slot.capacity) {
      await client.query("ROLLBACK");
      return { ok: false, reason: "slot_full" };
    }

    const result = await client.query<BookedInterview>(
      `INSERT INTO interviews (company_id, application_id, slot_id)
       VALUES ($1, $2, $3)
       RETURNING id, application_id, slot_id, created_at`,
      [slot.company_id, application_id, slot_id],
    );
    await client.query("COMMIT");
    return { ok: true, interview: result.rows[0] };
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}
