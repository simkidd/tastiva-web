export const API_URL = process.env.NEXT_PUBLIC_API_URL;
export type Meta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}
/** What to tell the customer. The browser's own words for a lost connection mean little to them. */
export const errorText = (e: unknown) =>
  e instanceof ApiError ? e.message : "Something went wrong. Check your connection, then try again.";
/** Sent to the window when the API says the sign-in has ended. */
export const SIGN_IN_ENDED = "tastiva-sign-in-ended";
let refreshing: Promise<boolean> | undefined;
/** Swaps the 30-day refresh cookie for a new 15-minute session. Parallel calls share one attempt. */
function refreshSession(): Promise<boolean> {
  const run = () =>
    fetch(`${API_URL}/api/v1/auth/refresh`, {
      method: "POST",
      credentials: "include",
    }).then(
      (r) => {
        if (r.status === 401) window.dispatchEvent(new Event(SIGN_IN_ENDED));
        return r.ok;
      },
      () => false,
    );
  // The lock makes other tabs wait: the API ends the session if one refresh cookie is used twice.
  refreshing ??= (
    navigator.locks ? navigator.locks.request("tastiva-refresh", run) : run()
  ).finally(() => {
    refreshing = undefined;
  });
  return refreshing;
}
const hasSavedUser = () => {
  try {
    return !!JSON.parse(localStorage.getItem("tastiva-session") ?? "null")
      ?.state?.user;
  } catch {
    return false;
  }
};
/** Auth uses httpOnly cookies set by the API, so no token is kept in JavaScript. */
export async function api<T>(
  path: string,
  body?: unknown,
  method = body === undefined ? "GET" : "POST",
): Promise<{ data: T; meta?: Meta }> {
  const inBrowser = typeof window !== "undefined";
  // Orders also work for guests, so an expired session gives no 401 there. Renew it first, or the order would miss the customer's history.
  if (inBrowser && /^\/orders(\/|$)/.test(path) && hasSavedUser())
    await api("/auth/me").catch(() => undefined);
  // The browser sets the type of a form itself, together with its boundary.
  const isForm = body instanceof FormData;
  const request = () =>
    fetch(`${API_URL}/api/v1${path}`, {
      method,
      credentials: "include",
      cache: "no-store",
      headers:
        body === undefined || isForm
          ? undefined
          : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
    });
  let res = await request();
  if (
    res.status === 401 &&
    inBrowser &&
    !/^\/auth\/(login|register|refresh)$/.test(path) &&
    (await refreshSession())
  )
    res = await request();
  const json = await res.json().catch(() => null);
  if (!res.ok)
    throw new ApiError(
      json?.error?.message ?? "Something went wrong. Try again.",
      res.status,
    );
  return json;
}
