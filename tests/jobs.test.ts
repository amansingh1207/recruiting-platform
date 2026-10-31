import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import { CORE_URL, NORTHWIND_ADMIN, ACME_ADMIN, login, authHeader } from "./helpers.js";

const UNKNOWN_JOB_ID = "00000000-0000-4000-8000-000000000000";

async function createJob(token: string, title: string): Promise<string> {
  const response = await request(CORE_URL).post("/api/jobs").set(authHeader(token)).send({ title });
  expect(response.status).toBe(201);
  return response.body.id as string;
}

// Pages through the whole list, so a job this run created is found however many
// jobs earlier runs left behind (the list is oldest first, at most 200 a page).
async function listAllJobs(token: string, filter = ""): Promise<{ id: string; status: string }[]> {
  const jobs: { id: string; status: string }[] = [];
  for (let offset = 0; ; offset += 200) {
    const response = await request(CORE_URL)
      .get(`/api/jobs?${filter}limit=200&offset=${offset}`)
      .set(authHeader(token));
    expect(response.status).toBe(200);
    const page = response.body as { id: string; status: string }[];
    jobs.push(...page);
    if (page.length < 200) {
      return jobs;
    }
  }
}

async function setStatus(token: string, id: string, status: unknown): Promise<request.Response> {
  return request(CORE_URL).patch(`/api/jobs/${id}`).set(authHeader(token)).send({ status });
}

describe("jobs", () => {
  let token: string;

  beforeAll(async () => {
    token = await login(NORTHWIND_ADMIN);
  });

  it("lists jobs for the authenticated company", async () => {
    const response = await request(CORE_URL).get("/api/jobs").set(authHeader(token));
    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });

  it("respects the limit parameter", async () => {
    const response = await request(CORE_URL).get("/api/jobs?limit=3").set(authHeader(token));
    expect(response.status).toBe(200);
    expect(response.body.length).toBeLessThanOrEqual(3);
  });

  it("creates a job with default status and headcount", async () => {
    const response = await request(CORE_URL)
      .post("/api/jobs")
      .set(authHeader(token))
      .send({ title: "Platform Engineer" });
    expect(response.status).toBe(201);
    expect(response.body.title).toBe("Platform Engineer");
    expect(response.body.status).toBe("open");
    expect(response.body.headcount).toBe(1);
  });

  it("creates a job with explicit status and headcount", async () => {
    const response = await request(CORE_URL)
      .post("/api/jobs")
      .set(authHeader(token))
      .send({ title: "Staff Engineer", status: "closed", headcount: 3 });
    expect(response.status).toBe(201);
    expect(response.body.status).toBe("closed");
    expect(response.body.headcount).toBe(3);
  });

  it("rejects a job without a title", async () => {
    const response = await request(CORE_URL).post("/api/jobs").set(authHeader(token)).send({});
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("VALIDATION");
  });

  it("shows a created job in a subsequent list", async () => {
    const created = await request(CORE_URL)
      .post("/api/jobs")
      .set(authHeader(token))
      .send({ title: "Site Reliability Engineer" });
    const list = await request(CORE_URL).get("/api/jobs?limit=200").set(authHeader(token));
    const ids = (list.body as { id: string }[]).map((job) => job.id);
    expect(ids).toContain(created.body.id);
  });

  describe("job status", () => {
    it("closes a job and returns it with its status", async () => {
      const id = await createJob(token, "Data Engineer");
      const response = await setStatus(token, id, "closed");
      expect(response.status).toBe(200);
      expect(response.body.id).toBe(id);
      expect(response.body.status).toBe("closed");
    });

    it("reopens a closed job", async () => {
      const id = await createJob(token, "Product Designer");
      expect((await setStatus(token, id, "closed")).status).toBe(200);
      const response = await setStatus(token, id, "open");
      expect(response.status).toBe(200);
      expect(response.body.status).toBe("open");
    });

    it("rejects a status change without a status", async () => {
      const id = await createJob(token, "QA Engineer");
      const response = await request(CORE_URL).patch(`/api/jobs/${id}`).set(authHeader(token)).send({});
      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe("VALIDATION");
    });

    it("rejects an unknown status value", async () => {
      const id = await createJob(token, "Support Engineer");
      const response = await setStatus(token, id, "archived");
      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe("VALIDATION");
    });

    it("answers 404 for an unknown job", async () => {
      const response = await setStatus(token, UNKNOWN_JOB_ID, "closed");
      expect(response.status).toBe(404);
      expect(response.body.error.code).toBe("NOT_FOUND");
    });

    it("answers 404 for a malformed job id", async () => {
      const response = await setStatus(token, "not-a-uuid", "closed");
      expect(response.status).toBe(404);
      expect(response.body.error.code).toBe("NOT_FOUND");
    });

    it("requires a token to change a job's status", async () => {
      const response = await request(CORE_URL).patch(`/api/jobs/${UNKNOWN_JOB_ID}`).send({ status: "closed" });
      expect(response.status).toBe(401);
      expect(response.body.error.code).toBe("UNAUTHENTICATED");
    });

    it("refuses to change another company's job", async () => {
      const acmeToken = await login(ACME_ADMIN);
      const acmeJobId = await createJob(acmeToken, "Acme Analyst");

      const response = await setStatus(token, acmeJobId, "closed");
      expect(response.status).toBe(404);
      expect(response.body.error.code).toBe("NOT_FOUND");

      const acmeOpen = await listAllJobs(acmeToken, "status=open&");
      expect(acmeOpen.map((job) => job.id)).toContain(acmeJobId);
    });

    it("includes a status on every listed job", async () => {
      const response = await request(CORE_URL).get("/api/jobs?limit=200").set(authHeader(token));
      expect(response.status).toBe(200);
      for (const job of response.body as { status: string }[]) {
        expect(["open", "closed"]).toContain(job.status);
      }
    });

    it("lists only open jobs when filtered by open", async () => {
      const closedId = await createJob(token, "Closed Role For Open Filter");
      expect((await setStatus(token, closedId, "closed")).status).toBe(200);

      const jobs = await listAllJobs(token, "status=open&");
      expect(jobs.length).toBeGreaterThan(0);
      for (const job of jobs) {
        expect(job.status).toBe("open");
      }
      expect(jobs.map((job) => job.id)).not.toContain(closedId);
    });

    it("lists only closed jobs when filtered by closed", async () => {
      const closedId = await createJob(token, "Closed Role For Closed Filter");
      expect((await setStatus(token, closedId, "closed")).status).toBe(200);

      const jobs = await listAllJobs(token, "status=closed&");
      for (const job of jobs) {
        expect(job.status).toBe("closed");
      }
      expect(jobs.map((job) => job.id)).toContain(closedId);
    });

    it("respects the limit parameter with a status filter", async () => {
      const response = await request(CORE_URL).get("/api/jobs?status=open&limit=3").set(authHeader(token));
      expect(response.status).toBe(200);
      expect(response.body.length).toBeLessThanOrEqual(3);
    });

    it("rejects an unknown status filter", async () => {
      const response = await request(CORE_URL).get("/api/jobs?status=archived").set(authHeader(token));
      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe("VALIDATION");
    });
  });
});
