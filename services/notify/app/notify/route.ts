import { NextResponse } from "next/server";
import { pool } from "@cps-template/shared";

interface CreateNotificationBody {
  to?: unknown;
  template?: unknown;
  data?: unknown;
}

export async function POST(request: Request): Promise<NextResponse> {
  const body = (await request.json().catch(() => ({}))) as CreateNotificationBody;
  const { to, template, data } = body;

  if (
    typeof to !== "string" ||
    typeof template !== "string" ||
    (data !== undefined && (typeof data !== "object" || data === null || Array.isArray(data)))
  ) {
    return NextResponse.json(
      { error: { code: "VALIDATION", message: "to and template are required, data must be an object" } },
      { status: 400 },
    );
  }

  const result = await pool.query(
    `INSERT INTO notify_deliveries (recipient, template, data)
     VALUES ($1, $2, $3)
     RETURNING id, recipient, template, data, created_at`,
    [to, template, JSON.stringify(data ?? {})],
  );
  return NextResponse.json(result.rows[0], { status: 201 });
}
