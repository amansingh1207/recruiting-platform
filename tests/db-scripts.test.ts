import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { queryDb } from "./helpers.ts";

const packageJson = JSON.parse(
  readFileSync(new URL("../package.json", import.meta.url), "utf8"),
) as { scripts: Record<string, string> };

function runDocker(args: string[]): string {
  return execFileSync("docker", args, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
}

function scratchDatabaseUrl(name: string): string {
  return `postgres://postgres:postgres@db:5432/${name}`;
}

// Runs a package.json database script in the core container against the given
// database, overriding the compose DATABASE_URL so the shared seeded database
// is never touched.
function runDatabaseScript(script: string, databaseUrl: string): void {
  runDocker([
    "compose",
    "run",
    "--rm",
    "--no-deps",
    "-T",
    "-e",
    `DATABASE_URL=${databaseUrl}`,
    "-e",
    `MIGRATION_DATABASE_URL=${databaseUrl}`,
    "core",
    "pnpm",
    "--dir",
    "/repo",
    "run",
    script,
  ]);
}

function rowCounts(database: string): {
  candidates: number;
  jobs: number;
  applications: number;
  northwindAdmin: number;
} {
  return JSON.parse(
    queryDb(
      `
        SELECT json_build_object(
          'candidates', (SELECT count(*) FROM candidates),
          'jobs', (SELECT count(*) FROM jobs),
          'applications', (SELECT count(*) FROM applications),
          'northwindAdmin', (
            SELECT count(*) FROM users WHERE email = 'admin@northwind.test'
          )
        )
      `,
      database,
    ),
  ) as {
    candidates: number;
    jobs: number;
    applications: number;
    northwindAdmin: number;
  };
}

describe("database scripts", () => {
  it("updates the schema without dropping existing data", () => {
    expect(packageJson.scripts["db:push"]).toBe("pnpm migrate");
  });

  it("preserves seeded rows when db:push runs in the core container", () => {
    // A throwaway database keeps this test from ever touching the shared
    // seeded database, even when it runs against the pre-fix destructive
    // db:push command.
    const database = `ats_db_push_${process.pid}_${Date.now()}`;
    const databaseUrl = scratchDatabaseUrl(database);

    runDocker([
      "compose",
      "exec",
      "-T",
      "db",
      "psql",
      "-U",
      "postgres",
      "-d",
      "postgres",
      "-v",
      "ON_ERROR_STOP=1",
      "-c",
      `CREATE DATABASE ${database}`,
    ]);

    try {
      runDatabaseScript("migrate", databaseUrl);
      runDatabaseScript("seed", databaseUrl);

      const before = rowCounts(database);
      expect(before.candidates).toBeGreaterThan(0);
      expect(before.jobs).toBeGreaterThan(0);
      expect(before.applications).toBeGreaterThan(0);
      expect(before.northwindAdmin).toBe(1);

      runDatabaseScript("db:push", databaseUrl);

      expect(rowCounts(database)).toEqual(before);
    } finally {
      runDocker([
        "compose",
        "exec",
        "-T",
        "db",
        "psql",
        "-U",
        "postgres",
        "-d",
        "postgres",
        "-v",
        "ON_ERROR_STOP=1",
        "-c",
        `DROP DATABASE IF EXISTS ${database} WITH (FORCE)`,
      ]);
    }
  }, 120_000);
});
