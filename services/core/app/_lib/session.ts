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

export function readToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

/**
 * Reads the token and the signed-in email from localStorage. This is display
 * data only: proxy.ts verifies the token on every /api/* request.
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

/** Stores the token returned by POST /auth/login and the email used to sign in. */
export function storeSession(token: string, email: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_KEY, token);
  window.localStorage.setItem(EMAIL_KEY, email);
}

export function clearSession(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(EMAIL_KEY);
}

/** The current path and query, used as the return path after signing in again. */
export function currentPath(): string {
  if (typeof window === "undefined") return "/";
  return `${window.location.pathname}${window.location.search}`;
}

/**
 * Only same-origin paths are accepted as a return target. Resolving with the
 * URL parser first matters: it strips tabs and newlines and treats backslashes
 * as slashes, so values such as "/\t/evil.example" and "/\evil.example"
 * become "//evil.example" and are rejected by the origin check.
 */
export function safeNextPath(value: string | null | undefined): string {
  if (!value || typeof window === "undefined") return "/";

  let url: URL;
  try {
    url = new URL(value, window.location.origin);
  } catch {
    return "/";
  }

  if (url.origin !== window.location.origin) return "/";
  if (url.pathname === "/login" || url.pathname.startsWith("/login/")) return "/";
  return `${url.pathname}${url.search}${url.hash}`;
}

/** Sign-in URL that remembers where to go afterwards. */
export function loginPath(next: string | null | undefined): string {
  if (!next || next === "/") return "/login";
  return `/login?next=${encodeURIComponent(next)}`;
}

export function roleLabel(role: string | null): string {
  if (!role) return "Member";
  return role.charAt(0).toUpperCase() + role.slice(1);
}
