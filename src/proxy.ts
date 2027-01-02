import { NextResponse, type NextRequest } from "next/server";
import {
  accountSignInPage,
  nextAccountPage,
  nextPage,
  signInPage,
} from "./lib/next-page";

const areas = {
  staff: {
    cookie: "tastiva_admin",
    signIn: ["/admin/login"],
    signInPage,
    nextPage,
  },
  customer: {
    cookie: "tastiva_account",
    signIn: ["/login", "/register"],
    signInPage: accountSignInPage,
    nextPage: nextAccountPage,
  },
};

/** Optimistic redirect only. The API enforces every permission. */
export function proxy(req: NextRequest) {
  const { pathname, search, searchParams } = req.nextUrl;
  const area = pathname.startsWith("/admin") ? areas.staff : areas.customer;
  const signedIn = req.cookies.has(area.cookie);
  const onLogin = area.signIn.includes(pathname);
  if (!signedIn && !onLogin)
    return NextResponse.redirect(
      new URL(area.signInPage(pathname + search), req.url),
    );
  if (signedIn && onLogin)
    return NextResponse.redirect(
      new URL(area.nextPage(searchParams.get("next")), req.url),
    );
  return NextResponse.next();
}
export const config = {
  matcher: ["/admin/:path*", "/account/:path*", "/login", "/register"],
};
