import { ApiError } from "./api";

// The candidate session lives under its own keys, apart from the recruiter
// session in session.ts, so signing in as one never signs out the other.
export const CANDIDATE_TOKEN_KEY = "ats.candidate.token";
export const CANDIDATE_EMAIL_KEY = "ats.candidate.email";

export const CANDIDATE_HOME_PATH = "/candidate";
export const CANDIDATE_LOGIN_PATH = "/candidate/login";

export interface CandidateProfile {
  name: string;
  email: string;
}

export function readCandidateToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(CANDIDATE_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function storeCandidateSession(token: string, email: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(CANDIDATE_TOKEN_KEY, token);
  window.localStorage.setItem(CANDIDATE_EMAIL_KEY, email);
}

export function clearCandidateSession(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(CANDIDATE_TOKEN_KEY);
  window.localStorage.removeItem(CANDIDATE_EMAIL_KEY);
}

/** Candidate sign-in URL that returns to `next` afterwards. */
export function candidateLoginPath(next?: string | null): string {
  if (!next || next === CANDIDATE_HOME_PATH) return CANDIDATE_LOGIN_PATH;
  return `${CANDIDATE_LOGIN_PATH}?next=${encodeURIComponent(next)}`;
}

/**
 * JSON fetch for the candidate side (/public/candidate/*). It sends the
 * candidate token, never the recruiter one, and does not redirect on a 401,
 * so a wrong password stays on the form. Errors become ApiError, and a dropped
 * connection becomes ApiError(0, "NETWORK"), the same as apiJson.
 */
export async function candidateJson<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  const token = readCandidateToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  // A FormData body (the PDF apply form) carries its own multipart boundary;
  // setting application/json here would make the server drop the file.
  if (init.body !== undefined && !headers.has("Content-Type") && !(init.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(path, { ...init, headers });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") throw error;
    throw new ApiError(0, "NETWORK", "Couldn't reach the server. Check your connection and try again.");
  }

  if (!response.ok) {
    let code = "INTERNAL";
    let message = "Something went wrong on our side. Try again.";
    try {
      const body = (await response.json()) as { error?: { code?: unknown; message?: unknown } };
      if (typeof body.error?.code === "string") code = body.error.code;
      if (typeof body.error?.message === "string" && body.error.message.trim()) message = body.error.message;
    } catch {
      // A non-JSON body keeps the generic message.
    }
    throw new ApiError(response.status, code, message);
  }
  return (await response.json()) as T;
}

/**
 * The signed-in candidate, or null when there is no valid candidate session.
 * An expired or rejected token is cleared. Pages such as the apply form (#95)
 * use this to pre-fill name and email.
 */
export async function fetchCandidateProfile(signal?: AbortSignal): Promise<CandidateProfile | null> {
  if (!readCandidateToken()) return null;
  try {
    return await candidateJson<CandidateProfile>("/public/candidate/me", { signal });
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      clearCandidateSession();
      return null;
    }
    throw error;
  }
}
