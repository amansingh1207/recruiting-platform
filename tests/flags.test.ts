import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import request from "supertest";
import { CORE_URL, queryDb } from "./helpers.js";

// The grader reads the flags path from deployment.yml, so the tests do too.
// The repo has no YAML parser, and this one scalar does not need one.
function flagsEndpoint(): string | null {
  const manifest = readFileSync(new URL("../deployment.yml", import.meta.url), "utf8");
  const value = manifest.match(/^feature_flags:\s*\n\s+endpoint:\s*(\S+)/m)?.[1];
  return value === undefined || value === "null" ? null : value;
}

describe("feature flags", () => {
  it("declares the flags endpoint in deployment.yml", () => {
    expect(flagsEndpoint()).toMatch(/^\//);
  });

  it("returns every flag as a name to value object without a token", async () => {
    const response = await request(CORE_URL).get(flagsEndpoint() ?? "/flags");

    expect(response.status).toBe(200);
    expect(response.body).toBeTypeOf("object");
    expect(Array.isArray(response.body)).toBe(false);
    expect(Object.keys(response.body).length).toBeGreaterThan(0);
  });

  it("serves a changed flag value with no redeploy", async () => {
    // A throwaway flag, so the test never flips a flag the team relies on.
    const name = `test_flag_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const path = flagsEndpoint() ?? "/flags";

    queryDb(`INSERT INTO feature_flags (name, enabled) VALUES ('${name}', false)`);
    try {
      const before = await request(CORE_URL).get(path);
      expect(before.status).toBe(200);
      expect(before.body[name]).toBe(false);

      queryDb(`UPDATE feature_flags SET enabled = true WHERE name = '${name}'`);

      const after = await request(CORE_URL).get(path);
      expect(after.status).toBe(200);
      expect(after.body[name]).toBe(true);
    } finally {
      queryDb(`DELETE FROM feature_flags WHERE name = '${name}'`);
    }
  });
});
