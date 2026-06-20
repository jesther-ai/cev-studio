import { z } from "zod";

/**
 * Shared validation schema for the contact form.
 *
 * Run on the client for instant feedback and re-run on the server inside the
 * Server Action — the server is the source of truth; the client pass is a
 * progressive-enhancement nicety.
 *
 * These bounds are intentionally stricter than the database CHECK constraints
 * in supabase/migrations/0001_create_submissions.sql (name<=200, email<=320,
 * message<=5000), which exist only as a last-resort backstop.
 */
export const submissionSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(80, "That name is a little long."),
  email: z
    .string()
    .trim()
    .min(1, "We need an email to reply.")
    .email("That doesn't look like a valid email.")
    .max(160, "That email is a little long."),
  message: z
    .string()
    .trim()
    .min(10, "Tell us a bit more — at least 10 characters.")
    .max(2000, "Please keep it under 2000 characters."),
});

export type SubmissionInput = z.infer<typeof submissionSchema>;

/**
 * Honeypot field name. A real human never fills this in (it's visually hidden);
 * bots that auto-fill every input will, and we silently drop those.
 */
export const HONEYPOT_FIELD = "company";

/** Field-keyed validation errors returned to the client. */
export type FieldErrors = Partial<Record<keyof SubmissionInput, string>>;
