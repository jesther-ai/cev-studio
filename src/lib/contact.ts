import type { FieldErrors } from "@/lib/schema";

/**
 * Types + initial state for the contact form. These live outside the
 * "use server" action module, which may only export async functions — a
 * client component importing a non-function value from it would error.
 */

/** Values echoed back to the form so a failed submit doesn't lose what was typed. */
export type ContactValues = {
  name: string;
  email: string;
  message: string;
};

/** Result of a contact-form submission, consumed by `useActionState`. */
export type ContactState =
  | { status: "idle" }
  | { status: "success" }
  | { status: "invalid"; fieldErrors: FieldErrors; values: ContactValues }
  | { status: "error"; values: ContactValues };

export const initialContactState: ContactState = { status: "idle" };
