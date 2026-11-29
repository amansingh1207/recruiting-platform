import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import { SCHEDULING_URL, queryDb } from "./helpers.js";

// M3-R1: two recruiters booked different candidates into the same one-person
// slot at the same moment, and both bookings went through. These tests create
// their own empty slots, fire the bookings at once, and delete the slots again
// (interviews go with them through ON DELETE CASCADE). A race does not lose
// every time, so each test repeats the burst on several fresh slots.
describe("interview booking under concurrent requests", () => {
  const REQUESTS = 20;
  const ROUNDS = 5;
  const createdSlots: string[] = [];
  let applicationIds: string[];

  // A new, empty slot on the same job, company and interviewer as a seeded one.
  function createSlot(capacity: number): string {
    const output = queryDb(
      `INSERT INTO interview_slots (company_id, job_id, interviewer_id, starts_at, ends_at, capacity)
       SELECT company_id, job_id, interviewer_id, now() + interval '400 days', now() + interval '400 days 1 hour', ${capacity}
       FROM interview_slots ORDER BY created_at, id LIMIT 1
       RETURNING id`,
    );
    const slotId = output.split("\n")[0].trim();
    createdSlots.push(slotId);
    return slotId;
  }

  function interviewsInSlot(slotId: string): number {
    return Number(queryDb(`SELECT count(*) FROM interviews WHERE slot_id = '${slotId}'`));
  }

  // Sends one booking per application, all at the same moment.
  async function bookAtOnce(slotId: string): Promise<number[]> {
    const responses = await Promise.all(
      applicationIds.map((applicationId) =>
        request(SCHEDULING_URL).post("/interviews").send({ application_id: applicationId, slot_id: slotId }),
      ),
    );
    return responses.map((response) => response.status);
  }

  beforeAll(() => {
    // Different applications from the same company as the seeded slot.
    applicationIds = queryDb(
      `SELECT id FROM applications
       WHERE company_id = (SELECT company_id FROM interview_slots ORDER BY created_at, id LIMIT 1)
       ORDER BY created_at, id LIMIT ${REQUESTS}`,
    )
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
  });

  afterAll(() => {
    if (createdSlots.length > 0) {
      queryDb(`DELETE FROM interview_slots WHERE id IN (${createdSlots.map((id) => `'${id}'`).join(",")})`);
    }
  });

  // Books one fresh slot of the given capacity with every application at once,
  // ROUNDS times, and returns [successes, conflicts, rows in the slot] per round.
  async function burst(capacity: number): Promise<[number, number, number][]> {
    const rounds: [number, number, number][] = [];
    for (let round = 0; round < ROUNDS; round++) {
      const slotId = createSlot(capacity);
      const statuses = await bookAtOnce(slotId);
      rounds.push([
        statuses.filter((status) => status === 201).length,
        statuses.filter((status) => status === 409).length,
        interviewsInSlot(slotId),
      ]);
    }
    return rounds;
  }

  it("books a capacity-1 slot only once when many requests arrive at once", async () => {
    expect(applicationIds).toHaveLength(REQUESTS);

    const rounds = await burst(1);

    expect(rounds).toEqual(Array(ROUNDS).fill([1, REQUESTS - 1, 1]));
  });

  it("never books a slot past its capacity when requests arrive at once", async () => {
    const rounds = await burst(3);

    expect(rounds).toEqual(Array(ROUNDS).fill([3, REQUESTS - 3, 3]));
  });
});
