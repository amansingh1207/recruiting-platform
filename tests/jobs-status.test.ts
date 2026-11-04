import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import { CORE_URL, NORTHWIND_ADMIN, ACME_ADMIN, login, authHeader } from "./helpers.js";

const UNKNOWN_JOB_ID = "00000000-0000-4000-8000-000000000000";

interface Job {
  id: string;
  status: string;
}

async function createJob(token: string, title: string): Promise<Job> {
  const response = await request(CORE_URL).post("/api/jobs").set(authHeader(token)).send({ title });
  expect(response.status).toBe(201);
  return response.body as Job;
}

// Pages through the whole list, so a job this run created is found however
// many jobs earlier runs left behind (the list is oldest first, at most 200 a
// page).
async function listAllJobs(token: string, filter = ""): Promise<Job[]> {
  const jobs: Job[] = [];
  for (let offset = 0; ; offset += 200) {
    const response = await request(CORE_URL)
      .get(`/api/jobs?${filter}limit=200&offset=${offset}`)
      .set(authHeader(token));
    expect(response.status).toBe(200);
    const page = response.body as Job[];
    jobs.push(...page);
    if (page.length < 200) {
      return jobs;
    }
  }
}

function setStatus(token: string, id: string, status: unknown): request.Test {
  return request(CORE_URL).patch(`/api/jobs/${id}`).set(authHeader(token)).send({ status });
}

describe("job status", () => {
  let northwindToken: string;
  let acmeToken: string;
  // Jobs this file closed and has not reopened yet. afterAll reopens them so
  // the shared seeded database is left as the other test files expect.
  const closedJobIds = new Set<string>();

  beforeAll(async () => {
    northwindToken = await login(NORTHWIND_ADMIN);
    acmeToken = await login(ACME_ADMIN);
  });

  afterAll(async () => {
    if (!northwindToken) {
      return;
    }
    for (const id of closedJobIds) {
      const response = await setStatus(northwindToken, id, "open");
      expect(response.status).toBe(200);
    }
  });

  async function closeJob(id: string): Promise<request.Response> {
    const response = await setStatus(northwindToken, id, "closed");
    expect(response.status).toBe(200);
    closedJobIds.add(id);
    return response;
  }

  async function reopenJob(id: string): Promise<request.Response> {
    const response = await setStatus(northwindToken, id, "open");
    expect(response.status).toBe(200);
    closedJobIds.delete(id);
    return response;
  }

  it("starts a new job open and lists a status on every job", async () => {
    const job = await createJob(northwindToken, "Status test: new job starts open");
    expect(job.status).toBe("open");

    const jobs = await listAllJobs(northwindToken);
    expect(jobs.length).toBeGreaterThan(0);
    for (const listed of jobs) {
      expect(["open", "closed"]).toContain(listed.status);
    }
    expect(jobs.map((listed) => listed.id)).toContain(job.id);
  });

  it("closes a job and returns it with status closed", async () => {
    const job = await createJob(northwindToken, "Status test: close and return");
    const response = await closeJob(job.id);
    const body = response.body as Job;
    expect(body.id).toBe(job.id);
    expect(body.status).toBe("closed");

    const closedJobs = await listAllJobs(northwindToken, "status=closed&");
    expect(closedJobs.map((listed) => listed.id)).toContain(job.id);

    await reopenJob(job.id);
  });

  it("reopens a closed job", async () => {
    const job = await createJob(northwindToken, "Status test: reopen");
    await closeJob(job.id);

    const response = await reopenJob(job.id);
    const body = response.body as Job;
    expect(body.id).toBe(job.id);
    expect(body.status).toBe("open");

    const openJobs = await listAllJobs(northwindToken, "status=open&");
    expect(openJobs.map((listed) => listed.id)).toContain(job.id);
  });

  it("rejects a PATCH with an unknown status", async () => {
    const job = await createJob(northwindToken, "Status test: invalid status");
    const response = await setStatus(northwindToken, job.id, "archived");
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("VALIDATION");
    expect(typeof response.body.error.message).toBe("string");
  });

  it("rejects a PATCH without a status", async () => {
    const job = await createJob(northwindToken, "Status test: missing status");
    const response = await request(CORE_URL)
      .patch(`/api/jobs/${job.id}`)
      .set(authHeader(northwindToken))
      .send({});
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("VALIDATION");
  });

  it("answers 404 for another company's job and leaves it unchanged", async () => {
    const acmeJob = await createJob(acmeToken, "Status test: acme job");
    const response = await setStatus(northwindToken, acmeJob.id, "closed");
    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe("NOT_FOUND");

    const acmeOpenJobs = await listAllJobs(acmeToken, "status=open&");
    expect(acmeOpenJobs.map((listed) => listed.id)).toContain(acmeJob.id);
  });

  it("answers 404 for an unknown job", async () => {
    const response = await setStatus(northwindToken, UNKNOWN_JOB_ID, "closed");
    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe("NOT_FOUND");
  });

  it("answers 404 for a malformed job id", async () => {
    const response = await setStatus(northwindToken, "not-a-uuid", "closed");
    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe("NOT_FOUND");
  });

  it("requires a token for PATCH and GET", async () => {
    const patch = await request(CORE_URL).patch(`/api/jobs/${UNKNOWN_JOB_ID}`).send({ status: "closed" });
    expect(patch.status).toBe(401);
    expect(patch.body.error.code).toBe("UNAUTHENTICATED");

    const get = await request(CORE_URL).get("/api/jobs");
    expect(get.status).toBe(401);
    expect(get.body.error.code).toBe("UNAUTHENTICATED");
  });

  it("lists only open jobs when filtered by open", async () => {
    const job = await createJob(northwindToken, "Status test: open filter");
    await closeJob(job.id);

    const openJobs = await listAllJobs(northwindToken, "status=open&");
    expect(openJobs.length).toBeGreaterThan(0);
    for (const listed of openJobs) {
      expect(listed.status).toBe("open");
    }
    expect(openJobs.map((listed) => listed.id)).not.toContain(job.id);

    await reopenJob(job.id);
  });

  it("lists only closed jobs when filtered by closed", async () => {
    const job = await createJob(northwindToken, "Status test: closed filter");
    await closeJob(job.id);

    const closedJobs = await listAllJobs(northwindToken, "status=closed&");
    for (const listed of closedJobs) {
      expect(listed.status).toBe("closed");
    }
    expect(closedJobs.map((listed) => listed.id)).toContain(job.id);

    await reopenJob(job.id);
  });

  it("respects limit and offset with a status filter", async () => {
    const first = await request(CORE_URL)
      .get("/api/jobs?status=open&limit=2&offset=0")
      .set(authHeader(northwindToken));
    expect(first.status).toBe(200);
    expect(first.body.length).toBeLessThanOrEqual(2);
    for (const listed of first.body as Job[]) {
      expect(listed.status).toBe("open");
    }

    const second = await request(CORE_URL)
      .get("/api/jobs?status=open&limit=2&offset=2")
      .set(authHeader(northwindToken));
    expect(second.status).toBe(200);
    expect(second.body.length).toBeLessThanOrEqual(2);
    for (const listed of second.body as Job[]) {
      expect(listed.status).toBe("open");
    }
  });

  it("rejects an unknown status filter", async () => {
    const response = await request(CORE_URL).get("/api/jobs?status=archived").set(authHeader(northwindToken));
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("VALIDATION");

    const empty = await request(CORE_URL).get("/api/jobs?status=").set(authHeader(northwindToken));
    expect(empty.status).toBe(400);
    expect(empty.body.error.code).toBe("VALIDATION");
  });
});
