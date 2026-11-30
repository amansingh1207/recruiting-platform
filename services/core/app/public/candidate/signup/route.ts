import { NextResponse } from "next/server";
import { signToken } from "@cps-template/shared";
import {
  createCandidateAccount,
  validateNewCandidateAccount,
} from "../../../../../../src/modules/candidates/index";

interface SignupBody {
  name?: unknown;
  email?: unknown;
  password?: unknown;
}

// POST /public/candidate/signup: creates a candidate account and signs it in.
// No token needed; proxy.ts guards only /api.
export async function POST(request: Request): Promise<NextResponse> {
  const body = (await request.json().catch(() => ({}))) as SignupBody;
  const input = validateNewCandidateAccount(body.name, body.email, body.password);

  if (!input.ok) {
    return NextResponse.json({ error: { code: "VALIDATION", message: input.message } }, { status: 400 });
  }

  const account = await createCandidateAccount(input.account);
  if (!account) {
    return NextResponse.json(
      { error: { code: "CONFLICT", message: "an account with this email already exists" } },
      { status: 409 },
    );
  }

  // A candidate token carries no company: proxy.ts rejects it on every /api route.
  const token = await signToken({ sub: account.id, company_id: null, role: "candidate" });
  return NextResponse.json({ token, name: account.name, email: account.email }, { status: 201 });
}
