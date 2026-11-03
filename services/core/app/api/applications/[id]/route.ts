import { NextResponse } from "next/server";
import { updateApplicationStage } from "../../../../../../src/modules/candidates/index";

interface RouteParams {
  params: Promise<{ id: string }>;
}

interface PatchBody {
  stage?: unknown;
}

export async function PATCH(request: Request, { params }: RouteParams): Promise<NextResponse> {
  const { id } = await params;
  const companyId = request.headers.get("x-auth-company-id");
  const body = (await request.json().catch(() => ({}))) as PatchBody;
  const { stage } = body;

  if (typeof stage !== "string") {
    return NextResponse.json(
      { error: { code: "VALIDATION", message: "stage is required" } },
      { status: 400 },
    );
  }

  const application = await updateApplicationStage(id, companyId, stage);

  if (!application) {
    return NextResponse.json(
      { error: { code: "NOT_FOUND", message: "application not found" } },
      { status: 404 },
    );
  }

  return NextResponse.json(application);
}
