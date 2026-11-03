import { pool } from "@cps-template/shared";

// Client errors must never reach Postgres as a 500: candidates.id is a uuid
// column, so a malformed id is rejected before any query runs.
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isCandidateId(id: string): boolean {
  return UUID_RE.test(id);
}

export async function candidateExistsForCompany(id: string, companyId: string | null): Promise<boolean> {
  const result = await pool.query(
    "SELECT 1 FROM candidates WHERE id = $1 AND company_id = $2",
    [id, companyId],
  );
  return result.rows.length > 0;
}

export async function listTags(candidateId: string): Promise<string[]> {
  const result = await pool.query<{ tag: string }>(
    "SELECT tag FROM candidate_tags WHERE candidate_id = $1 ORDER BY created_at, tag",
    [candidateId],
  );
  return result.rows.map((row) => row.tag);
}

// Race-safe: the (candidate_id, tag) primary key makes duplicate rows
// impossible, so a double click or two parallel requests are a no-op.
export async function addTag(companyId: string | null, candidateId: string, tag: string): Promise<void> {
  await pool.query(
    `INSERT INTO candidate_tags (company_id, candidate_id, tag)
     VALUES ($1, $2, $3)
     ON CONFLICT (candidate_id, tag) DO NOTHING`,
    [companyId, candidateId, tag],
  );
}

// Returns false when the candidate had no such tag.
export async function removeTag(candidateId: string, tag: string): Promise<boolean> {
  const result = await pool.query("DELETE FROM candidate_tags WHERE candidate_id = $1 AND tag = $2", [
    candidateId,
    tag,
  ]);
  return (result.rowCount ?? 0) > 0;
}
