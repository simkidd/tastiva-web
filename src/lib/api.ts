export const API_URL = process.env.NEXT_PUBLIC_API_URL;
export type Meta = { page: number; limit: number; total: number; totalPages: number };
export class ApiError extends Error { constructor(message: string, public status: number) { super(message); } }
/** Auth uses httpOnly cookies set by the API, so no token is kept in JavaScript. */
export async function api<T>(path: string, body?: unknown): Promise<{ data: T; meta?: Meta }> {
  const res = await fetch(`${API_URL}/api/v1${path}`, {
    method: body === undefined ? "GET" : "POST", credentials: "include", cache: "no-store",
    headers: body === undefined ? undefined : { "Content-Type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(json?.error?.message ?? "Something went wrong. Try again.", res.status);
  return json;
}
