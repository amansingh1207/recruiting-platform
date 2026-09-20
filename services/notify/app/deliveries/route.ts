import { NextResponse } from "next/server";
import { pool } from "@cps-template/shared";

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 200;

export async function GET(request: Request): Promise<NextResponse> {
  const url = new URL(request.url);
  const limit = Math.min(Number(url.searchParams.get("limit") ?? DEFAULT_LIMIT) || DEFAULT_LIMIT, MAX_LIMIT);

  const result = await pool.query(
    `SELECT id, recipient, template, data, created_at
     FROM notify_deliveries ORDER BY created_at DESC LIMIT $1`,
    [limit],
  );
  return NextResponse.json(result.rows);
}
