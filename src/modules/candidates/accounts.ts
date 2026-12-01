import { pool, hashPassword, verifyPassword } from "@cps-template/shared";

// A candidate's own account, used to sign up, log in and apply. It is separate
// from users: a candidate belongs to no company.
export interface CandidateAccount {
  id: string;
  name: string;
  email: string;
}

export interface NewCandidateAccount {
  name: string;
  email: string;
  password: string;
}

export const MIN_PASSWORD_LENGTH = 8;
const MAX_NAME_LENGTH = 200;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Emails are compared and stored lowercased, so "Ana@X.com" and "ana@x.com"
// are one account.
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

// Returns the cleaned sign-up input, or a message for the first problem found.
export function validateNewCandidateAccount(
  name: unknown,
  email: unknown,
  password: unknown,
): { ok: true; account: NewCandidateAccount } | { ok: false; message: string } {
  const cleanName = typeof name === "string" ? name.trim() : "";
  if (!cleanName || cleanName.length > MAX_NAME_LENGTH) {
    return { ok: false, message: `name is required, at most ${MAX_NAME_LENGTH} characters` };
  }
  if (typeof email !== "string" || !EMAIL_PATTERN.test(email.trim())) {
    return { ok: false, message: "a valid email is required" };
  }
  if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH) {
    return { ok: false, message: `password must be at least ${MIN_PASSWORD_LENGTH} characters` };
  }
  return { ok: true, account: { name: cleanName, email: normalizeEmail(email), password } };
}

// Creates the account, or returns null when the email already has one.
export async function createCandidateAccount(account: NewCandidateAccount): Promise<CandidateAccount | null> {
  const result = await pool.query<CandidateAccount>(
    `INSERT INTO candidate_accounts (name, email, password_hash)
     VALUES ($1, $2, $3)
     ON CONFLICT (email) DO NOTHING
     RETURNING id, name, email`,
    [account.name, account.email, hashPassword(account.password)],
  );
  return result.rows[0] ?? null;
}

// The account for these credentials, or null when the email or password is wrong.
export async function authenticateCandidate(email: string, password: string): Promise<CandidateAccount | null> {
  const result = await pool.query<CandidateAccount & { password_hash: string }>(
    "SELECT id, name, email, password_hash FROM candidate_accounts WHERE email = $1",
    [normalizeEmail(email)],
  );
  const row = result.rows[0];
  if (!row || !verifyPassword(password, row.password_hash)) {
    return null;
  }
  return { id: row.id, name: row.name, email: row.email };
}

// One account by id, or null when there is none.
export async function getCandidateAccount(id: string): Promise<CandidateAccount | null> {
  const result = await pool.query<CandidateAccount>(
    "SELECT id, name, email FROM candidate_accounts WHERE id = $1",
    [id],
  );
  return result.rows[0] ?? null;
}
