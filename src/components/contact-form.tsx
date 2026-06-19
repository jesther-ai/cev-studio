"use client";

import { useActionState, useId, useState } from "react";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";

import { initialContactState, submitContact } from "@/app/actions";
import { HONEYPOT_FIELD } from "@/lib/schema";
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
  return (
    <ContactFormInner
      key={instance}
      copy={copy}
      onReset={() => setInstance((n) => n + 1)}
    />
  );
}

function ContactFormInner({
  copy,
  onReset,
}: {
  copy: ContactCopy;
  onReset: () => void;
}) {
  const [state, formAction, isPending] = useActionState(
    submitContact,
    initialContactState,
  );
  const nameId = useId();
  const emailId = useId();
  const messageId = useId();
  const honeypotId = useId();

  if (state.status === "success") {
    return (
      <div
        className="flex flex-col items-start gap-4 rounded-2xl border border-lime/30 bg-surface/60 p-8"
        role="status"
      >
        <CheckCircle2 className="size-8 text-lime" aria-hidden="true" />
        <div className="space-y-1">
          <h3 className="text-lg font-semibold text-fg">{copy.successTitle}</h3>
          <p className="text-sm text-muted">{copy.successBody}</p>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="text-sm font-medium text-lime underline-offset-4 hover:underline"
        >
          {copy.successReset}
        </button>
      </div>
    );
  }

  const fieldErrors = state.status === "invalid" ? state.fieldErrors : {};
  const values =
    state.status === "invalid" || state.status === "error"
      ? state.values
      : undefined;

  return (
    <form action={formAction} noValidate className="flex flex-col gap-5">
      {state.status === "error" && (
        <p
          role="alert"
          className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
        >
          {copy.errorGeneric}
        </p>
      )}
      {state.status === "invalid" && (
        <p
          role="alert"
          className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200"
        >
          {copy.invalidSummary}
        </p>
      )}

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
            "group inline-flex items-center justify-center gap-2 rounded-full bg-lime px-6 py-3.5",
            "text-sm font-semibold text-bg transition",
            "hover:bg-lime-bright focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime",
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
        <p className="text-xs text-muted">{copy.ctaHint}</p>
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
    "w-full rounded-xl border bg-surface/60 px-4 py-3 text-sm text-fg placeholder:text-olive-muted",
    "transition focus:outline-none focus:ring-2 focus:ring-lime/60 focus:border-lime/60",
    error ? "border-red-500/60" : "border-border",
  );

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium text-fg">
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
      {error && (
        <p id={errorId} className="text-xs text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}
