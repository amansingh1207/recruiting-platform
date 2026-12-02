import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import { ACME_ADMIN, CORE_URL, NORTHWIND_ADMIN, authHeader, login, queryDb } from "./helpers.js";

interface RankedRow {
  rank: number;
  application_id: string;
  candidate_id: string;
  name: string;
  score: number;
  reason: string;
  method: string;
  stage: string | null;
}

// GET /api/jobs/:id/ranking (#96): a recruiter's view of a job's top
// applicants, ranked by rankApplicants, each with a reason from their resume.
describe("job ranking endpoint", () => {
  let token: string;
  let jobId: string;

  beforeAll(async () => {
    token = await login(NORTHWIND_ADMIN);
    // The Northwind job with the most applications.
    jobId = queryDb(
      `SELECT a.job_id FROM applications a JOIN companies co ON co.id = a.company_id
       WHERE co.name = 'Northwind Talent'
       GROUP BY a.job_id ORDER BY count(*) DESC, a.job_id LIMIT 1`,
    );
  });

  function ranking(id: string, query = "", as = token) {
    return request(CORE_URL).get(`/api/jobs/${id}/ranking${query}`).set(authHeader(as));
  }

  it("returns the job's top applicants best first, each with a reason from their resume", async () => {
    const response = await ranking(jobId, "?top=5");
    expect(response.status).toBe(200);
    expect(response.body.job.id).toBe(jobId);
    expect(response.body.top).toBe(5);

    const rows = response.body.ranking as RankedRow[];
    expect(rows).toHaveLength(5);
    expect(rows.map((row) => row.rank)).toEqual([1, 2, 3, 4, 5]);
    for (let i = 1; i < rows.length; i++) {
      expect(rows[i].score).toBeLessThanOrEqual(rows[i - 1].score);
    }

    for (const row of rows) {
      expect(row.score).toBeGreaterThanOrEqual(0);
      expect(row.score).toBeLessThanOrEqual(1);
      expect(["llm", "cosine"]).toContain(row.method);
      const resume = queryDb(
        `SELECT c.resume_text FROM applications a JOIN candidates c ON c.id = a.candidate_id
         WHERE a.id = '${row.application_id}' AND a.job_id = '${jobId}'`,
      );
      expect(resume.includes(row.reason)).toBe(true);
    }
  });

  it("answers 404 for another company's job and for a malformed id", async () => {
    const acmeToken = await login(ACME_ADMIN);
    const asAcme = await ranking(jobId, "", acmeToken);
    expect(asAcme.status).toBe(404);
    expect(asAcme.body).toEqual({ error: { code: "NOT_FOUND", message: "job not found" } });

    const malformed = await ranking("not-a-uuid");
    expect(malformed.status).toBe(404);
  });

  it("answers 400 for a top that is not a whole number from 1 to 50", async () => {
    for (const top of ["0", "51", "abc", "2.5"]) {
      const response = await ranking(jobId, `?top=${top}`);
      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe("VALIDATION");
    }
  });

  it("ranks a new applicant at once, where their resume puts them", async () => {
    const job = JSON.parse(
      queryDb(`SELECT json_build_object('title', title, 'description', description) FROM jobs WHERE id = '${jobId}'`),
    ) as { title: string; description: string };
    const email = `ranking.${Date.now()}@example.test`;

    // A resume that repeats the job's own wording fits it better than anyone.
    const applied = await request(CORE_URL)
      .post("/public/apply")
      .send({
        job_id: jobId,
        name: "Ranking Newcomer",
        email,
        resume_text: `${job.title}. ${job.description}`,
      });
    expect(applied.status).toBe(201);

    const response = await ranking(jobId, "?top=50");
    expect(response.status).toBe(200);
    const rows = response.body.ranking as RankedRow[];
    const newcomer = rows.find((row) => row.application_id === applied.body.id);
    expect(newcomer).toBeDefined();
    // Under the keyword ranking nobody can beat a resume that is the job text
    // itself. Earlier runs may have left equal resumes, so the newcomer ties
    // for the top score instead of being exactly first.
    if (newcomer!.method === "cosine") {
      expect(newcomer!.score).toBe(rows[0].score);
    }
  });
});
