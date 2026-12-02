import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import { CORE_URL, NORTHWIND_ADMIN, login, authHeader, queryDb } from "./helpers.js";

// The candidate side of the M3 feature: the public open-jobs board and the
// apply form that turns a PDF resume into candidates.resume_text.
const RESUME_TEXT = "Priya Raman — Senior Backend Engineer. PostgreSQL, TypeScript and Node.js.";

// A one-page PDF with a text layer and a correct xref table, built without a
// second test-only package. PDF.js reads this the same way it reads a real
// resume; only the layout is minimal.
function buildPdf(text: string): Buffer {
  const escaped = text.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
  const content = `BT /F1 12 Tf 72 720 Td (${escaped}) Tj ET`;
  const objects: string[] = [];
  objects[1] = "<< /Type /Catalog /Pages 2 0 R >>";
  objects[2] = "<< /Type /Pages /Kids [3 0 R] /Count 1 >>";
  objects[3] =
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>";
  objects[4] = `<< /Length ${Buffer.byteLength(content, "ascii")} >>\nstream\n${content}\nendstream`;
  objects[5] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>";

  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  for (let index = 1; index < objects.length; index += 1) {
    offsets[index] = Buffer.byteLength(pdf, "ascii");
    pdf += `${index} 0 obj\n${objects[index]}\nendobj\n`;
  }
  const xrefOffset = Buffer.byteLength(pdf, "ascii");
  pdf += `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
  for (let index = 1; index < objects.length; index += 1) {
    pdf += `${String(offsets[index]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return Buffer.from(pdf, "ascii");
}

describe("public open jobs and PDF apply", () => {
  const tag = `m3apply${Date.now()}`;
  const email = `${tag}@example.test`;
  let token: string;
  let openJobId: string;
  let closedJobId: string;

  beforeAll(async () => {
    token = await login(NORTHWIND_ADMIN);

    const open = await request(CORE_URL)
      .post("/api/jobs")
      .set(authHeader(token))
      .send({
        title: `Backend Engineer ${tag}`,
        description: "Build the recruiting platform with PostgreSQL and TypeScript.",
      });
    expect(open.status).toBe(201);
    openJobId = open.body.id as string;

    const closed = await request(CORE_URL)
      .post("/api/jobs")
      .set(authHeader(token))
      .send({ title: `Closed Role ${tag}`, status: "closed" });
    expect(closed.status).toBe(201);
    closedJobId = closed.body.id as string;
  });

  it("lists open jobs and leaves closed jobs out", async () => {
    const response = await request(CORE_URL).get("/public/jobs?limit=200");
    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);

    const jobs = response.body as Array<{ id: string; status: string }>;
    expect(jobs.map((job) => job.id)).toContain(openJobId);
    expect(jobs.map((job) => job.id)).not.toContain(closedJobId);
    expect(jobs.every((job) => job.status === "open")).toBe(true);
  });

  it("returns one open job and a 404 for a closed one", async () => {
    const open = await request(CORE_URL).get(`/public/jobs/${openJobId}`);
    expect(open.status).toBe(200);
    expect(open.body.id).toBe(openJobId);

    const closed = await request(CORE_URL).get(`/public/jobs/${closedJobId}`);
    expect(closed.status).toBe(404);
    expect(closed.body.error.code).toBe("NOT_FOUND");
  });

  it("applies with a PDF resume and stores its text for ranking", async () => {
    const response = await request(CORE_URL)
      .post("/public/apply")
      .field("job_id", openJobId)
      .field("name", "Priya Raman")
      .field("email", email)
      .attach("resume", buildPdf(RESUME_TEXT), {
        filename: "priya-raman.pdf",
        contentType: "application/pdf",
      });

    expect(response.status).toBe(201);
    expect(response.body.job_id).toBe(openJobId);

    const stored = queryDb(
      `SELECT resume_text FROM candidates WHERE id = '${response.body.candidate_id as string}'`,
    );
    expect(stored).toContain("Priya Raman");
    expect(stored).toContain("PostgreSQL");
  });

  it("shows the new application to the recruiter", async () => {
    const response = await request(CORE_URL)
      .get(`/api/applications?job_id=${openJobId}&limit=200`)
      .set(authHeader(token));
    expect(response.status).toBe(200);

    const applications = response.body as Array<{ candidate_email: string }>;
    expect(applications.map((application) => application.candidate_email)).toContain(email);
  });

  it("keeps accepting the JSON apply form", async () => {
    const response = await request(CORE_URL).post("/public/apply").send({
      job_id: openJobId,
      name: "JSON Applicant",
      email: `json-${tag}@example.test`,
      resume_text: "A plain-text resume sent as JSON.",
    });

    expect(response.status).toBe(201);
    expect(response.body.job_id).toBe(openJobId);
  });

  it("rejects a file that is not a PDF with friendly copy", async () => {
    const response = await request(CORE_URL)
      .post("/public/apply")
      .field("job_id", openJobId)
      .field("name", "Word Applicant")
      .field("email", `word-${tag}@example.test`)
      .attach("resume", Buffer.from("this is a plain text file, not a pdf"), {
        filename: "resume.txt",
        contentType: "text/plain",
      });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("VALIDATION");
    expect(response.body.error.message).toMatch(/PDF/i);
  });

  it("rejects a damaged PDF with friendly copy", async () => {
    const response = await request(CORE_URL)
      .post("/public/apply")
      .field("job_id", openJobId)
      .field("name", "Damaged Applicant")
      .field("email", `damaged-${tag}@example.test`)
      .attach("resume", Buffer.from("%PDF-1.4\nthis is not a real document"), {
        filename: "broken.pdf",
        contentType: "application/pdf",
      });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("VALIDATION");
    expect(response.body.error.message).toMatch(/couldn't read/i);
  });

  it("refuses an application to a closed job", async () => {
    const response = await request(CORE_URL)
      .post("/public/apply")
      .field("job_id", closedJobId)
      .field("name", "Too Late")
      .field("email", `late-${tag}@example.test`)
      .attach("resume", buildPdf(RESUME_TEXT), {
        filename: "resume.pdf",
        contentType: "application/pdf",
      });

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe("CONFLICT");
    expect(response.body.error.message).toMatch(/no longer accepting/i);
  });

  it("requires a PDF on the multipart form", async () => {
    const response = await request(CORE_URL)
      .post("/public/apply")
      .field("job_id", openJobId)
      .field("name", "No File")
      .field("email", `nofile-${tag}@example.test`);

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("VALIDATION");
    expect(response.body.error.message).toMatch(/attach/i);
  });
});
