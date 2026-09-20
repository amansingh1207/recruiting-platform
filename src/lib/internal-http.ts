const SCHEDULING_BASE_URL = process.env.SCHEDULING_URL ?? "http://localhost:3002";
const NOTIFY_BASE_URL = process.env.NOTIFY_URL ?? "http://localhost:3003";

async function getJson<T>(baseUrl: string, path: string): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`);
  if (!response.ok) {
    throw new Error(`internal request to ${baseUrl}${path} failed: ${response.status}`);
  }
  return (await response.json()) as T;
}

export function schedulingGet<T>(path: string): Promise<T> {
  return getJson<T>(SCHEDULING_BASE_URL, path);
}

export function notifyGet<T>(path: string): Promise<T> {
  return getJson<T>(NOTIFY_BASE_URL, path);
}
