import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import { CORE_URL, NORTHWIND_ADMIN, login, authHeader } from "./helpers.js";

const RUNS = 3;

describe("applications performance", () => {
  let token: string;

  beforeAll(async () => {
    token = await login(NORTHWIND_ADMIN);
  });

  // Fastest of a few runs, so one slow request on a busy machine does not decide the result.
  async function fastestMs(path: string): Promise<number> {
    let fastest = Infinity;
    for (let i = 0; i < RUNS; i += 1) {
      const start = performance.now();
      const response = await request(CORE_URL).get(path).set(authHeader(token));
      const elapsed = performance.now() - start;
      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(200);
      fastest = Math.min(fastest, elapsed);
    }
    return fastest;
  }

  it("lists a page with interviews in about the same time as without them", async () => {
    const withoutInterviews = await fastestMs("/api/applications?limit=200");
    const withInterviews = await fastestMs("/api/applications?include=interviews&limit=200");
    expect(withInterviews).toBeLessThan(withoutInterviews * 3 + 300);
  });
});
