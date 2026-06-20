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
 * Constant-time byte comparison so the response time doesn't leak how many
 * leading bytes of the password were correct.
 */
function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  const length = Math.max(a.length, b.length);
  // Start with the length difference so unequal-length inputs never match.
  let mismatch = a.length ^ b.length;
  for (let i = 0; i < length; i++) {
    mismatch |= (a[i] ?? 0) ^ (b[i] ?? 0);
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
    let bytes: Uint8Array;
    try {
      // atob yields a Latin-1 string (one char = one raw byte); recover the
      // actual bytes so UTF-8 (non-ASCII) passwords compare correctly.
      const binary = atob(header.slice("Basic ".length));
      bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    } catch {
      return UNAUTHORIZED("Invalid credentials.");
    }
    // Basic auth is "user:pass"; ignore the username, compare the password.
    const separator = bytes.indexOf(0x3a); // ":"
    const provided = separator === -1 ? bytes : bytes.subarray(separator + 1);
    if (timingSafeEqual(provided, new TextEncoder().encode(password))) {
      return NextResponse.next();
    }
  }

  return UNAUTHORIZED("Authentication required.");
}
