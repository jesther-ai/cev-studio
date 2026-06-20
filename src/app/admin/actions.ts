"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import {
  ADMIN_COOKIE,
  ADMIN_SESSION_MAX_AGE,
  adminSessionToken,
  timingSafeEqualStr,
  type LoginState,
} from "@/lib/auth";

function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/admin",
    maxAge,
  };
}

export async function login(_prevState: LoginState, formData: FormData): Promise<LoginState> {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) {
    return { error: "The admin area isn't configured yet." };
  }

  const provided = String(formData.get("password") ?? "");
  // Constant-time compare; bail on empty without an early-return timing tell.
  if (!provided || !timingSafeEqualStr(provided, password)) {
    return { error: "Incorrect password." };
  }

  const token = await adminSessionToken(password);
  const store = await cookies();
  store.set(ADMIN_COOKIE, token, cookieOptions(ADMIN_SESSION_MAX_AGE));

  redirect("/admin");
}

export async function logout(): Promise<void> {
  const store = await cookies();
  store.set(ADMIN_COOKIE, "", cookieOptions(0));
  redirect("/admin/login");
}
