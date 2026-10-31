import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { queryDb } from "./helpers.js";

const migrationsDir = fileURLToPath(new URL("../migrations", import.meta.url));
const ids = readdirSync(migrationsDir)
  .filter((f) => f.endsWith(".up.sql"))
  .map((f) => f.slice(0, -".up.sql".length))
  .sort();

function migrationSql(id: string, direction: "up" | "down"): string {
  const file = path.join(migrationsDir, `${id}.${direction}.sql`);
  return existsSync(file) ? readFileSync(file, "utf8") : "";
}

const SCHEMA_SQL =
  "SELECT table_name || '.' || column_name || ':' || data_type FROM information_schema.columns " +
  "WHERE table_schema = 'public' AND table_name <> 'pgmigrations' ORDER BY 1";

// Runs the SQL in the db container inside a transaction that is rolled back,
// so the seeded data the other test files rely on is left untouched.
function schemaAfterRolledBack(sql: string): string {
  return execFileSync(
    "docker",
    ["compose", "exec", "-T", "db", "psql", "-U", "postgres", "-d", "ats", "-q", "-tA", "-v", "ON_ERROR_STOP=1", "-f", "-"],
    { input: `BEGIN;\n${sql}\n;\n${SCHEMA_SQL};\nROLLBACK;\n`, encoding: "utf8" },
  ).trim();
}

describe("migrations", () => {
  it("every migration has a down file", () => {
    const missing = ids.filter((id) => !existsSync(path.join(migrationsDir, `${id}.down.sql`)));
    expect(missing).toEqual([]);
  });

  it("every migration can be undone and re-applied on the seeded database", () => {
    const before = queryDb(SCHEMA_SQL);
    // Newest first: undo, re-apply, then undo again to reach the next one down.
    const downs = [...ids]
      .reverse()
      .flatMap((id) => [migrationSql(id, "down"), migrationSql(id, "up"), migrationSql(id, "down")]);
    // Oldest first: bring the schema all the way back up.
    const ups = ids.map((id) => migrationSql(id, "up"));
    expect(schemaAfterRolledBack([...downs, ...ups].join("\n;\n"))).toBe(before);
  });
});
