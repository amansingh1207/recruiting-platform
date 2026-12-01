import { NextResponse } from "next/server";
import { signToken } from "@cps-template/shared";
import { authenticateCandidate } from "../../../../../../src/modules/candidates/index";

interface LoginBody {
  email?: unknown;
  password?: unknown;
}

// POST /public/candidate/login: returns a candidate token for valid credentials.
export async function POST(request: Request): Promise<NextResponse> {
  const body = (await request.json().catch(() => ({}))) as LoginBody;
  const { email, password } = body;

  if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
    return NextResponse.json(
      { error: { code: "VALIDATION", message: "email and password are required" } },
      { status: 400 },
    );
  }

  const account = await authenticateCandidate(email, password);
  if (!account) {
    return NextResponse.json(
      { error: { code: "UNAUTHENTICATED", message: "invalid credentials" } },
      { status: 401 },
    );
  }

  const token = await signToken({ sub: account.id, company_id: null, role: "candidate" });
  return NextResponse.json({ token, name: account.name, email: account.email });
}
