import { NextResponse } from "next/server";
import { pool } from "@cps-template/shared";

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 200;

export interface OpenJob {
  id: string;
  title: string;
  description: string;
  status: "open";
  headcount: number;
  company_name: string;
  created_at: Date;
}

// GET /public/jobs: every company's open jobs for the candidate job board.
// Unauthenticated (proxy.ts guards only /api) and closed jobs never appear.
export async function GET(request: Request): Promise<NextResponse> {
  const url = new URL(request.url);
  const requestedLimit = Number(url.searchParams.get("limit") ?? DEFAULT_LIMIT);
  const requestedOffset = Number(url.searchParams.get("offset") ?? 0);
  const limit = Math.min(
    Number.isFinite(requestedLimit) && requestedLimit > 0 ? Math.floor(requestedLimit) : DEFAULT_LIMIT,
    MAX_LIMIT,
  );
  const offset =
    Number.isFinite(requestedOffset) && requestedOffset > 0 ? Math.floor(requestedOffset) : 0;

  const result = await pool.query<OpenJob>(
    `SELECT j.id, j.title, j.description, j.status, j.headcount, j.created_at,
            c.name AS company_name
     FROM jobs j
     JOIN companies c ON c.id = j.company_id
     WHERE j.status = 'open'
     ORDER BY j.created_at, j.id
     LIMIT $1 OFFSET $2`,
    [limit, offset],
  );
  return NextResponse.json(result.rows);
}
