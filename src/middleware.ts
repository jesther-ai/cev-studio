import { NextResponse, type NextRequest } from "next/server";

/**
 * Password gate for /admin via HTTP Basic Auth.
 *
 * Deliberately minimal (no auth provider, no sessions) — a single
 * ADMIN_PASSWORD env var checked in middleware. Good enough to keep
 * submissions private; called out as a deliberate trade-off in the README.
 */
export const config = {
  matcher: ["/admin/:path*"],
};

/**
 * Constant-time comparison so the response time doesn't leak how many
 * leading characters of the password were correct.
 */
function timingSafeEqual(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const aBytes = enc.encode(a);
  const bBytes = enc.encode(b);
  const length = Math.max(aBytes.length, bBytes.length);
  // Start with the length difference so unequal-length inputs never match.
  let mismatch = aBytes.length ^ bBytes.length;
  for (let i = 0; i < length; i++) {
    mismatch |= (aBytes[i] ?? 0) ^ (bBytes[i] ?? 0);
  }
  return mismatch === 0;
}

const UNAUTHORIZED = (body: string) =>
  new NextResponse(body, {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="cev.studio admin", charset="UTF-8"',
    },
  });

export function middleware(request: NextRequest) {
  const password = process.env.ADMIN_PASSWORD;

  // Fail closed: if no password is configured, the admin area is unavailable.
  if (!password) {
    return new NextResponse("Admin area is not configured.", { status: 503 });
  }

  const header = request.headers.get("authorization");
  if (header?.startsWith("Basic ")) {
    let decoded = "";
    try {
      decoded = atob(header.slice("Basic ".length));
    } catch {
      return UNAUTHORIZED("Invalid credentials.");
    }
    // Basic auth is "user:pass"; we ignore the username and check the password.
    const separator = decoded.indexOf(":");
    const provided = separator === -1 ? decoded : decoded.slice(separator + 1);
    if (timingSafeEqual(provided, password)) {
      return NextResponse.next();
    }
  }

  return UNAUTHORIZED("Authentication required.");
}
