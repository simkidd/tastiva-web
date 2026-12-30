import { NextResponse, type NextRequest } from "next/server";
import { nextPage, signInPage } from "./lib/next-page";
/** Optimistic redirect only. The API enforces every permission. */
export function proxy(req: NextRequest) {
  const { pathname, search, searchParams } = req.nextUrl;
  const signedIn = req.cookies.has("tastiva_admin");
  const onLogin = pathname === "/admin/login";
  if (!signedIn && !onLogin)
    return NextResponse.redirect(
      new URL(signInPage(pathname + search), req.url),
    );
  if (signedIn && onLogin)
    return NextResponse.redirect(
      new URL(nextPage(searchParams.get("next")), req.url),
    );
  return NextResponse.next();
}
export const config = { matcher: ["/admin/:path*"] };
