/**
 * The admin page to open after signing in. It comes from the address bar, so anything
 * that isn't an admin page on this site falls back to the dashboard.
 */
export function nextPage(next: string | null): string {
  try {
    const url = new URL(next ?? "", "http://site.invalid");
    const inAdmin = /^\/admin(\/|$)/.test(url.pathname);
    if (
      url.origin === "http://site.invalid" &&
      inAdmin &&
      url.pathname !== "/admin/login"
    )
      return url.pathname + url.search;
  } catch {
    // Not a usable address.
  }
  return "/admin";
}

/** The sign-in page, remembering which admin page was wanted. */
export const signInPage = (wanted: string) => {
  const next = nextPage(wanted);
  return next === "/admin"
    ? "/admin/login"
    : `/admin/login?next=${encodeURIComponent(next)}`;
};
