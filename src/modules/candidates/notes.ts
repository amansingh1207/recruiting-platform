import { pool } from "@cps-template/shared";

// One row of table notes, as POST /applications/:id/notes returns it.
export interface Note {
  id: string;
  application_id: string;
  author_id: string;
  body: string;
  created_at: Date;
}

export async function createNote(
  companyId: string | null,
  applicationId: string,
  authorId: string | null,
  body: string,
): Promise<Note> {
  const result = await pool.query<Note>(
    `INSERT INTO notes (company_id, application_id, author_id, body)
     VALUES ($1, $2, $3, $4)
     RETURNING id, application_id, author_id, body, created_at`,
    [companyId, applicationId, authorId, body],
  );
  return result.rows[0];
}
