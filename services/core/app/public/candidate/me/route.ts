import { NextResponse } from "next/server";
import { verifyToken } from "@cps-template/shared";
import { getCandidateAccount } from "../../../../../../src/modules/candidates/index";

// GET /public/candidate/me: the signed-in candidate's { name, email }.
// proxy.ts guards only /api, so this route verifies the token itself and
// accepts only candidate tokens: a recruiter token or no token gets a 401.
export async function GET(request: Request): Promise<NextResponse> {
  const authHeader = request.headers.get("authorization");
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice("Bearer ".length) : undefined;

  if (token) {
    try {
      const claims = await verifyToken(token);
      if (claims.role === "candidate") {
        const account = await getCandidateAccount(claims.sub);
        if (account) {
          return NextResponse.json({ name: account.name, email: account.email });
        }
      }
    } catch {
      // An invalid or expired token falls through to the 401 below.
    }
  }

  return NextResponse.json(
    { error: { code: "UNAUTHENTICATED", message: "candidate sign-in required" } },
    { status: 401 },
  );
}
