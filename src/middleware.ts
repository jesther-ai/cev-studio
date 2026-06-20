import { NextResponse, type NextRequest } from "next/server";

import { ADMIN_COOKIE, adminSessionToken, timingSafeEqualStr } from "@/lib/auth";

/**
 * Cookie-based password gate for /admin.
 *
 * Unauthenticated requests are redirected to a themed /admin/login page rather
 * than triggering the browser's native (unthemeable) Basic Auth dialog. A valid
 * session is an httpOnly cookie holding a token derived from ADMIN_PASSWORD.
 * Fails closed: without a valid cookie (or with no password configured), every
 * /admin route bounces to the login page.
 */
export const config = {
  matcher: ["/admin/:path*"],
};

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // The login page is the gate itself — always reachable.
  if (pathname === "/admin/login") {
    return NextResponse.next();
  }

  const password = process.env.ADMIN_PASSWORD;
  const cookie = request.cookies.get(ADMIN_COOKIE)?.value;

  if (password && cookie) {
    const expected = await adminSessionToken(password);
    if (timingSafeEqualStr(cookie, expected)) {
      return NextResponse.next();
    }
  }

  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = "/admin/login";
  return NextResponse.redirect(loginUrl);
}
