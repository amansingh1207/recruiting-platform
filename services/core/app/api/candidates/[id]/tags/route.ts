import { NextResponse } from "next/server";
import { validateTag } from "@cps-template/shared";
import {
  addTag,
  candidateExistsForCompany,
  isCandidateId,
  listTags,
} from "../../../../../../../src/modules/candidates/index";

interface RouteParams {
  params: Promise<{ id: string }>;
}

interface CreateTagBody {
  tag?: unknown;
}

export async function GET(request: Request, { params }: RouteParams): Promise<NextResponse> {
  const { id } = await params;
  const companyId = request.headers.get("x-auth-company-id");

  // A malformed id answers 404 before any query runs.
  if (!isCandidateId(id) || !(await candidateExistsForCompany(id, companyId))) {
    return NextResponse.json(
      { error: { code: "NOT_FOUND", message: "candidate not found" } },
      { status: 404 },
    );
  }

  const tags = await listTags(id);
  return NextResponse.json({ tags });
}

export async function POST(request: Request, { params }: RouteParams): Promise<NextResponse> {
  const { id } = await params;
  const companyId = request.headers.get("x-auth-company-id");

  if (!isCandidateId(id) || !(await candidateExistsForCompany(id, companyId))) {
    return NextResponse.json(
      { error: { code: "NOT_FOUND", message: "candidate not found" } },
      { status: 404 },
    );
  }

  // A JSON `null` body parses fine, so it skips the catch and must not be
  // dereferenced — it answers the same 400 as a missing tag.
  const requestBody = (await request.json().catch(() => ({}))) as CreateTagBody | null;
  const validation = validateTag(requestBody?.tag);
  if (!validation.ok) {
    return NextResponse.json(
      { error: { code: validation.code, message: validation.message } },
      { status: 400 },
    );
  }

  // A duplicate tag is an idempotent no-op and still answers 201.
  await addTag(companyId, id, validation.tag);
  return NextResponse.json({ tag: validation.tag }, { status: 201 });
}
