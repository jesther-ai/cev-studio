"use client";

import { useActionState } from "react";
import { KeyRound, Loader2 } from "lucide-react";

import { login } from "@/app/admin/actions";
import type { LoginState } from "@/lib/auth";

const initialState: LoginState = {};

export function LoginForm() {
  const [state, formAction, pending] = useActionState(login, initialState);

  return (
    <form action={formAction} className="mt-8 flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <label htmlFor="admin-password" className="text-fg text-sm font-medium">
          Password
        </label>
        <input
          id="admin-password"
          name="password"
          type="password"
          autoComplete="current-password"
          autoFocus
          required
          aria-invalid={state.error ? true : undefined}
          aria-describedby={state.error ? "admin-password-error" : undefined}
          className="border-border bg-surface/60 text-fg placeholder:text-olive focus:border-lime/60 focus:ring-lime/60 w-full rounded-xl border px-4 py-3 text-sm transition focus:ring-2 focus:outline-none"
        />
        {state.error && (
          <p id="admin-password-error" role="alert" className="text-xs text-red-300">
            {state.error}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={pending}
        className="group bg-lime text-bg hover:bg-lime-bright focus-visible:outline-lime inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {pending ? (
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <KeyRound className="size-4" aria-hidden="true" />
        )}
        Enter
      </button>
    </form>
  );
}
