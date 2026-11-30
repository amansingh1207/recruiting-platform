import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import { ACME_ADMIN, CORE_URL, NORTHWIND_ADMIN, login, authHeader } from "./helpers.js";

describe("candidates", () => {
  let token: string;
  let acmeToken: string;

  beforeAll(async () => {
    token = await login(NORTHWIND_ADMIN);
    acmeToken = await login(ACME_ADMIN);
  });

  it("lists candidates for the authenticated company", async () => {
    const response = await request(CORE_URL).get("/api/candidates").set(authHeader(token));
    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });

  it("respects the limit parameter", async () => {
    const response = await request(CORE_URL).get("/api/candidates?limit=5").set(authHeader(token));
    expect(response.status).toBe(200);
    expect(response.body.length).toBeLessThanOrEqual(5);
  });

  it("respects the offset parameter", async () => {
    const response = await request(CORE_URL).get("/api/candidates?limit=3&offset=2").set(authHeader(token));
    expect(response.status).toBe(200);
    expect(response.body.length).toBe(3);
  });

  it("creates a candidate", async () => {
    const response = await request(CORE_URL)
      .post("/api/candidates")
      .set(authHeader(token))
      .send({ name: "Test Candidate", email: "test.candidate@example.test" });
    expect(response.status).toBe(201);
    expect(response.body.name).toBe("Test Candidate");
    expect(response.body.email).toBe("test.candidate@example.test");
  });

  it("rejects a candidate without name or email", async () => {
    const response = await request(CORE_URL).post("/api/candidates").set(authHeader(token)).send({});
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("VALIDATION");
  });

  it("fetches a created candidate by id", async () => {
    const created = await request(CORE_URL)
      .post("/api/candidates")
      .set(authHeader(token))
      .send({ name: "Fetch Me", email: "fetch.me@example.test" });
    const fetched = await request(CORE_URL).get(`/api/candidates/${created.body.id}`).set(authHeader(token));
    expect(fetched.status).toBe(200);
    expect(fetched.body.email).toBe("fetch.me@example.test");
  });

  it("does not let one company read another company's candidate", async () => {
    const listed = await request(CORE_URL).get("/api/candidates?limit=1").set(authHeader(token));
    expect(listed.status).toBe(200);
    const candidate = listed.body[0] as { id: string; email: string };

    // Before the fix this returned 200 with the Northwind candidate's profile.
    const asAcme = await request(CORE_URL)
      .get(`/api/candidates/${candidate.id}`)
      .set(authHeader(acmeToken));
    expect(asAcme.status).toBe(404);
    expect(asAcme.body).toEqual({
      error: { code: "NOT_FOUND", message: "candidate not found" },
    });

    // The owning company still reads its own candidate.
    const asNorthwind = await request(CORE_URL)
      .get(`/api/candidates/${candidate.id}`)
      .set(authHeader(token));
    expect(asNorthwind.status).toBe(200);
    expect(asNorthwind.body.email).toBe(candidate.email);
  });

  it("answers 404 for a malformed candidate id", async () => {
    const response = await request(CORE_URL)
      .get("/api/candidates/not-a-uuid")
      .set(authHeader(token));
    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe("NOT_FOUND");
  });
});

describe("candidate search", () => {
  let token: string;
  let acmeToken: string;

  beforeAll(async () => {
    token = await login(NORTHWIND_ADMIN);
    acmeToken = await login(ACME_ADMIN);
  });

  function search(q: string, as = token) {
    return request(CORE_URL).get(`/api/candidates/search?q=${encodeURIComponent(q)}`).set(authHeader(as));
  }

  it("answers a search containing an apostrophe", async () => {
    const response = await search("o'brien");
    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });

  it("answers a search containing LIKE wildcards", async () => {
    for (const q of ["100%", "first_name"]) {
      const response = await search(q);
      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
    }
  });

  it("does not let the search text change the query", async () => {
    // Before the fix this closed the string literal and matched every candidate,
    // whatever their company, or failed with a syntax error.
    const response = await search("' OR '1'='1");
    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });

  it("still matches name, email and resume text", async () => {
    const byName = await search("Priya");
    expect(byName.status).toBe(200);
    expect(byName.body.map((c: { email: string }) => c.email)).toContain("priya.raman@example.test");

    const byResume = await search("talent acquisition");
    expect(byResume.status).toBe(200);
    expect(byResume.body.map((c: { email: string }) => c.email)).toContain("priya.raman@example.test");
  });

  it("never returns another company's candidates", async () => {
    // candidate1 belongs to Acme in the seed.
    const asAcme = await search("candidate1@example.test", acmeToken);
    expect(asAcme.status).toBe(200);
    expect(asAcme.body.map((c: { email: string }) => c.email)).toContain("candidate1@example.test");

    const asNorthwind = await search("candidate1@example.test");
    expect(asNorthwind.status).toBe(200);
    expect(asNorthwind.body).toEqual([]);
  });

  it("treats %, _ and \\ in the search text literally", async () => {
    // Each case pairs a candidate whose name holds the text with a decoy that a
    // LIKE pattern would also (or instead) match if the text acted as a wildcard.
    const tag = `m3r3${Date.now()}`;
    const cases = [
      { q: `${tag} 100%`, match: `${tag} 100%`, decoy: `${tag} 1000` },
      { q: `${tag} a_b`, match: `${tag} a_b`, decoy: `${tag} axb` },
      { q: `${tag} c\\d`, match: `${tag} c\\d`, decoy: `${tag} cd` },
    ];

    for (const [index, { q, match, decoy }] of cases.entries()) {
      const matchEmail = `${tag}.match${index}@example.test`;
      const decoyEmail = `${tag}.decoy${index}@example.test`;
      for (const [name, email] of [
        [match, matchEmail],
        [decoy, decoyEmail],
      ]) {
        const created = await request(CORE_URL)
          .post("/api/candidates")
          .set(authHeader(token))
          .send({ name, email });
        expect(created.status).toBe(201);
      }

      const response = await search(q);
      expect(response.status).toBe(200);
      const emails = response.body.map((c: { email: string }) => c.email);
      expect(emails).toContain(matchEmail);
      expect(emails).not.toContain(decoyEmail);
    }
  });
});
