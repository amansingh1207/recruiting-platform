import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import { CORE_URL, NORTHWIND_ADMIN, login, authHeader } from "./helpers.js";

// Seeded recruiters (db/seed.ts); the plan's cross-company case is phrased as
// "a recruiter from company A", so scoping is checked with recruiter tokens.
const NORTHWIND_RECRUITER = { email: "recruiter1@northwind.test", password: "password123" };
const ACME_RECRUITER = { email: "recruiter1@acme.test", password: "password123" };

// A well-formed uuid that no seeded or created candidate uses.
const UNKNOWN_CANDIDATE_ID = "00000000-0000-4000-8000-000000000000";

// Each test tags its own fresh candidate, so reruns against the same seeded
// database never see tags left behind by an earlier run.
async function createCandidate(token: string): Promise<string> {
  const suffix = `${Date.now()}.${Math.random().toString(36).slice(2, 8)}`;
  const response = await request(CORE_URL)
    .post("/api/candidates")
    .set(authHeader(token))
    .send({ name: "Tag Candidate", email: `tag.candidate.${suffix}@example.test` });
  expect(response.status).toBe(201);
  return response.body.id as string;
}

function tagsPath(candidateId: string): string {
  return `/api/candidates/${candidateId}/tags`;
}

function tagPath(candidateId: string, tag: string): string {
  return `${tagsPath(candidateId)}/${encodeURIComponent(tag)}`;
}

describe("candidate tags", () => {
  let token: string;

  beforeAll(async () => {
    token = await login(NORTHWIND_ADMIN);
  });

  describe("POST /api/candidates/:id/tags", () => {
    it("adds a tag and returns it", async () => {
      const candidateId = await createCandidate(token);
      const response = await request(CORE_URL)
        .post(tagsPath(candidateId))
        .set(authHeader(token))
        .send({ tag: "python" });
      expect(response.status).toBe(201);
      expect(response.body).toEqual({ tag: "python" });
    });

    it("trims surrounding spaces before storing the tag", async () => {
      const candidateId = await createCandidate(token);
      const response = await request(CORE_URL)
        .post(tagsPath(candidateId))
        .set(authHeader(token))
        .send({ tag: "  referral  " });
      expect(response.status).toBe(201);
      expect(response.body).toEqual({ tag: "referral" });

      const list = await request(CORE_URL).get(tagsPath(candidateId)).set(authHeader(token));
      expect(list.body).toEqual({ tags: ["referral"] });
    });

    it("accepts a tag of exactly 30 characters", async () => {
      const candidateId = await createCandidate(token);
      const tag = "a".repeat(30);
      const response = await request(CORE_URL).post(tagsPath(candidateId)).set(authHeader(token)).send({ tag });
      expect(response.status).toBe(201);
      expect(response.body).toEqual({ tag });
    });

    it("rejects a tag of 31 characters", async () => {
      const candidateId = await createCandidate(token);
      const response = await request(CORE_URL)
        .post(tagsPath(candidateId))
        .set(authHeader(token))
        .send({ tag: "a".repeat(31) });
      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe("VALIDATION");
      expect(typeof response.body.error.message).toBe("string");
    });

    it("rejects a body without a tag", async () => {
      const candidateId = await createCandidate(token);
      const response = await request(CORE_URL).post(tagsPath(candidateId)).set(authHeader(token)).send({});
      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe("VALIDATION");
    });

    it("rejects an empty tag", async () => {
      const candidateId = await createCandidate(token);
      const response = await request(CORE_URL)
        .post(tagsPath(candidateId))
        .set(authHeader(token))
        .send({ tag: "" });
      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe("VALIDATION");
    });

    it("rejects a whitespace-only tag", async () => {
      const candidateId = await createCandidate(token);
      const response = await request(CORE_URL)
        .post(tagsPath(candidateId))
        .set(authHeader(token))
        .send({ tag: "   " });
      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe("VALIDATION");
    });

    it("rejects a tag that is not a string", async () => {
      const candidateId = await createCandidate(token);
      const response = await request(CORE_URL)
        .post(tagsPath(candidateId))
        .set(authHeader(token))
        .send({ tag: 42 });
      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe("VALIDATION");
    });

    it("rejects a JSON null body", async () => {
      const candidateId = await createCandidate(token);
      const response = await request(CORE_URL)
        .post(tagsPath(candidateId))
        .set(authHeader(token))
        .set("content-type", "application/json")
        .send("null");
      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe("VALIDATION");
    });

    it("treats adding the same tag twice as a no-op", async () => {
      const candidateId = await createCandidate(token);
      const first = await request(CORE_URL)
        .post(tagsPath(candidateId))
        .set(authHeader(token))
        .send({ tag: "python" });
      const second = await request(CORE_URL)
        .post(tagsPath(candidateId))
        .set(authHeader(token))
        .send({ tag: "python" });
      expect(first.status).toBe(201);
      expect(second.status).toBe(201);
      expect(second.body).toEqual({ tag: "python" });

      const list = await request(CORE_URL).get(tagsPath(candidateId)).set(authHeader(token));
      expect(list.body).toEqual({ tags: ["python"] });
    });

    it("treats tags that differ only in case as different tags", async () => {
      const candidateId = await createCandidate(token);
      await request(CORE_URL).post(tagsPath(candidateId)).set(authHeader(token)).send({ tag: "python" });
      await request(CORE_URL).post(tagsPath(candidateId)).set(authHeader(token)).send({ tag: "Python" });

      const list = await request(CORE_URL).get(tagsPath(candidateId)).set(authHeader(token));
      expect(list.body).toEqual({ tags: ["python", "Python"] });
    });

    it("answers 404 for an unknown candidate", async () => {
      const response = await request(CORE_URL)
        .post(tagsPath(UNKNOWN_CANDIDATE_ID))
        .set(authHeader(token))
        .send({ tag: "python" });
      expect(response.status).toBe(404);
      expect(response.body.error.code).toBe("NOT_FOUND");
    });

    it("answers 404 for a malformed candidate id", async () => {
      const response = await request(CORE_URL)
        .post(tagsPath("not-a-uuid"))
        .set(authHeader(token))
        .send({ tag: "python" });
      expect(response.status).toBe(404);
      expect(response.body.error.code).toBe("NOT_FOUND");
    });

    it("answers 401 without a token", async () => {
      const candidateId = await createCandidate(token);
      const response = await request(CORE_URL).post(tagsPath(candidateId)).send({ tag: "python" });
      expect(response.status).toBe(401);
      expect(response.body.error.code).toBe("UNAUTHENTICATED");
    });
  });

  describe("GET /api/candidates/:id/tags", () => {
    it("returns an empty list for a candidate without tags", async () => {
      const candidateId = await createCandidate(token);
      const response = await request(CORE_URL).get(tagsPath(candidateId)).set(authHeader(token));
      expect(response.status).toBe(200);
      expect(response.body).toEqual({ tags: [] });
    });

    it("returns every tag in the order they were added", async () => {
      const candidateId = await createCandidate(token);
      for (const tag of ["referral", "python", "senior"]) {
        await request(CORE_URL).post(tagsPath(candidateId)).set(authHeader(token)).send({ tag });
      }
      const response = await request(CORE_URL).get(tagsPath(candidateId)).set(authHeader(token));
      expect(response.status).toBe(200);
      expect(response.body).toEqual({ tags: ["referral", "python", "senior"] });
    });

    it("answers 404 for an unknown candidate", async () => {
      const response = await request(CORE_URL).get(tagsPath(UNKNOWN_CANDIDATE_ID)).set(authHeader(token));
      expect(response.status).toBe(404);
      expect(response.body.error.code).toBe("NOT_FOUND");
    });

    it("answers 404 for a malformed candidate id", async () => {
      const response = await request(CORE_URL).get(tagsPath("not-a-uuid")).set(authHeader(token));
      expect(response.status).toBe(404);
      expect(response.body.error.code).toBe("NOT_FOUND");
    });

    it("answers 401 without a token", async () => {
      const candidateId = await createCandidate(token);
      const response = await request(CORE_URL).get(tagsPath(candidateId));
      expect(response.status).toBe(401);
      expect(response.body.error.code).toBe("UNAUTHENTICATED");
    });
  });

  describe("DELETE /api/candidates/:id/tags/:tag", () => {
    it("removes an existing tag", async () => {
      const candidateId = await createCandidate(token);
      await request(CORE_URL).post(tagsPath(candidateId)).set(authHeader(token)).send({ tag: "python" });
      await request(CORE_URL).post(tagsPath(candidateId)).set(authHeader(token)).send({ tag: "referral" });

      const response = await request(CORE_URL).delete(tagPath(candidateId, "python")).set(authHeader(token));
      expect(response.status).toBe(204);

      const list = await request(CORE_URL).get(tagsPath(candidateId)).set(authHeader(token));
      expect(list.body).toEqual({ tags: ["referral"] });
    });

    it("answers 404 for a tag the candidate does not have", async () => {
      const candidateId = await createCandidate(token);
      const response = await request(CORE_URL).delete(tagPath(candidateId, "python")).set(authHeader(token));
      expect(response.status).toBe(404);
      expect(response.body.error.code).toBe("NOT_FOUND");
    });

    it("answers 404 when the same tag is deleted twice", async () => {
      const candidateId = await createCandidate(token);
      await request(CORE_URL).post(tagsPath(candidateId)).set(authHeader(token)).send({ tag: "python" });
      const first = await request(CORE_URL).delete(tagPath(candidateId, "python")).set(authHeader(token));
      const second = await request(CORE_URL).delete(tagPath(candidateId, "python")).set(authHeader(token));
      expect(first.status).toBe(204);
      expect(second.status).toBe(404);
      expect(second.body.error.code).toBe("NOT_FOUND");
    });

    it("rejects a tag of 31 characters", async () => {
      const candidateId = await createCandidate(token);
      const response = await request(CORE_URL)
        .delete(tagPath(candidateId, "a".repeat(31)))
        .set(authHeader(token));
      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe("VALIDATION");
    });

    it("answers 404 for an unknown candidate", async () => {
      const response = await request(CORE_URL)
        .delete(tagPath(UNKNOWN_CANDIDATE_ID, "python"))
        .set(authHeader(token));
      expect(response.status).toBe(404);
      expect(response.body.error.code).toBe("NOT_FOUND");
    });

    it("answers 404 for a malformed candidate id", async () => {
      const response = await request(CORE_URL).delete(tagPath("not-a-uuid", "python")).set(authHeader(token));
      expect(response.status).toBe(404);
      expect(response.body.error.code).toBe("NOT_FOUND");
    });

    it("answers 401 without a token", async () => {
      const candidateId = await createCandidate(token);
      await request(CORE_URL).post(tagsPath(candidateId)).set(authHeader(token)).send({ tag: "python" });
      const response = await request(CORE_URL).delete(tagPath(candidateId, "python"));
      expect(response.status).toBe(401);
      expect(response.body.error.code).toBe("UNAUTHENTICATED");
    });
  });

  describe("company scoping", () => {
    let northwindRecruiterToken: string;
    let acmeToken: string;
    let acmeCandidateId: string;

    beforeAll(async () => {
      northwindRecruiterToken = await login(NORTHWIND_RECRUITER);
      acmeToken = await login(ACME_RECRUITER);
      acmeCandidateId = await createCandidate(acmeToken);
      const added = await request(CORE_URL)
        .post(tagsPath(acmeCandidateId))
        .set(authHeader(acmeToken))
        .send({ tag: "python" });
      expect(added.status).toBe(201);
    });

    it("hides another company's candidate tags from GET", async () => {
      const response = await request(CORE_URL)
        .get(tagsPath(acmeCandidateId))
        .set(authHeader(northwindRecruiterToken));
      expect(response.status).toBe(404);
      expect(response.body.error.code).toBe("NOT_FOUND");
    });

    it("refuses to add a tag to another company's candidate", async () => {
      const response = await request(CORE_URL)
        .post(tagsPath(acmeCandidateId))
        .set(authHeader(northwindRecruiterToken))
        .send({ tag: "referral" });
      expect(response.status).toBe(404);
      expect(response.body.error.code).toBe("NOT_FOUND");
    });

    it("refuses to delete a tag from another company's candidate", async () => {
      const response = await request(CORE_URL)
        .delete(tagPath(acmeCandidateId, "python"))
        .set(authHeader(northwindRecruiterToken));
      expect(response.status).toBe(404);
      expect(response.body.error.code).toBe("NOT_FOUND");
    });

    it("leaves the other company's tags untouched", async () => {
      const response = await request(CORE_URL).get(tagsPath(acmeCandidateId)).set(authHeader(acmeToken));
      expect(response.status).toBe(200);
      expect(response.body).toEqual({ tags: ["python"] });
    });
  });
});
