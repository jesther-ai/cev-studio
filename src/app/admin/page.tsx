import { LogOut } from "lucide-react";

import { logout } from "@/app/admin/actions";
import { SubmissionsFeed } from "@/app/admin/submissions-feed";
import { SUBMISSIONS_PAGE_SIZE } from "@/lib/pagination";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Submission } from "@/lib/types";

// Always render fresh — submissions change, and this view must never be cached.
export const dynamic = "force-dynamic";

export const metadata = {
  title: "Submissions · cev.studio admin",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const supabase = createAdminClient();
  // First page only, plus the exact total so the feed knows whether more exist.
  const { data, count, error } = await supabase
    .from("submissions")
    .select("id, name, email, message, created_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(0, SUBMISSIONS_PAGE_SIZE - 1);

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
        <form action={logout}>
          <button
            type="submit"
            className="border-border text-muted hover:text-fg hover:border-olive focus-visible:outline-lime inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <LogOut className="size-3.5" aria-hidden="true" />
            Log out
          </button>
        </form>
      </header>

      <SubmissionsFeed initial={submissions} total={count ?? submissions.length} />
    </main>
  );
}
