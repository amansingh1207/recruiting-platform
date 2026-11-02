import { pool } from "@cps-template/shared";

// One row of table interview_slots.
export interface Slot {
  id: string;
  company_id: string;
  job_id: string;
  interviewer_id: string;
  starts_at: Date;
  ends_at: Date;
  capacity: number;
  created_at: Date;
}

// The slots for one job, earliest first.
export async function listSlotsForJob(jobId: string | null): Promise<Slot[]> {
  const result = await pool.query<Slot>(
    `SELECT id, company_id, job_id, interviewer_id, starts_at, ends_at, capacity, created_at
     FROM interview_slots WHERE job_id = $1 ORDER BY starts_at`,
    [jobId],
  );
  return result.rows;
}
