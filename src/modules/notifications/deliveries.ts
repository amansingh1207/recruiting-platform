import { pool } from "@cps-template/shared";

// One row of the outbound notification log, table notify_deliveries.
export interface Delivery {
  id: string;
  recipient: string;
  template: string;
  data: Record<string, unknown>;
  created_at: Date;
}

export interface NewDelivery {
  to: string;
  template: string;
  data?: Record<string, unknown>;
}

// Returns the input as a NewDelivery when `to` and `template` are strings and
// `data` is absent or a plain object, otherwise null.
export function validateNewDelivery(to: unknown, template: unknown, data: unknown): NewDelivery | null {
  if (
    typeof to !== "string" ||
    typeof template !== "string" ||
    (data !== undefined && (typeof data !== "object" || data === null || Array.isArray(data)))
  ) {
    return null;
  }
  return { to, template, data: data as Record<string, unknown> | undefined };
}

export async function createDelivery({ to, template, data }: NewDelivery): Promise<Delivery> {
  const result = await pool.query<Delivery>(
    `INSERT INTO notify_deliveries (recipient, template, data)
     VALUES ($1, $2, $3)
     RETURNING id, recipient, template, data, created_at`,
    [to, template, JSON.stringify(data ?? {})],
  );
  return result.rows[0];
}

// Newest deliveries first.
export async function listDeliveries(limit: number): Promise<Delivery[]> {
  const result = await pool.query<Delivery>(
    `SELECT id, recipient, template, data, created_at
     FROM notify_deliveries ORDER BY created_at DESC LIMIT $1`,
    [limit],
  );
  return result.rows;
}
