"use server";

import {
  HONEYPOT_FIELD,
  submissionSchema,
  type FieldErrors,
} from "@/lib/schema";
import { createAnonServerClient } from "@/lib/supabase/server";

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

export async function submitContact(
  _prevState: ContactState,
  formData: FormData,
): Promise<ContactState> {
  const values: ContactValues = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    message: String(formData.get("message") ?? ""),
  };

  // Honeypot: humans never see or fill this field. If it's populated, assume a
  // bot and silently succeed — no insert, no signal that we dropped it.
  const honeypot = formData.get(HONEYPOT_FIELD);
  if (typeof honeypot === "string" && honeypot.trim() !== "") {
    return { status: "success" };
  }

  // Re-validate on the server — the source of truth, regardless of the client.
  const parsed = submissionSchema.safeParse(values);
  if (!parsed.success) {
    const fieldErrors: FieldErrors = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (typeof key === "string" && !(key in fieldErrors)) {
        fieldErrors[key as keyof FieldErrors] = issue.message;
      }
    }
    return { status: "invalid", fieldErrors, values };
  }

  try {
    const supabase = createAnonServerClient();
    const { error } = await supabase.from("submissions").insert({
      name: parsed.data.name,
      email: parsed.data.email,
      message: parsed.data.message,
    });

    if (error) {
      // Log server-side; never leak database internals to the client.
      console.error("[submitContact] insert failed:", error.message);
      return { status: "error", values };
    }
  } catch (err) {
    console.error("[submitContact] unexpected error:", err);
    return { status: "error", values };
  }

  return { status: "success" };
}
