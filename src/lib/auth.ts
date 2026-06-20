/**
 * Admin auth primitives, shared by the middleware (edge) and the login/logout
 * server actions (node). Both runtimes expose Web Crypto + TextEncoder.
 */

export const ADMIN_COOKIE = "cev_admin_session";

/** Session lifetime, in seconds. */
export const ADMIN_SESSION_MAX_AGE = 60 * 60 * 8; // 8 hours

/** Shape returned by the login action, consumed by `useActionState`. */
export type LoginState = { error?: string };

/**
 * Opaque session token derived from the admin password. Stored as an httpOnly
 * cookie so the plaintext password never lives in the browser. Rotating
 * ADMIN_PASSWORD invalidates every existing session automatically.
 */
export async function adminSessionToken(password: string): Promise<string> {
  const data = new TextEncoder().encode(`cev-admin:v1:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Constant-time byte comparison (no early-out on the first differing byte). */
export function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  const length = Math.max(a.length, b.length);
  // Seed with the length difference so unequal-length inputs never match.
  let mismatch = a.length ^ b.length;
  for (let i = 0; i < length; i++) {
    mismatch |= (a[i] ?? 0) ^ (b[i] ?? 0);
  }
  return mismatch === 0;
}

/** Constant-time UTF-8 string comparison. */
export function timingSafeEqualStr(a: string, b: string): boolean {
  const enc = new TextEncoder();
  return timingSafeEqual(enc.encode(a), enc.encode(b));
}
