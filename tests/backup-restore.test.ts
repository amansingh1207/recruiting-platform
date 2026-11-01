import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { queryDb } from "./helpers.js";

const repoRoot = fileURLToPath(new URL("..", import.meta.url));
const backupsDir = path.join(repoRoot, "backups");

function make(...args: string[]): void {
  execFileSync("make", args, { cwd: repoRoot, stdio: "pipe" });
}

function dumps(): string[] {
  return readdirSync(backupsDir).filter((f) => f.endsWith(".sql"));
}

// Row counts of the main tables plus the seed fixtures the grader looks up.
const SNAPSHOT_SQL = `SELECT json_build_object(
  'companies', (SELECT count(*) FROM companies),
  'users', (SELECT count(*) FROM users),
  'jobs', (SELECT count(*) FROM jobs),
  'candidates', (SELECT count(*) FROM candidates),
  'applications', (SELECT count(*) FROM applications),
  'interview_slots', (SELECT count(*) FROM interview_slots),
  'interviews', (SELECT count(*) FROM interviews),
  'notes', (SELECT count(*) FROM notes),
  'candidate_tags', (SELECT count(*) FROM candidate_tags),
  'northwind_admin', (SELECT count(*) FROM users WHERE email = 'admin@northwind.test'),
  'priya_raman', (SELECT count(*) FROM candidates WHERE name = 'Priya Raman')
)`;

describe("backup and restore", () => {
  it("restores a damaged database from a backup", () => {
    const before = queryDb(SNAPSHOT_SQL);
    const existing = new Set(dumps());

    make("backup");
    const created = dumps().filter((f) => !existing.has(f));
    expect(created).toHaveLength(1);
    const dump = created[0];
    let restored = false;

    try {
      // ISO-8601 basic format, e.g. 20261101T091018Z.sql: no colons, so it is a valid Windows filename.
      expect(dump).toMatch(/^\d{8}T\d{6}Z\.sql$/);
      expect(statSync(path.join(backupsDir, dump)).size).toBeGreaterThan(0);
      expect(readFileSync(path.join(backupsDir, dump), "utf8")).toContain("CREATE TABLE");

      // Damage the database: lose every application (and with them their
      // interviews and notes) and the Northwind admin.
      queryDb("DELETE FROM applications; DELETE FROM users WHERE email = 'admin@northwind.test'");
      expect(queryDb(SNAPSHOT_SQL)).not.toBe(before);

      make("restore", `FILE=${dump}`);
      expect(queryDb(SNAPSHOT_SQL)).toBe(before);
      restored = true;
    } finally {
      if (restored) {
        rmSync(path.join(backupsDir, dump), { force: true });
      } else {
        // Try once more so the other test files get their seeded data back,
        // and keep the dump so a failed run can be inspected or restored by hand.
        try {
          make("restore", `FILE=${dump}`);
        } catch {
          // The test has already failed; the kept dump is the way back.
        }
      }
    }
  }, 120_000);
});
