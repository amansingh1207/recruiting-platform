import { NextResponse } from "next/server";
import { validateTag } from "@cps-template/shared";
import {
  candidateExistsForCompany,
  isCandidateId,
  removeTag,
} from "../../../../../../../../src/modules/candidates/index";

interface RouteParams {
  params: Promise<{ id: string; tag: string }>;
}

export async function DELETE(request: Request, { params }: RouteParams): Promise<NextResponse> {
  const { id, tag } = await params;
  const companyId = request.headers.get("x-auth-company-id");

  const notFound = { error: { code: "NOT_FOUND", message: "candidate not found" } };

  // candidates.id is a uuid column, so a malformed id must be rejected
  // before the lookup runs — otherwise the query itself throws 22P02
  // (invalid input syntax for type uuid) and the route answers 500.
  // Same short-circuit pattern as the GET/POST routes.
  if (!isCandidateId(id)) {
    return NextResponse.json(notFound, { status: 404 });
  }

  if (!(await candidateExistsForCompany(id, companyId))) {
    return NextResponse.json(notFound, { status: 404 });
  }

  // A tag in the database is always trimmed (POST stores the trimmed value),
  // so the lookup path must trim too — otherwise " python " can never match.
  // Invalid tags (empty after trim / over 30 chars) answer the same 400
  // VALIDATION as POST.
  const validation = validateTag(tag);
  if (!validation.ok) {
    return NextResponse.json(
      { error: { code: validation.code, message: validation.message } },
      { status: 400 },
    );
  }

  if (!(await removeTag(id, validation.tag))) {
    return NextResponse.json({ error: { code: "NOT_FOUND", message: "tag not found" } }, { status: 404 });
  }
  return new NextResponse(null, { status: 204 });
}
