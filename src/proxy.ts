import { NextResponse, type NextRequest } from "next/server";
/** Optimistic redirect only. The API enforces every permission. */
export function proxy(req: NextRequest) {
  const signedIn = req.cookies.has("tastiva_admin");
  const onLogin = req.nextUrl.pathname === "/admin/login";
  if (!signedIn && !onLogin)
    return NextResponse.redirect(new URL("/admin/login", req.url));
  if (signedIn && onLogin)
    return NextResponse.redirect(new URL("/admin", req.url));
  return NextResponse.next();
}
export const config = { matcher: ["/admin/:path*"] };
