export const TOKEN_KEY = "ats.token";
export const EMAIL_KEY = "ats.email";

export interface Session {
  email: string | null;
  role: string | null;
}

interface JwtPayload {
  role?: unknown;
}

function decodeBase64Url(value: string): string {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
  const bytes = Uint8Array.from(atob(padded), (character) => character.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

/**
 * Reads the token and the signed-in email from localStorage. This is display
 * data only: proxy.ts verifies the token on every /api/* request. The guard
 * that redirects signed-out visitors belongs to FE-3.
 */
export function readSession(): Session | null {
  if (typeof window === "undefined") return null;

  const token = window.localStorage.getItem(TOKEN_KEY);
  if (!token) return null;

  const email = window.localStorage.getItem(EMAIL_KEY);
  let role: string | null = null;

  try {
    const payload = JSON.parse(decodeBase64Url(token.split(".")[1] ?? "")) as JwtPayload;
    if (typeof payload.role === "string") role = payload.role;
  } catch {
    role = null;
  }

  return { email, role };
}

export function roleLabel(role: string | null): string {
  if (!role) return "Member";
  return role.charAt(0).toUpperCase() + role.slice(1);
}
