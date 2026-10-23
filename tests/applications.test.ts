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
