import { Inbox } from "lucide-react";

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
        <h1 className="text-2xl font-semibold text-fg">Submissions</h1>
        <p className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          Couldn&apos;t load submissions. Check the server logs and Supabase
          configuration.
        </p>
      </main>
    );
  }

  const submissions = (data ?? []) as Submission[];

  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <header className="flex items-baseline justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-fg">
            Submissions
          </h1>
          <p className="mt-1 text-sm text-muted">Newest first.</p>
        </div>
        <span className="shrink-0 rounded-full border border-border px-3 py-1 text-sm text-muted">
          {submissions.length}{" "}
          {submissions.length === 1 ? "message" : "messages"}
        </span>
      </header>

      {submissions.length === 0 ? (
        <div className="mt-16 flex flex-col items-center gap-3 text-center text-muted">
          <Inbox className="size-8 text-olive" aria-hidden="true" />
          <p>No submissions yet.</p>
        </div>
      ) : (
        <ul className="mt-8 flex flex-col gap-4">
          {submissions.map((submission) => (
            <li
              key={submission.id}
              className="rounded-2xl border border-border bg-surface/50 p-5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <p className="font-medium text-fg">{submission.name}</p>
                <time
                  dateTime={submission.created_at}
                  className="text-xs text-muted"
                >
                  {dateFormatter.format(new Date(submission.created_at))} UTC
                </time>
              </div>
              <a
                href={`mailto:${submission.email}`}
                className="text-sm text-lime underline-offset-4 hover:underline"
              >
                {submission.email}
              </a>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-muted">
                {submission.message}
              </p>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
