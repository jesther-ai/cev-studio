import { Inbox, LogOut } from "lucide-react";

import { logout } from "@/app/admin/actions";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Submission } from "@/lib/types";

// Always render fresh — submissions change, and this view must never be cached.
export const dynamic = "force-dynamic";

export const metadata = {
  title: "Submissions · cev.studio admin",
  robots: { index: false, follow: false },
};

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

export default async function AdminPage() {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("submissions")
    .select("id, name, email, message, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-16">
        <h1 className="text-fg text-2xl font-semibold">Submissions</h1>
        <p className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          Couldn&apos;t load submissions. Check the server logs and Supabase configuration.
        </p>
      </main>
    );
  }

  const submissions = (data ?? []) as Submission[];

  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <header className="border-border flex flex-wrap items-center justify-between gap-4 border-b pb-6">
        <div>
          <h1 className="text-fg text-2xl font-semibold tracking-tight">Submissions</h1>
          <p className="text-muted mt-1 text-sm">Newest first.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="border-border text-muted shrink-0 rounded-full border px-3 py-1 text-sm">
            {submissions.length} {submissions.length === 1 ? "message" : "messages"}
          </span>
          <form action={logout}>
            <button
              type="submit"
              className="border-border text-muted hover:text-fg hover:border-olive focus-visible:outline-lime inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <LogOut className="size-3.5" aria-hidden="true" />
              Log out
            </button>
          </form>
        </div>
      </header>

      {submissions.length === 0 ? (
        <div className="text-muted mt-16 flex flex-col items-center gap-3 text-center">
          <Inbox className="text-olive size-8" aria-hidden="true" />
          <p>No submissions yet.</p>
        </div>
      ) : (
        <ul className="mt-8 flex flex-col gap-4">
          {submissions.map((submission) => (
            <li key={submission.id} className="border-border bg-surface/50 rounded-2xl border p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <p className="text-fg font-medium">{submission.name}</p>
                <time dateTime={submission.created_at} className="text-muted text-xs">
                  {dateFormatter.format(new Date(submission.created_at))} UTC
                </time>
              </div>
              <a
                href={`mailto:${submission.email}`}
                className="text-lime text-sm underline-offset-4 hover:underline"
              >
                {submission.email}
              </a>
              <p className="text-muted mt-3 text-sm leading-relaxed whitespace-pre-wrap">
                {submission.message}
              </p>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
