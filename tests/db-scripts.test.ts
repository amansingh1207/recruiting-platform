import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { queryDb } from "./helpers.ts";

const packageJson = JSON.parse(
  readFileSync(new URL("../package.json", import.meta.url), "utf8"),
) as { scripts: Record<string, string> };

describe("database scripts", () => {
  it("updates the schema without dropping existing data", () => {
    expect(packageJson.scripts["db:push"]).toBe("pnpm migrate");
  });

  it("preserves seeded rows when db:push runs in the core container", () => {
    const snapshot = (): {
      candidates: number;
      jobs: number;
      applications: number;
      northwindAdmin: number;
    } =>
      JSON.parse(
        queryDb(`
          SELECT json_build_object(
            'candidates', (SELECT count(*) FROM candidates),
            'jobs', (SELECT count(*) FROM jobs),
            'applications', (SELECT count(*) FROM applications),
            'northwindAdmin', (
              SELECT count(*) FROM users WHERE email = 'admin@northwind.test'
            )
          )
        `),
      ) as {
        candidates: number;
        jobs: number;
        applications: number;
        northwindAdmin: number;
      };

    const before = snapshot();
    expect(before.candidates).toBeGreaterThan(0);
    expect(before.jobs).toBeGreaterThan(0);
    expect(before.applications).toBeGreaterThan(0);
    expect(before.northwindAdmin).toBe(1);

    execFileSync(
      "docker",
      [
        "compose",
        "run",
        "--rm",
        "--no-deps",
        "-T",
        "core",
        "pnpm",
        "--dir",
        "/repo",
        "run",
        "db:push",
      ],
      { stdio: "pipe" },
    );

    expect(snapshot()).toEqual(before);
  }, 30_000);
});
