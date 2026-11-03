import { NextResponse } from "next/server";
import { createNote } from "../../../../../../../src/modules/candidates/index";

interface RouteParams {
  params: Promise<{ id: string }>;
}

interface CreateNoteBody {
  body?: unknown;
}

export async function POST(request: Request, { params }: RouteParams): Promise<NextResponse> {
  const { id } = await params;
  const companyId = request.headers.get("x-auth-company-id");
  const authorId = request.headers.get("x-auth-sub");
  const requestBody = (await request.json().catch(() => ({}))) as CreateNoteBody;
  const { body } = requestBody;

  if (typeof body !== "string" || body.length === 0) {
    return NextResponse.json(
      { error: { code: "VALIDATION", message: "body is required" } },
      { status: 400 },
    );
  }

  const note = await createNote(companyId, id, authorId, body);
  return NextResponse.json(note, { status: 201 });
}
