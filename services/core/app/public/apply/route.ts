import { NextResponse } from "next/server";
import { applyToJob } from "../../../../../src/modules/candidates/index";
import { extractResumeText, MAX_RESUME_BYTES, ResumeFileError } from "../../_lib/pdf";

interface PublicApplyBody {
  job_id?: unknown;
  name?: unknown;
  email?: unknown;
  resume_text?: unknown;
}

interface ApplyInput {
  jobId: string;
  name: string;
  email: string;
  resumeText: string | null;
  resumeFile: File | null;
}

function validationError(message: string, status = 400): NextResponse {
  return NextResponse.json({ error: { code: "VALIDATION", message } }, { status });
}

function cleanString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

type ReadInputResult = { ok: true; input: ApplyInput } | { ok: false; response: NextResponse };

// Reads job_id, name and email from either a multipart form (the PDF flow) or
// the JSON body the endpoint has always accepted. A multipart request must
// carry a file; JSON keeps the optional resume_text.
async function readInput(request: Request): Promise<ReadInputResult> {
  const contentType = request.headers.get("content-type") ?? "";

  if (contentType.toLowerCase().includes("multipart/form-data")) {
    let form: FormData;
    try {
      form = await request.formData();
    } catch {
      return {
        ok: false,
        response: validationError("We couldn't read that form. Check your connection and try again."),
      };
    }

    let resumeFile: File | null = null;
    for (const value of form.values()) {
      if (value instanceof File && value.size > 0) {
        resumeFile = value;
        break;
      }
    }

    return {
      ok: true,
      input: {
        jobId: cleanString(form.get("job_id")),
        name: cleanString(form.get("name")),
        email: cleanString(form.get("email")),
        resumeText: null,
        resumeFile,
      },
    };
  }

  const body = (await request.json().catch(() => ({}))) as PublicApplyBody;
  return {
    ok: true,
    input: {
      jobId: cleanString(body.job_id),
      name: cleanString(body.name),
      email: cleanString(body.email),
      resumeText: typeof body.resume_text === "string" ? body.resume_text : null,
      resumeFile: null,
    },
  };
}

// POST /public/apply: a candidate applies to an open job. The PDF resume is
// required on the multipart path, and its selectable text is stored in
// candidates.resume_text for ranking. A bad file gets candidate-safe copy,
// never a parser or database error.
export async function POST(request: Request): Promise<NextResponse> {
  const read = await readInput(request);
  if (!read.ok) {
    return read.response;
  }
  const input = read.input;

  if (!input.jobId || !input.name || !input.email) {
    return validationError("job_id, name, and email are required");
  }

  let resumeText = input.resumeText;

  if (input.resumeFile) {
    if (input.resumeFile.size > MAX_RESUME_BYTES) {
      return validationError("That file is too large. Upload a PDF under 4 MB.");
    }
    try {
      const bytes = new Uint8Array(await input.resumeFile.arrayBuffer());
      resumeText = await extractResumeText(bytes);
    } catch (error) {
      if (error instanceof ResumeFileError) {
        return validationError(error.message);
      }
      return validationError("We couldn't read that PDF. It may be damaged — try another file.");
    }
  } else if (contentTypeIsMultipart(request)) {
    return validationError("Attach your resume as a PDF.");
  }

  const result = await applyToJob(input.jobId, {
    name: input.name,
    email: input.email,
    resume_text: resumeText,
  });

  if (result.status === "not_found") {
    return NextResponse.json(
      { error: { code: "NOT_FOUND", message: "job not found" } },
      { status: 404 },
    );
  }
  if (result.status === "closed") {
    return NextResponse.json(
      { error: { code: "CONFLICT", message: "This job is no longer accepting applications." } },
      { status: 409 },
    );
  }

  return NextResponse.json(result.application, { status: 201 });
}

function contentTypeIsMultipart(request: Request): boolean {
  return (request.headers.get("content-type") ?? "").toLowerCase().includes("multipart/form-data");
}
