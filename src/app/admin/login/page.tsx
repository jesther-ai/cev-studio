import Link from "next/link";

import { Logo } from "@/components/logo";

import { LoginForm } from "./login-form";

export const metadata = {
  title: "Admin access · cev.studio",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <main className="relative grid min-h-dvh place-items-center overflow-hidden px-6 py-16">
      {/* Same faint lime glow as the landing hero, to tie the page to the theme. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[460px]"
        style={{
          background:
            "radial-gradient(60% 100% at 50% 0%, rgba(190,242,100,0.08), transparent 70%)",
        }}
      />

      <div className="border-border bg-surface/40 w-full max-w-sm rounded-3xl border p-8 shadow-2xl shadow-black/40">
        <Link
          href="/"
          className="focus-visible:outline-lime inline-block rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          <Logo />
        </Link>
        <h1 className="font-display text-fg mt-8 text-2xl font-semibold tracking-tight">
          Admin access
        </h1>
        <p className="text-muted mt-2 text-sm">Enter the admin password to view submissions.</p>
        <LoginForm />
      </div>
    </main>
  );
}
