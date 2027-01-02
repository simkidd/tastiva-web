/**
 * The page to open after signing in. It comes from the address bar, so anything that
 * isn't inside `home` on this site falls back to `home`.
 */
function pageInside(home: string, next: string | null): string {
  try {
    const url = new URL(next ?? "", "http://site.invalid");
    if (
      url.origin === "http://site.invalid" &&
      (url.pathname === home || url.pathname.startsWith(`${home}/`)) &&
      url.pathname !== "/admin/login"
    )
      return url.pathname + url.search;
  } catch {
    // Not a usable address.
  }
  return home;
}
const remember = (login: string, home: string, wanted: string) => {
  const next = pageInside(home, wanted);
  return next === home ? login : `${login}?next=${encodeURIComponent(next)}`;
};

/** The admin page to open after staff sign in. */
export const nextPage = (next: string | null) => pageInside("/admin", next);
/** The staff sign-in page, remembering which admin page was wanted. */
export const signInPage = (wanted: string) =>
  remember("/admin/login", "/admin", wanted);

/** The account page to open after a customer signs in. */
export const nextAccountPage = (next: string | null) =>
  pageInside("/account", next);
/** The customer sign-in page, remembering which account page was wanted. */
export const accountSignInPage = (wanted: string) =>
  remember("/login", "/account", wanted);
