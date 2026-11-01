import { NextResponse } from "next/server";
import { createDelivery, validateNewDelivery } from "../../../../src/modules/notifications/index";

interface CreateNotificationBody {
  to?: unknown;
  template?: unknown;
  data?: unknown;
}

export async function POST(request: Request): Promise<NextResponse> {
  const body = (await request.json().catch(() => ({}))) as CreateNotificationBody;
  const { to, template, data } = body;

  const input = validateNewDelivery(to, template, data);
  if (!input) {
    return NextResponse.json(
      { error: { code: "VALIDATION", message: "to and template are required, data must be an object" } },
      { status: 400 },
    );
  }

  const delivery = await createDelivery(input);
  return NextResponse.json(delivery, { status: 201 });
}
