import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import { CORE_URL, NORTHWIND_ADMIN, login, authHeader } from "./helpers.js";

// Candidate accounts (#94): sign-up, login and /public/candidate/me, and
// candidate tokens kept out of the recruiter /api routes.
describe("candidate accounts", () => {
  const tag = `cand${Date.now()}`;
  const email = `${tag}@example.test`;
  const password = "correct-horse";
  let candidateToken: string;

  beforeAll(async () => {
    const response = await request(CORE_URL)
      .post("/public/candidate/signup")
      .send({ name: "Asha Verma", email, password });
    expect(response.status).toBe(201);
    candidateToken = response.body.token as string;
  });

  it("signs up a candidate and returns a candidate token", async () => {
    expect(typeof candidateToken).toBe("string");
    const payload = JSON.parse(Buffer.from(candidateToken.split(".")[1], "base64url").toString("utf8"));
    expect(payload.role).toBe("candidate");
    expect(payload.company_id ?? null).toBeNull();
  });

  it("rejects a second sign-up with the same email, whatever its case", async () => {
    const response = await request(CORE_URL)
      .post("/public/candidate/signup")
      .send({ name: "Someone Else", email: email.toUpperCase(), password });
    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe("CONFLICT");
  });

  it("rejects a sign-up with a missing name, a bad email or a short password", async () => {
    for (const body of [
      { name: "", email: `${tag}.a@example.test`, password },
      { name: "Asha", email: "not-an-email", password },
      { name: "Asha", email: `${tag}.b@example.test`, password: "short" },
    ]) {
      const response = await request(CORE_URL).post("/public/candidate/signup").send(body);
      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe("VALIDATION");
    }
  });

  it("logs a candidate in with the right password only", async () => {
    const ok = await request(CORE_URL).post("/public/candidate/login").send({ email, password });
    expect(ok.status).toBe(200);
    expect(typeof ok.body.token).toBe("string");

    const wrong = await request(CORE_URL).post("/public/candidate/login").send({ email, password: "wrong-password" });
    expect(wrong.status).toBe(401);
    expect(wrong.body.error.code).toBe("UNAUTHENTICATED");
  });

  it("returns the candidate's name and email from /public/candidate/me", async () => {
    const response = await request(CORE_URL).get("/public/candidate/me").set(authHeader(candidateToken));
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ name: "Asha Verma", email });
  });

  it("answers 401 on /public/candidate/me without a candidate token", async () => {
    const none = await request(CORE_URL).get("/public/candidate/me");
    expect(none.status).toBe(401);

    const invalid = await request(CORE_URL).get("/public/candidate/me").set(authHeader("not-a-token"));
    expect(invalid.status).toBe(401);

    const recruiterToken = await login(NORTHWIND_ADMIN);
    const recruiter = await request(CORE_URL).get("/public/candidate/me").set(authHeader(recruiterToken));
    expect(recruiter.status).toBe(401);
  });

  it("keeps candidate tokens out of recruiter /api routes", async () => {
    for (const path of ["/api/jobs", "/api/candidates", "/api/applications"]) {
      const response = await request(CORE_URL).get(path).set(authHeader(candidateToken));
      expect(response.status).toBe(403);
      expect(response.body.error.code).toBe("FORBIDDEN");
    }
  });
});
