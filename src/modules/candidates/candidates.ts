import { pool } from "@cps-template/shared";

// A candidate as the list, search and create routes return it.
export interface CandidateSummary {
  id: string;
  name: string;
  email: string;
  resume_uri: string | null;
  created_at: Date;
}

// One row of table candidates, as GET /candidates/:id returns it.
export interface Candidate extends CandidateSummary {
  company_id: string;
  resume_text: string;
}

export interface NewCandidate {
  name: string;
  email: string;
  resume_text: string | null;
}

// A company's candidates, oldest first, one page at a time. Many rows share a
// created_at (the seed inserts them in batches), so id breaks ties and paging
// never repeats or skips a candidate.
export async function listCandidates(
  companyId: string | null,
  limit: number,
  offset: number,
): Promise<CandidateSummary[]> {
  const result = await pool.query<CandidateSummary>(
    "SELECT id, name, email, resume_uri, created_at FROM candidates WHERE company_id = $1 ORDER BY created_at, id LIMIT $2 OFFSET $3",
    [companyId, limit, offset],
  );
  return result.rows;
}

// Returns the input as a NewCandidate when name and email are non-empty
// strings, otherwise null. resume_text is kept only when it is a string.
export function validateNewCandidate(name: unknown, email: unknown, resumeText: unknown): NewCandidate | null {
  if (typeof name !== "string" || name.length === 0 || typeof email !== "string" || email.length === 0) {
    return null;
  }
  return { name, email, resume_text: typeof resumeText === "string" ? resumeText : null };
}

export async function createCandidate(companyId: string | null, candidate: NewCandidate): Promise<CandidateSummary> {
  const result = await pool.query<CandidateSummary>(
    `INSERT INTO candidates (company_id, name, email, resume_text)
     VALUES ($1, $2, $3, COALESCE($4, ''))
     RETURNING id, name, email, resume_uri, created_at`,
    [companyId, candidate.name, candidate.email, candidate.resume_text],
  );
  return result.rows[0];
}

// Moved unchanged from the search route: q is still put into the SQL text.
export async function searchCandidates(companyId: string | null, q: string): Promise<CandidateSummary[]> {
  const result = await pool.query<CandidateSummary>(
    `SELECT id, name, email, resume_uri, created_at FROM candidates
     WHERE company_id = $1
       AND (name ILIKE '%${q}%' OR email ILIKE '%${q}%' OR resume_text ILIKE '%${q}%')
     ORDER BY created_at LIMIT 50`,
    [companyId],
  );
  return result.rows;
}

// One candidate by id, or null when there is none.
export async function getCandidate(id: string): Promise<Candidate | null> {
  const result = await pool.query<Candidate>(
    "SELECT id, company_id, name, email, resume_text, resume_uri, created_at FROM candidates WHERE id = $1",
    [id],
  );
  return result.rows[0] ?? null;
}
