import { NextResponse } from "next/server";
import { pool } from "@cps-template/shared";

// Read on every request, never cached, so a changed flag shows up without a
// redeploy. Public on purpose: proxy.ts only guards /api.
export const dynamic = "force-dynamic";

export async function GET(): Promise<NextResponse> {
  const result = await pool.query<{ name: string; enabled: boolean }>(
    "SELECT name, enabled FROM feature_flags ORDER BY name",
  );
  const flags: Record<string, boolean> = {};
  for (const row of result.rows) {
    flags[row.name] = row.enabled;
  }
  return NextResponse.json(flags, { headers: { "cache-control": "no-store" } });
}
