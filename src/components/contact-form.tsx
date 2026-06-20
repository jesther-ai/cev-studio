"use client";

import { useActionState, useEffect, useId, useState, type FormEvent } from "react";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";

import { submitContact } from "@/app/actions";
import { initialContactState } from "@/lib/contact";
import { HONEYPOT_FIELD, submissionSchema, type FieldErrors } from "@/lib/schema";
import { cn } from "@/lib/utils";

export type ContactCopy = {
  nameLabel: string;
  namePlaceholder: string;
  emailLabel: string;
  emailPlaceholder: string;
  messageLabel: string;
  messagePlaceholder: string;
  cta: string;
  ctaHint: string;
  invalidSummary: string;
  errorGeneric: string;
  successTitle: string;
  successBody: string;
  successReset: string;
};

/**
 * The hero's contact form. Remounts itself after a successful submit (via the
 * `instance` key) so "send another" returns to a pristine idle state.
 */
export function ContactForm({ copy }: { copy: ContactCopy }) {
  const [instance, setInstance] = useState(0);
  return <ContactFormInner key={instance} copy={copy} onReset={() => setInstance((n) => n + 1)} />;
}

function ContactFormInner({ copy, onReset }: { copy: ContactCopy; onReset: () => void }) {
  const [state, formAction, isPending] = useActionState(submitContact, initialContactState);
  const nameId = useId();
  const emailId = useId();
  const messageId = useId();
  const honeypotId = useId();
  const [clientErrors, setClientErrors] = useState<FieldErrors>({});

  // Validate on the client with the SAME Zod schema for instant feedback. The
  // server re-runs it on submit, so this is purely a progressive-enhancement
  // nicety — with JS off, onSubmit never fires and the server validates.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const form = event.currentTarget;
    const data = new FormData(form);
    const result = submissionSchema.safeParse({
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      message: String(data.get("message") ?? ""),
    });

    if (result.success) {
      setClientErrors({});
      return; // valid — let the Server Action submit
    }

    event.preventDefault();
    const errors: FieldErrors = {};
    for (const issue of result.error.issues) {
      const key = issue.path[0];
      if (typeof key === "string" && !(key in errors)) {
        errors[key as keyof FieldErrors] = issue.message;
      }
    }
    setClientErrors(errors);

    // Move focus to the first invalid field for keyboard / screen-reader users.
    const firstInvalid = (["name", "email", "message"] as const).find((field) => field in errors);
    if (firstInvalid) {
      form.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
    }
  }

  if (state.status === "success") {
    return (
      <div
        className="success-state border-lime/30 bg-surface/60 flex flex-col items-start gap-4 rounded-2xl border p-8"
        role="status"
      >
        <CheckCircle2 className="text-lime size-8" aria-hidden="true" />
        <div className="space-y-1">
          <h3 className="text-fg text-lg font-semibold">{copy.successTitle}</h3>
          <p className="text-muted text-sm">{copy.successBody}</p>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="text-lime text-sm font-medium underline-offset-4 hover:underline"
        >
          {copy.successReset}
        </button>
      </div>
    );
  }

  // Errors come from the client Zod pass (instant) and/or the server's
  // re-validation (the source of truth, and the only path when JS is off).
  const serverFieldErrors = state.status === "invalid" ? state.fieldErrors : {};
  const fieldErrors: FieldErrors = { ...serverFieldErrors, ...clientErrors };
  const hasFieldErrors = Object.keys(fieldErrors).length > 0;
  const values = state.status === "invalid" || state.status === "error" ? state.values : undefined;
  const summaryMessage =
    state.status === "error" ? copy.errorGeneric : hasFieldErrors ? copy.invalidSummary : undefined;
  const summaryIsGenericError = state.status === "error";

  return (
    <form action={formAction} onSubmit={handleSubmit} noValidate className="flex flex-col">
      <AnimatedMessage
        message={summaryMessage}
        role="alert"
        expandedSpacing="mb-5"
        className={cn(
          "rounded-lg border px-4 py-3 text-sm",
          summaryIsGenericError
            ? "border-red-500/30 bg-red-500/10 text-red-300"
            : "border-amber-500/30 bg-amber-500/10 text-amber-200",
        )}
      />

      <div className="flex flex-col gap-5">
        <Field
          id={nameId}
          name="name"
          label={copy.nameLabel}
          placeholder={copy.namePlaceholder}
          autoComplete="name"
          defaultValue={values?.name}
          error={fieldErrors.name}
        />
        <Field
          id={emailId}
          name="email"
          type="email"
          label={copy.emailLabel}
          placeholder={copy.emailPlaceholder}
          autoComplete="email"
          defaultValue={values?.email}
          error={fieldErrors.email}
        />
        <Field
          id={messageId}
          name="message"
          label={copy.messageLabel}
          placeholder={copy.messagePlaceholder}
          defaultValue={values?.message}
          error={fieldErrors.message}
          multiline
        />

        {/* Honeypot — off-screen, hidden from assistive tech and tab order. */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            left: "-9999px",
            width: 1,
            height: 1,
            overflow: "hidden",
          }}
        >
          <label htmlFor={honeypotId}>Company</label>
          <input
            id={honeypotId}
            type="text"
            name={HONEYPOT_FIELD}
            tabIndex={-1}
            autoComplete="off"
            defaultValue=""
          />
        </div>

        <div className="flex flex-col gap-3 pt-1">
          <button
            type="submit"
            disabled={isPending}
            className={cn(
              "group bg-lime inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5",
              "text-bg text-sm font-semibold transition",
              "hover:bg-lime-bright focus-visible:outline-lime focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2",
              "disabled:cursor-not-allowed disabled:opacity-70",
            )}
          >
            {isPending ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <ArrowRight
                className="size-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            )}
            {copy.cta}
          </button>
          <p className="text-muted text-xs">{copy.ctaHint}</p>
        </div>
      </div>
    </form>
  );
}

type FieldProps = {
  id: string;
  name: string;
  label: string;
  placeholder?: string;
  type?: string;
  autoComplete?: string;
  defaultValue?: string;
  error?: string;
  multiline?: boolean;
};

function Field({
  id,
  name,
  label,
  placeholder,
  type = "text",
  autoComplete,
  defaultValue,
  error,
  multiline = false,
}: FieldProps) {
  const errorId = `${id}-error`;
  const sharedClasses = cn(
    "w-full rounded-xl border bg-surface/60 px-4 py-3 text-sm text-fg placeholder:text-olive",
    "transition-[border-color,box-shadow,background-color] duration-300 focus:outline-none focus:ring-2 focus:ring-lime/60 focus:border-lime/60",
    error ? "border-red-500/60" : "border-border",
  );

  return (
    <div className="flex flex-col">
      <label htmlFor={id} className="text-fg mb-2 text-sm font-medium">
        {label}
      </label>
      {multiline ? (
        <textarea
          id={id}
          name={name}
          rows={4}
          placeholder={placeholder}
          defaultValue={defaultValue}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={cn(sharedClasses, "resize-y")}
        />
      ) : (
        <input
          id={id}
          name={name}
          type={type}
          placeholder={placeholder}
          autoComplete={autoComplete}
          defaultValue={defaultValue}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={sharedClasses}
        />
      )}
      <AnimatedMessage
        id={errorId}
        message={error}
        expandedSpacing="mt-2"
        className="text-xs text-red-300"
      />
    </div>
  );
}

type AnimatedMessageProps = {
  message?: string;
  className: string;
  expandedSpacing: "mt-2" | "mb-5";
  id?: string;
  role?: "alert";
};

/** Keeps the last message mounted long enough for its exit transition to run. */
function AnimatedMessage({ message, className, expandedSpacing, id, role }: AnimatedMessageProps) {
  const [lastMessage, setLastMessage] = useState(message ?? "");
  const visible = Boolean(message);

  useEffect(() => {
    if (message) setLastMessage(message);
  }, [message]);

  return (
    <div
      aria-hidden={!visible}
      className={cn(
        "grid transition-[grid-template-rows,opacity,transform,margin] duration-300 ease-out motion-reduce:transition-none",
        visible
          ? cn("translate-y-0 grid-rows-[1fr] opacity-100", expandedSpacing)
          : "m-0 -translate-y-1 grid-rows-[0fr] opacity-0",
      )}
    >
      <div className="min-h-0 overflow-hidden">
        <p id={id} role={visible ? role : undefined} className={className}>
          {message ?? lastMessage}
        </p>
      </div>
    </div>
  );
}
