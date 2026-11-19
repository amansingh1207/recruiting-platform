import { clearSession, currentPath, loginPath, readToken } from "./session";

const LOGIN_PATH = "/auth/login";

const NETWORK_MESSAGE = "Couldn't reach the server. Check your connection and try again.";

const DEFAULT_MESSAGES: Record<string, string> = {
  UNAUTHENTICATED: "Your session expired. Sign in again.",
  FORBIDDEN: "You don't have access to this.",
  NOT_FOUND: "We couldn't find that.",
  VALIDATION: "Check the highlighted field.",
  CONFLICT: "Someone else changed this first. Refresh and try again.",
  INTERNAL: "Something went wrong on our side. Try again.",
};

export class ApiError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

interface ErrorBody {
  error?: {
    code?: unknown;
    message?: unknown;
  };
}

function isLoginRequest(path: string): boolean {
  return path.split("?")[0] === LOGIN_PATH;
}

async function errorFrom(response: Response): Promise<ApiError> {
  let code = "INTERNAL";
  let message = DEFAULT_MESSAGES.INTERNAL;

  try {
    const body = (await response.json()) as ErrorBody;
    if (body.error) {
      if (typeof body.error.code === "string") code = body.error.code;
      if (typeof body.error.message === "string" && body.error.message.trim()) {
        message = body.error.message;
      } else if (DEFAULT_MESSAGES[code]) {
        message = DEFAULT_MESSAGES[code];
      }
    }
  } catch {
    // A non-JSON body leaves the generic message in place.
  }

  return new ApiError(response.status, code, message);
}

/**
 * Same-origin fetch for the app API: adds the bearer token and, on a 401,
 * clears the session and sends the browser to /login with a return path.
 * POST /auth/login is exempt so a wrong password stays on the form.
 * A dropped connection becomes ApiError(0, "NETWORK") so pages can show
 * friendly copy instead of crashing on a raw TypeError.
 */
export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  const token = readToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (init.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(path, { ...init, headers });
  } catch (error) {
    // A caller-initiated abort is not a connectivity problem.
    if (error instanceof Error && error.name === "AbortError") throw error;
    throw new ApiError(0, "NETWORK", NETWORK_MESSAGE);
  }

  if (response.status === 401 && !isLoginRequest(path) && typeof window !== "undefined") {
    clearSession();
    window.location.replace(loginPath(currentPath()));
  }

  return response;
}

/** apiFetch plus JSON parsing and `{ error: { code, message } }` mapping. */
export async function apiJson<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await apiFetch(path, init);
  if (response.status === 401 && !isLoginRequest(path) && typeof window !== "undefined") {
    // apiFetch has already started the redirect to /login. Never settling keeps
    // the current page from flashing its error state while the browser leaves.
    return new Promise<T>(() => {});
  }
  if (!response.ok) throw await errorFrom(response);
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

/**
 * Copy for an error state. Network failures and 4xx answers keep their message;
 * server errors use the design system's INTERNAL copy instead of raw API text.
 */
export function errorMessage(error: unknown): string {
  if (error instanceof ApiError && (error.code === "NETWORK" || error.status < 500)) {
    return error.message;
  }
  return DEFAULT_MESSAGES.INTERNAL;
}
