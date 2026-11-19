import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import { CORE_URL, NORTHWIND_ADMIN, login, authHeader, queryDb } from "./helpers.js";

// GET /api/candidates pages with limit/offset. The seed inserts candidates in
// batches, so large groups share one created_at; without a unique ORDER BY a
// candidate can appear on two pages or on none.
describe("candidates paging", () => {
  const companyOf = "(SELECT company_id FROM users WHERE email = 'admin@northwind.test')";
  let token: string;

  beforeAll(async () => {
    token = await login(NORTHWIND_ADMIN);
  });

  it("seeds candidates that share a created_at", () => {
    // Guards the next test: it only proves something while ties exist.
    const largestTie = Number(
      queryDb(
        `SELECT count(*) FROM candidates WHERE company_id = ${companyOf} GROUP BY created_at ORDER BY count(*) DESC LIMIT 1`,
      ),
    );
    expect(largestTie).toBeGreaterThan(200);
  });

  it("pages through every candidate exactly once", async () => {
    const total = Number(queryDb(`SELECT count(*) FROM candidates WHERE company_id = ${companyOf}`));
    const pageSize = 200;
    const ids: string[] = [];
    for (let offset = 0; offset < total + pageSize; offset += pageSize) {
      const response = await request(CORE_URL)
        .get(`/api/candidates?limit=${pageSize}&offset=${offset}`)
        .set(authHeader(token));
      expect(response.status).toBe(200);
      ids.push(...(response.body as { id: string }[]).map((candidate) => candidate.id));
    }
    expect(total).toBeGreaterThan(pageSize);
    expect(ids.length).toBe(total);
    expect(new Set(ids).size).toBe(total);
  });

  it("keeps the order the same between two reads of a page", async () => {
    const read = async () => {
      const response = await request(CORE_URL)
        .get("/api/candidates?limit=50&offset=100")
        .set(authHeader(token));
      expect(response.status).toBe(200);
      return (response.body as { id: string }[]).map((candidate) => candidate.id);
    };
    expect(await read()).toEqual(await read());
  });
});
