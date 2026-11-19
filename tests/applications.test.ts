import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import { randomUUID } from "node:crypto";
import { CORE_URL, NORTHWIND_ADMIN, login, authHeader, queryDb } from "./helpers.js";

describe("applications", () => {
  let token: string;
  let sampleApplicationId: string;

  beforeAll(async () => {
    token = await login(NORTHWIND_ADMIN);
    const list = await request(CORE_URL).get("/api/applications?limit=1").set(authHeader(token));
    sampleApplicationId = list.body[0].id as string;
  });

  it("lists applications for the authenticated company", async () => {
    const response = await request(CORE_URL).get("/api/applications").set(authHeader(token));
    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });

  it("respects the limit parameter", async () => {
    const response = await request(CORE_URL).get("/api/applications?limit=4").set(authHeader(token));
    expect(response.status).toBe(200);
    expect(response.body.length).toBeLessThanOrEqual(4);
  });

  it("filters by stage", async () => {
    const response = await request(CORE_URL)
      .get("/api/applications?stage=applied&limit=20")
      .set(authHeader(token));
    expect(response.status).toBe(200);
    for (const application of response.body as { stage: string }[]) {
      expect(application.stage).toBe("applied");
    }
  });

  it("filters by stage and limit together", async () => {
    const response = await request(CORE_URL)
      .get("/api/applications?stage=applied&limit=3")
      .set(authHeader(token));
    expect(response.body.length).toBeLessThanOrEqual(3);
    for (const application of response.body as { stage: string }[]) {
      expect(application.stage).toBe("applied");
    }
  });

  it("updates the stage of an application", async () => {
    const response = await request(CORE_URL)
      .patch(`/api/applications/${sampleApplicationId}`)
      .set(authHeader(token))
      .send({ stage: "screening" });
    expect(response.status).toBe(200);
    expect(response.body.stage).toBe("screening");
  });

  it("rejects a stage transition without a stage", async () => {
    const response = await request(CORE_URL)
      .patch(`/api/applications/${sampleApplicationId}`)
      .set(authHeader(token))
      .send({});
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("VALIDATION");
  });

  it("returns not found for an unknown application id", async () => {
    const response = await request(CORE_URL)
      .patch(`/api/applications/${randomUUID()}`)
      .set(authHeader(token))
      .send({ stage: "screening" });
    expect(response.status).toBe(404);
  });

  it("includes each application's interviews when asked", async () => {
    const response = await request(CORE_URL)
      .get("/api/applications?include=interviews")
      .set(authHeader(token));
    expect(response.status).toBe(200);

    const applications = response.body as { id: string; interviews: { id: string; application_id: string }[] }[];
    expect(applications.length).toBeGreaterThan(0);
    for (const application of applications) {
      expect(Array.isArray(application.interviews)).toBe(true);
      for (const interview of application.interviews) {
        expect(interview.application_id).toBe(application.id);
      }
    }

    const ids = applications.map((application) => `'${application.id}'`).join(",");
    const expectedCount = Number(queryDb(`SELECT count(*) FROM interviews WHERE application_id IN (${ids})`));
    const returnedCount = applications.reduce((sum, application) => sum + application.interviews.length, 0);
    expect(returnedCount).toBe(expectedCount);
  });
});

describe("application detail", () => {
  let token: string;
  let applicationId: string;

  beforeAll(async () => {
    token = await login(NORTHWIND_ADMIN);
    const list = await request(CORE_URL).get("/api/applications?limit=1").set(authHeader(token));
    applicationId = list.body[0].id as string;
  });

  it("returns the application with its candidate, job and notes newest first", async () => {
    const older = await request(CORE_URL)
      .post(`/api/applications/${applicationId}/notes`)
      .set(authHeader(token))
      .send({ body: "Detail test: older note" });
    expect(older.status).toBe(201);
    const newer = await request(CORE_URL)
      .post(`/api/applications/${applicationId}/notes`)
      .set(authHeader(token))
      .send({ body: "Detail test: newer note" });
    expect(newer.status).toBe(201);

    const response = await request(CORE_URL).get(`/api/applications/${applicationId}`).set(authHeader(token));
    expect(response.status).toBe(200);

    const body = response.body;
    expect(body.id).toBe(applicationId);
    expect(typeof body.stage).toBe("string");
    expect(body.candidate.id).toBe(body.candidate_id);
    expect(typeof body.candidate.name).toBe("string");
    expect(typeof body.candidate.email).toBe("string");
    expect(body.job.id).toBe(body.job_id);
    expect(typeof body.job.title).toBe("string");

    const notes = body.notes as { id: string; application_id: string; created_at: string }[];
    expect(notes[0].id).toBe(newer.body.id);
    expect(notes[1].id).toBe(older.body.id);
    for (const note of notes) {
      expect(note.application_id).toBe(applicationId);
    }
    for (let index = 1; index < notes.length; index += 1) {
      expect(Date.parse(notes[index - 1].created_at)).toBeGreaterThanOrEqual(Date.parse(notes[index].created_at));
    }
  });

  it("answers 404 for another company's application", async () => {
    const acmeApplicationId = queryDb(
      "SELECT a.id FROM applications a JOIN companies c ON c.id = a.company_id WHERE c.name = 'Acme Hiring' LIMIT 1",
    );
    expect(acmeApplicationId).not.toBe("");

    const response = await request(CORE_URL).get(`/api/applications/${acmeApplicationId}`).set(authHeader(token));
    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe("NOT_FOUND");
  });

  it("answers 404 for an unknown application id", async () => {
    const response = await request(CORE_URL).get(`/api/applications/${randomUUID()}`).set(authHeader(token));
    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe("NOT_FOUND");
  });

  it("requires a token to read an application", async () => {
    const response = await request(CORE_URL).get(`/api/applications/${applicationId}`);
    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe("UNAUTHENTICATED");
  });
});

describe("applications by job", () => {
  const companyOf = "(SELECT company_id FROM users WHERE email = 'admin@northwind.test')";
  let token: string;
  let jobId: string;

  beforeAll(async () => {
    token = await login(NORTHWIND_ADMIN);
    jobId = queryDb(
      `SELECT job_id FROM applications WHERE company_id = ${companyOf} GROUP BY job_id ORDER BY count(*) DESC LIMIT 1`,
    );
  });

  it("filters applications by job_id", async () => {
    const response = await request(CORE_URL)
      .get(`/api/applications?job_id=${jobId}&limit=200`)
      .set(authHeader(token));
    expect(response.status).toBe(200);
    const applications = response.body as { job_id: string }[];
    expect(applications.length).toBeGreaterThan(0);
    for (const application of applications) {
      expect(application.job_id).toBe(jobId);
    }
  });

  it("combines job_id with stage", async () => {
    // A stage this job really has, so the check cannot pass on an empty list.
    const [stage, count] = queryDb(
      `SELECT stage || '|' || count(*) FROM applications WHERE company_id = ${companyOf} AND job_id = '${jobId}' GROUP BY stage ORDER BY count(*) LIMIT 1`,
    ).split("|");
    const response = await request(CORE_URL)
      .get(`/api/applications?job_id=${jobId}&stage=${stage}&limit=200`)
      .set(authHeader(token));
    expect(response.status).toBe(200);
    const applications = response.body as { job_id: string; stage: string }[];
    expect(applications.length).toBe(Number(count));
    for (const application of applications) {
      expect(application.job_id).toBe(jobId);
      expect(application.stage).toBe(stage);
    }
  });

  it("returns an empty list for another company's job_id", async () => {
    const otherJobId = queryDb(`SELECT id FROM jobs WHERE company_id <> ${companyOf} LIMIT 1`);
    const response = await request(CORE_URL)
      .get(`/api/applications?job_id=${otherJobId}`)
      .set(authHeader(token));
    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });

  it("rejects an invalid job_id", async () => {
    const response = await request(CORE_URL)
      .get("/api/applications?job_id=not-a-uuid")
      .set(authHeader(token));
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("VALIDATION");
  });

  it("includes the candidate name and email on each application", async () => {
    const response = await request(CORE_URL).get("/api/applications?limit=20").set(authHeader(token));
    expect(response.status).toBe(200);
    const applications = response.body as { candidate_name: string; candidate_email: string }[];
    expect(applications.length).toBeGreaterThan(0);
    for (const application of applications) {
      expect(typeof application.candidate_name).toBe("string");
      expect(application.candidate_name.length).toBeGreaterThan(0);
      expect(typeof application.candidate_email).toBe("string");
      expect(application.candidate_email.length).toBeGreaterThan(0);
    }
  });

  it("pages through a job without repeating or skipping an application", async () => {
    const total = Number(
      queryDb(`SELECT count(*) FROM applications WHERE company_id = ${companyOf} AND job_id = '${jobId}'`),
    );
    const pageSize = 100;
    const ids: string[] = [];
    for (let offset = 0; offset < total + pageSize; offset += pageSize) {
      const response = await request(CORE_URL)
        .get(`/api/applications?job_id=${jobId}&limit=${pageSize}&offset=${offset}`)
        .set(authHeader(token));
      expect(response.status).toBe(200);
      ids.push(...(response.body as { id: string }[]).map((application) => application.id));
    }
    // Seeded rows share created_at in batches, so this needs a stable order.
    expect(total).toBeGreaterThan(pageSize);
    expect(ids.length).toBe(total);
    expect(new Set(ids).size).toBe(total);
  });
});
